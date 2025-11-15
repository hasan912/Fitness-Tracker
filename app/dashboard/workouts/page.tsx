'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import {
  getWorkoutPlans,
  deleteWorkoutPlan,
  WorkoutPlan,
} from '@/lib/firestore'
import { WorkoutPlanDialog } from '@/components/dashboard/workout-plan-dialog'
import { useToast } from '@/hooks/use-toast'

export default function WorkoutsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [plans, setPlans] = useState<WorkoutPlan[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState<WorkoutPlan | null>(null)

  useEffect(() => {
    if (user) {
      loadPlans()
    }
  }, [user])

  const loadPlans = async () => {
    if (!user) return
    try {
      const data = await getWorkoutPlans(user.uid)
      setPlans(data)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load workout plans',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteWorkoutPlan(id)
      setPlans(plans.filter((p) => p.id !== id))
      toast({
        title: 'Success',
        description: 'Workout plan deleted',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete workout plan',
        variant: 'destructive',
      })
    }
  }

  const handleEdit = (plan: WorkoutPlan) => {
    setSelectedPlan(plan)
    setDialogOpen(true)
  }

  const handleDialogClose = () => {
    setDialogOpen(false)
    setSelectedPlan(null)
    loadPlans()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Workout Plans</h1>
          <p className="text-muted-foreground mt-1">Manage your workout routines</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          New Plan
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : plans.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">No workout plans yet</p>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Create Your First Plan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{plan.name}</CardTitle>
                      <CardDescription className="mt-1">
                        {plan.duration} min · {plan.exercises.length} exercises
                      </CardDescription>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEdit(plan)}
                        className="h-8 w-8"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(plan.id!)}
                        className="h-8 w-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Exercises:</p>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {plan.exercises.slice(0, 3).map((exercise, i) => (
                        <li key={i}>• {exercise}</li>
                      ))}
                      {plan.exercises.length > 3 && (
                        <li className="text-primary">
                          + {plan.exercises.length - 3} more
                        </li>
                      )}
                    </ul>
                  </div>
                  {plan.notes && (
                    <p className="text-sm text-muted-foreground mt-4 line-clamp-2">
                      {plan.notes}
                    </p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <WorkoutPlanDialog
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        plan={selectedPlan}
      />
    </div>
  )
}
