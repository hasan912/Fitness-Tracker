'use client'

import { motion } from 'framer-motion'

export function FitnessLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background">
      <motion.div
        className="relative w-16 h-16"
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: 'linear',
        }}
      >
        {/* Dumbbell loader */}
        <svg
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full text-primary"
        >
          <rect x="6" y="26" width="6" height="12" rx="2" fill="currentColor" />
          <rect x="52" y="26" width="6" height="12" rx="2" fill="currentColor" />
          <rect x="12" y="24" width="4" height="16" rx="1" fill="currentColor" />
          <rect x="48" y="24" width="4" height="16" rx="1" fill="currentColor" />
          <rect x="16" y="30" width="32" height="4" rx="1" fill="currentColor" />
        </svg>
      </motion.div>
    </div>
  )
}
