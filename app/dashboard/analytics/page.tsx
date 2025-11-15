'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/contexts/auth-context'
import { getActivityLogs, ActivityLog } from '@/lib/firestore'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Line, LineChart } from 'recharts'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { TrendingUp, Flame, Dumbbell, Calendar } from 'lucide-react'
import { format, subDays, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'

export default function AnalyticsPage() {
  const { user } = useAuth()
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)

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
      console.error('Failed to load logs:', error)
    } finally {
      setLoading(false)
    }
  }

  // Calculate weekly calories
  const weekStart = startOfWeek(new Date())
  const weekEnd = endOfWeek(new Date())
  const daysOfWeek = eachDayOfInterval({ start: weekStart, end: weekEnd })
  
  const weeklyData = daysOfWeek.map(day => {
    const dayStr = format(day, 'yyyy-MM-dd')
    const dayLogs = logs.filter(log => log.date === dayStr)
    const calories = dayLogs.reduce((sum, log) => sum + log.calories, 0)
    return {
      day: format(day, 'EEE'),
      calories,
      sessions: dayLogs.length
    }
  })

  // Calculate monthly trend
  const last30Days = Array.from({ length: 30 }, (_, i) => {
    const date = subDays(new Date(), 29 - i)
    const dateStr = format(date, 'yyyy-MM-dd')
    const dayLogs = logs.filter(log => log.date === dateStr)
    return {
      date: format(date, 'MMM d'),
      calories: dayLogs.reduce((sum, log) => sum + log.calories, 0),
    }
  })

  // Exercise frequency
  const exerciseFrequency = logs.reduce((acc, log) => {
    acc[log.exercise] = (acc[log.exercise] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const topExercises = Object.entries(exerciseFrequency)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([exercise, count]) => ({ exercise, count }))

  // Stats
  const totalCalories = logs.reduce((sum, log) => sum + log.calories, 0)
  const totalSessions = logs.length
  const avgCaloriesPerSession = totalSessions > 0 ? Math.round(totalCalories / totalSessions) : 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics</h1>
        <p className="text-muted-foreground mt-1">Track your fitness progress</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading...</div>
      ) : (
        <>
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total Calories</p>
                      <p className="text-3xl font-bold">{totalCalories}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-orange-500/10">
                      <Flame className="w-6 h-6 text-orange-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Total Sessions</p>
                      <p className="text-3xl font-bold">{totalSessions}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-blue-500/10">
                      <Dumbbell className="w-6 h-6 text-blue-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Avg per Session</p>
                      <p className="text-3xl font-bold">{avgCaloriesPerSession}</p>
                    </div>
                    <div className="p-3 rounded-xl bg-green-500/10">
                      <TrendingUp className="w-6 h-6 text-green-500" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Calories */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Weekly Calories</CardTitle>
                  <CardDescription>Calories burned this week</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      calories: {
                        label: 'Calories',
                        color: 'hsl(var(--primary))',
                      },
                    }}
                    className="h-[300px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyData}>
                        <defs>
                          <linearGradient id="colorCalories" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="day"
                          className="text-xs"
                          tick={{ fill: '#541A96' }}
                        />
                        <YAxis
                          className="text-xs"
                          tick={{ fill: '#541A96' }}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area
                          type="monotone"
                          dataKey="calories"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#colorCalories)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Weekly Sessions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Weekly Sessions</CardTitle>
                  <CardDescription>Workout sessions this week</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      sessions: {
                        label: 'Sessions',
                        color: 'hsl(var(--accent))',
                      },
                    }}
                    className="h-[300px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={weeklyData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="day"
                          className="text-xs"
                          tick={{ fill: '#541A96' }}
                        />
                        <YAxis
                          className="text-xs"
                          tick={{ fill: '#541A96' }}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Bar
                          dataKey="sessions"
                          fill="hsl(var(--accent))"
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* 30-Day Trend */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.5 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>30-Day Trend</CardTitle>
                  <CardDescription>Your calorie burn over the last month</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      calories: {
                        label: 'Calories',
                        color: 'hsl(var(--chart-3))',
                      },
                    }}
                    className="h-[300px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={last30Days}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="date"
                          className="text-xs"
                          tick={{ fill: '#541A96' }}
                          interval="preserveStartEnd"
                        />
                        <YAxis
                          className="text-xs"
                          tick={{ fill: '#541A96' }}
                        />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line
                          type="monotone"
                          dataKey="calories"
                          stroke="hsl(var(--chart-3))"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Top Exercises */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.6 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Top Exercises</CardTitle>
                  <CardDescription>Most frequently performed</CardDescription>
                </CardHeader>
                <CardContent>
                  {topExercises.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      No exercise data yet
                    </p>
                  ) : (
                    <ChartContainer
                      config={{
                        count: {
                          label: 'Times Performed',
                          color: 'hsl(var(--chart-4))',
                        },
                      }}
                      className="h-[300px] w-full"
                    >
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={topExercises} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis
                            type="number"
                            className="text-xs"
                            tick={{ fill: '#541A96' }}
                          />
                          <YAxis
                            type="category"
                            dataKey="exercise"
                            className="text-xs"
                            tick={{ fill: '#541A96' }}
                            width={100}
                          />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar
                            dataKey="count"
                            fill="#CFC3E0"
                            radius={[0, 8, 8, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </>
      )}
    </div>
  )
}
