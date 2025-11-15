'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/auth-context'
import { getWorkoutPlans, WorkoutPlan } from '@/lib/firestore'
import { WorkoutPlanDialog } from './workout-plan-dialog'
import { DailyActivityLog } from './daily-activity-log'

export function WorkoutPlans() {
  const { user } = useAuth()
  const [plans, setPlans] = useState<WorkoutPlan[]>([])
  const [selectedPlan, setSelectedPlan] = useState<WorkoutPlan | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    if (user) {
      loadPlans()
    }
  }, [user])

  const loadPlans = async () => {
    if (!user) return
    try {
      const data = await getWorkoutPlans(user.uid)
      setPlans(data.slice(0, 3)) // Show only first 3
      if (data.length > 0) {
        setSelectedPlan(data[0])
      }
    } catch (error) {
      console.error('Failed to load plans:', error)
    }
  }

  return (
    <>
      <div className="space-y-6">
        {/* Workout Plans List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Workout Plans</CardTitle>
              <Button size="sm" className="gap-2" onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4" />
                New Plan
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {plans.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No workout plans yet
              </p>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-4 text-sm font-medium text-muted-foreground pb-2">
                  <div>Name</div>
                  <div>Duration</div>
                </div>
                {plans.map((plan, index) => (
                  <motion.div
                    key={plan.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                    className="grid grid-cols-2 gap-4 items-center p-3 rounded-xl hover:bg-accent transition-colors cursor-pointer"
                    onClick={() => setSelectedPlan(plan)}
                  >
                    <div className="font-medium">{plan.name}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">{plan.duration} min</span>
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Plan Details */}
        {selectedPlan && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Plan Details</CardTitle>

              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-3">{selectedPlan.name}</h3>
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Exercises</p>
                  {selectedPlan.exercises.map((exercise, i) => (
                    <div key={i} className="text-sm py-1">
                      {exercise}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Daily Activity Log (Sidebar version) */}
        <Card>
         <DailyActivityLog />
        </Card>
      </div>

      <WorkoutPlanDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) loadPlans()
        }}
      />
    </>
  )
}
