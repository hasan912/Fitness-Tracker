'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/auth-context'
import { LoginForm } from '@/components/auth/login-form'
import { FitnessLoader } from '@/components/fitness-loader'
import { motion } from 'framer-motion'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  if (loading) {
    return <FitnessLoader />
  }

  if (user) {
    return <FitnessLoader />
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500/10 via-background to-green-500/10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md px-4"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">FitTrack</h1>
          <p className="text-muted-foreground">Your Personal Fitness Journey</p>
        </div>
        <LoginForm />
      </motion.div>
    </div>
  )
}
