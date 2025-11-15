'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { useAuth } from '@/contexts/auth-context'
import { getActivityLogs } from '@/lib/firestore'
import { format, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'
import { ActivityLogDialog } from './activity-log-dialog'
import Link from 'next/link'

export function WeeklyCaloriesChart() {
  const { user } = useAuth()
  const [data, setData] = useState<any[]>([])
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    if (!user) return
    try {
      const logs = await getActivityLogs(user.uid)
      
      const weekStart = startOfWeek(new Date())
      const weekEnd = endOfWeek(new Date())
      const daysOfWeek = eachDayOfInterval({ start: weekStart, end: weekEnd })
      
      const chartData = daysOfWeek.map(day => {
        const dayStr = format(day, 'yyyy-MM-dd')
        const dayLogs = logs.filter(log => log.date === dayStr)
        const calories = dayLogs.reduce((sum, log) => sum + log.calories, 0)
        return {
          day: format(day, 'EEE'),
          calories
        }
      })
      
      setData(chartData)
    } catch (error) {
      console.error('Failed to load chart data:', error)
    }
  }

  return (
    <div>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Weekly Calories</CardTitle>
              <CardDescription className="mt-1">Your calorie burn this week</CardDescription>
            </div>
            <Button variant="link" className="text-primary" >
             <Link href="/dashboard/analytics" > View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pb-2">
          <ChartContainer
            config={{
              calories: {
                label: 'Calories',
                color: 'hsl(var(--primary))',
              },
            }}
            className="h-[420px] w-full"
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 20, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis
                  dataKey="day"
                  className="text-xs"
                  stroke="#541A96"
                  tick={{ fill: '#541A96', fontSize: 12 }}
                />
                <YAxis
                  className="text-xs"
                  stroke="#541A96"
                  tick={{ fill: '#541A96', fontSize: 12 }}
                />
                <ChartTooltip 
                  content={<ChartTooltipContent />}
                  contentStyle={{
                    backgroundColor: '#541A96',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: '#541A96',
                  }}
                  labelStyle={{ color: '#541A96' }}
                  itemStyle={{ color: '#541A96' }}
                />
                <Area
                  type="monotone"
                  dataKey="calories"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorCalories)"
                  dot={{ fill: '#3b82f6', r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartContainer>
          <div className="mt-6 flex justify-center">
            <Button className="w-full max-w-xs" onClick={() => setDialogOpen(true)}>
              Log Workout
            </Button>
          </div>
        </CardContent>
      </Card>

      <ActivityLogDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) loadData()
        }}
      />
    </div>
  )
}
