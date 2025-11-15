'use client'

import { useState, useEffect } from 'react'
import { Plus, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/contexts/auth-context'
import { addWorkoutPlan, updateWorkoutPlan, WorkoutPlan } from '@/lib/firestore'
import { useToast } from '@/hooks/use-toast'

interface WorkoutPlanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  plan?: WorkoutPlan | null
}

export function WorkoutPlanDialog({ open, onOpenChange, plan }: WorkoutPlanDialogProps) {
  const { user } = useAuth()
  const { toast } = useToast()
  const [name, setName] = useState('')
  const [duration, setDuration] = useState('')
  const [exercises, setExercises] = useState<string[]>([''])
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (plan) {
      setName(plan.name)
      setDuration(plan.duration.toString())
      setExercises(plan.exercises.length ? plan.exercises : [''])
      setNotes(plan.notes || '')
    } else {
      setName('')
      setDuration('')
      setExercises([''])
      setNotes('')
    }
  }, [plan, open])

  const handleAddExercise = () => {
    setExercises([...exercises, ''])
  }

  const handleRemoveExercise = (index: number) => {
    setExercises(exercises.filter((_, i) => i !== index))
  }

  const handleExerciseChange = (index: number, value: string) => {
    const newExercises = [...exercises]
    newExercises[index] = value
    setExercises(newExercises)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      const filteredExercises = exercises.filter((e) => e.trim() !== '')
      
      if (plan?.id) {
        await updateWorkoutPlan(plan.id, {
          name,
          duration: parseInt(duration),
          exercises: filteredExercises,
          notes,
        })
        toast({
          title: 'Success',
          description: 'Workout plan updated',
        })
      } else {
        await addWorkoutPlan({
          userId: user.uid,
          name,
          duration: parseInt(duration),
          exercises: filteredExercises,
          notes,
        })
        toast({
          title: 'Success',
          description: 'Workout plan created',
        })
      }
      onOpenChange(false)
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save workout plan',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{plan ? 'Edit Workout Plan' : 'Create Workout Plan'}</DialogTitle>
          <DialogDescription>
            {plan ? 'Update your workout plan details' : 'Add a new workout plan to your routine'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Plan Name</Label>
              <Input
                id="name"
                placeholder="e.g. Chest Day"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="30"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Exercises</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddExercise}
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Exercise
              </Button>
            </div>
            <div className="space-y-2">
              {exercises.map((exercise, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder={`Exercise ${index + 1}`}
                    value={exercise}
                    onChange={(e) => handleExerciseChange(index, e.target.value)}
                  />
                  {exercises.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveExercise(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : plan ? 'Update Plan' : 'Create Plan'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
