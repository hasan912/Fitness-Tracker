'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ActivityLogDialog } from './activity-log-dialog'
import { useAuth } from '@/contexts/auth-context'
import { getActivityLogs, deleteActivityLog } from '@/lib/firestore'
import { Trash2, Plus } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'
import { format } from 'date-fns'

interface ActivityLog {
  id?: string
  exercise: string
  sets: number
  reps: number
  calories: number
  date: string
  notes?: string
}

export function DailyActivityLog() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    console.log('DailyActivityLog mounted, user:', user?.uid)
    if (user) {
      loadActivities()
    } else {
      setLoading(false)
      console.log('No user found')
    }
  }, [user])

  const loadActivities = async () => {
    if (!user) {
      console.log('loadActivities: No user')
      return
    }
    
    try {
      setLoading(true)
      setError(null)
      console.log('Loading activities for user:', user.uid)
      const logs = await getActivityLogs(user.uid)
      console.log('Loaded activities:', logs.length, logs)
      setActivities(logs.slice(0, 5))
    } catch (error: any) {
      console.error('Failed to load activities:', error)
      setError(error?.message || 'Failed to load activities')
      toast({
        title: 'Error',
        description: error?.message || 'Failed to load activities',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
      console.log('Loading complete')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      console.log('Deleting activity:', id)
      await deleteActivityLog(id)
      await loadActivities()
      toast({
        title: 'Success',
        description: 'Activity deleted',
      })
    } catch (error: any) {
      console.error('Delete error:', error)
      toast({
        title: 'Error',
        description: error?.message || 'Failed to delete activity',
        variant: 'destructive',
      })
    }
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          Please log in to view activities
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>Daily Activity Log</CardTitle>
          <Button 
            size="sm" 
            onClick={() => {
              console.log('Opening dialog')
              setDialogOpen(true)
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Log Activity
          </Button>
        </CardHeader>
        <CardContent className="pt-6">
          {error && (
            <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
              {error}
            </div>
          )}
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-8 w-16" />
                </div>
              ))}
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p className="mb-4">No activities logged yet</p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Log Your First Activity
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <p className="font-semibold">{activity.exercise}</p>
                    <div className="flex gap-4 text-sm text-muted-foreground mt-1">
                      <span>{activity.sets} sets × {activity.reps} reps</span>
                      <span>•</span>
                      <span>{activity.calories} cal</span>
                      <span>•</span>
                      <span>{format(new Date(activity.date), 'MMM dd')}</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => activity.id && handleDelete(activity.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ActivityLogDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            // Reload when dialog closes
            loadActivities()
          }
        }}
      />
    </>
  )
}
