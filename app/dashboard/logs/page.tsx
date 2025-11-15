'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import {
  getActivityLogs,
  deleteActivityLog,
  ActivityLog,
} from '@/lib/firestore'
import { ActivityLogDialog } from '@/components/dashboard/activity-log-dialog'
import { useToast } from '@/hooks/use-toast'
import { format } from 'date-fns'

export default function LogsPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    if (user) {
      loadLogs()
    }
  }, [user])

  const loadLogs = async () => {
    if (!user) return
    try {
      const data = await getActivityLogs(user.uid)
      setLogs(data)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load activity logs',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteActivityLog(id)
      setLogs(logs.filter((log) => log.id !== id))
      toast({
        title: 'Success',
        description: 'Activity log deleted',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete activity log',
        variant: 'destructive',
      })
    }
  }

  const groupedLogs = logs.reduce((acc, log) => {
    const date = log.date
    if (!acc[date]) {
      acc[date] = []
    }
    acc[date].push(log)
    return acc
  }, {} as Record<string, ActivityLog[]>)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Activity Logs</h1>
          <p className="text-muted-foreground mt-1">Track your daily workouts</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Log Activity
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : logs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">No activity logs yet</p>
            <Button onClick={() => setDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Log Your First Activity
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedLogs).map(([date, dateLogs], groupIndex) => (
            <motion.div
              key={date}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: groupIndex * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    {format(new Date(date), 'EEEE, MMMM d, yyyy')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-3 px-4 font-medium">Exercise</th>
                          <th className="text-left py-3 px-4 font-medium">Sets</th>
                          <th className="text-left py-3 px-4 font-medium">Reps</th>
                          <th className="text-left py-3 px-4 font-medium">Calories</th>
                          <th className="text-left py-3 px-4 font-medium">Notes</th>
                          <th className="text-right py-3 px-4 font-medium">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {dateLogs.map((log) => (
                          <tr key={log.id} className="border-b last:border-0 hover:bg-accent/50">
                            <td className="py-3 px-4 font-medium">{log.exercise}</td>
                            <td className="py-3 px-4 text-muted-foreground">{log.sets}</td>
                            <td className="py-3 px-4 text-muted-foreground">{log.reps}</td>
                            <td className="py-3 px-4 text-muted-foreground">{log.calories}</td>
                            <td className="py-3 px-4 text-muted-foreground text-sm">
                              {log.notes || '-'}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(log.id!)}
                                className="h-8 w-8 text-destructive hover:text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="mt-4 pt-4 border-t flex justify-between text-sm">
                    <span className="font-medium">Total Calories</span>
                    <span className="font-bold text-primary">
                      {dateLogs.reduce((sum, log) => sum + log.calories, 0)} cal
                    </span>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <ActivityLogDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) loadLogs()
        }}
      />
    </div>
  )
}
