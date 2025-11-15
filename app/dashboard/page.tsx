'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Flame, Dumbbell, Trophy, Plus } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/auth-context'
import { WeeklyCaloriesChart } from '@/components/dashboard/weekly-calories-chart'
import { DailyActivityLog } from '@/components/dashboard/daily-activity-log'
import { WorkoutPlans } from '@/components/dashboard/workout-plans'
import { getActivityLogs } from '@/lib/firestore'
import { Skeleton } from '@/components/ui/skeleton'

interface Stats {
  totalCalories: number
  totalSessions: number
  bestStreak: number
}

export default function DashboardPage() {
  const { user } = useAuth()
  const userName = user?.email?.split('@')[0] || 'User'
  const [stats, setStats] = useState<Stats>({
    totalCalories: 0,
    totalSessions: 0,
    bestStreak: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      fetchStats()
    }
  }, [user])

  const fetchStats = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const logs = await getActivityLogs(user.uid)
      
      // Calculate total calories (last 7 days)
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      const recentLogs = logs.filter(log => {
        const logDate = new Date(log.date)
        return logDate >= sevenDaysAgo
      })
      const totalCalories = recentLogs.reduce((sum, log) => sum + log.calories, 0)
      
      // Calculate total sessions (last 7 days)
      const totalSessions = recentLogs.length
      
      // Calculate best streak
      const streak = calculateBestStreak(logs)
      
      setStats({
        totalCalories,
        totalSessions,
        bestStreak: streak,
      })
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateBestStreak = (logs: any[]) => {
    if (logs.length === 0) return 0
    
    // Sort logs by date
    const sortedLogs = [...logs].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    )
    
    let currentStreak = 1
    let bestStreak = 1
    
    for (let i = 1; i < sortedLogs.length; i++) {
      const prevDate = new Date(sortedLogs[i - 1].date)
      const currDate = new Date(sortedLogs[i].date)
      
      // Calculate difference in days
      const diffTime = currDate.getTime() - prevDate.getTime()
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) {
        currentStreak++
        bestStreak = Math.max(bestStreak, currentStreak)
      } else if (diffDays > 1) {
        currentStreak = 1
      }
    }
    
    return bestStreak
  }

  const statsCards = [
    {
      name: 'Calories burned',
      value: loading ? '...' : stats.totalCalories.toLocaleString(),
      icon: Flame,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
      description: 'Last 7 days',
    },
    {
      name: 'Sessions',
      value: loading ? '...' : stats.totalSessions.toString(),
      icon: Dumbbell,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      description: 'Last 7 days',
    },
    {
      name: 'Best Streak',
      value: loading ? '...' : stats.bestStreak.toString(),
      icon: Trophy,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      description: 'Days in a row',
    },
  ]

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      {/* Main Content */}
      <div className="xl:col-span-2 space-y-6">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-xl md:text-4xl font-bold mb-2">
            Hello, {userName.charAt(0).toUpperCase() + userName.slice(1)}
          </h1>
          <p className="text-muted-foreground text-lg">{"What's your workout today?"}</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {statsCards.map((stat, index) => (
            <Card key={stat.name} className="relative overflow-hidden">
              <CardContent className="p-6">
                {loading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{stat.name}</p>
                      <p className="text-3xl font-bold">{stat.value}</p>
                      {stat.description && (
                        <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                      )}
                    </div>
                    <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                      <stat.icon className={`w-6 h-6 ${stat.color}`} />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Weekly Calories Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <WeeklyCaloriesChart />
        </motion.div>

        {/* Daily Activity Log */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          
        </motion.div>
      </div>

      {/* Sidebar - Workout Plans */}
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <WorkoutPlans />
        </motion.div>
      </div>
    </div>
  )
}
