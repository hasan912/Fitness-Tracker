'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Calendar, Plus, Trash2, Target, Activity } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/auth-context'
import { useToast } from '@/hooks/use-toast'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Line, LineChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { format } from 'date-fns'
import { 
  addProgressEntry, 
  getProgressEntries, 
  deleteProgressEntry,
  type ProgressEntry 
} from '@/lib/firestore'

export default function ProgressTrackerPage() {
  const { user } = useAuth()
  const { toast } = useToast()
  const [entries, setEntries] = useState<ProgressEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedMetric, setSelectedMetric] = useState<string>('weight')
  const [submitting, setSubmitting] = useState(false)
  
  // Form states
  const [formData, setFormData] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    weight: '',
    chest: '',
    waist: '',
    hips: '',
    arms: '',
    thighs: '',
    notes: '',
  })

  useEffect(() => {
    if (user) {
      loadEntries()
    }
  }, [user])

  const loadEntries = async () => {
    if (!user) return
    
    try {
      setLoading(true)
      const data = await getProgressEntries(user.uid)
      setEntries(data)
    } catch (error) {
      console.error('Error loading progress entries:', error)
      toast({
        title: 'Error',
        description: 'Failed to load progress entries',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) return

    try {
      setSubmitting(true)

      const newEntry: any = {
        userId: user.uid,
        date: formData.date,
        weight: parseFloat(formData.weight),
      }

      // Only add optional fields if they have values
      if (formData.chest) newEntry.chest = parseFloat(formData.chest)
      if (formData.waist) newEntry.waist = parseFloat(formData.waist)
      if (formData.hips) newEntry.hips = parseFloat(formData.hips)
      if (formData.arms) newEntry.arms = parseFloat(formData.arms)
      if (formData.thighs) newEntry.thighs = parseFloat(formData.thighs)
      if (formData.notes.trim()) newEntry.notes = formData.notes.trim()

      await addProgressEntry(newEntry)
      await loadEntries() // Reload to get updated data
      
      toast({
        title: 'Success',
        description: 'Progress entry added successfully',
      })
      
      setDialogOpen(false)
      resetForm()
    } catch (error) {
      console.error('Error adding progress entry:', error)
      toast({
        title: 'Error',
        description: 'Failed to add progress entry',
        variant: 'destructive',
      })
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setFormData({
      date: format(new Date(), 'yyyy-MM-dd'),
      weight: '',
      chest: '',
      waist: '',
      hips: '',
      arms: '',
      thighs: '',
      notes: '',
    })
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteProgressEntry(id)
      setEntries(entries.filter(e => e.id !== id))
      toast({
        title: 'Success',
        description: 'Entry deleted',
      })
    } catch (error) {
      console.error('Error deleting entry:', error)
      toast({
        title: 'Error',
        description: 'Failed to delete entry',
        variant: 'destructive',
      })
    }
  }

  const getChartData = () => {
    return entries
      .slice()
      .reverse()
      .map(entry => ({
        date: format(new Date(entry.date), 'MMM dd'),
        value: entry[selectedMetric as keyof ProgressEntry] as number,
      }))
      .filter(item => item.value !== undefined)
  }

  const getProgress = () => {
    if (entries.length < 2) return null
    const latest = entries[0]
    const previous = entries[1]
    const diff = latest.weight - previous.weight
    return diff
  }

  const getTotalProgress = () => {
    if (entries.length < 2) return 0
    const latest = entries[0]
    const oldest = entries[entries.length - 1]
    return oldest.weight - latest.weight
  }

  const progress = getProgress()

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Progress Tracker</h1>
          <p className="text-muted-foreground mt-1">Track your body measurements and weight</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button size="lg">
              <Plus className="w-4 h-4 mr-2" />
              Add Entry
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Progress Entry</DialogTitle>
              <DialogDescription>
                Record your measurements and weight
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg) *</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    placeholder="70.5"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="chest">Chest (cm)</Label>
                  <Input
                    id="chest"
                    type="number"
                    step="0.1"
                    placeholder="100"
                    value={formData.chest}
                    onChange={(e) => setFormData({ ...formData, chest: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="waist">Waist (cm)</Label>
                  <Input
                    id="waist"
                    type="number"
                    step="0.1"
                    placeholder="85"
                    value={formData.waist}
                    onChange={(e) => setFormData({ ...formData, waist: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hips">Hips (cm)</Label>
                  <Input
                    id="hips"
                    type="number"
                    step="0.1"
                    placeholder="95"
                    value={formData.hips}
                    onChange={(e) => setFormData({ ...formData, hips: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="arms">Arms (cm)</Label>
                  <Input
                    id="arms"
                    type="number"
                    step="0.1"
                    placeholder="35"
                    value={formData.arms}
                    onChange={(e) => setFormData({ ...formData, arms: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="thighs">Thighs (cm)</Label>
                  <Input
                    id="thighs"
                    type="number"
                    step="0.1"
                    placeholder="55"
                    value={formData.thighs}
                    onChange={(e) => setFormData({ ...formData, thighs: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Input
                  id="notes"
                  placeholder="Feeling great today!"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <div className="flex gap-2 justify-end pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setDialogOpen(false)}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? 'Adding...' : 'Add Entry'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : entries.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-primary/10 rounded-xl">
                  <Activity className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Current Weight</p>
                  <p className="text-2xl font-bold">{entries[0].weight} kg</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className={`p-3 rounded-xl ${progress && progress < 0 ? 'bg-green-500/10' : 'bg-orange-500/10'}`}>
                  {progress && progress < 0 ? (
                    <TrendingDown className="w-5 h-5 text-green-500" />
                  ) : (
                    <TrendingUp className="w-5 h-5 text-orange-500" />
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Weekly Change</p>
                  <p className="text-2xl font-bold">
                    {progress ? `${progress > 0 ? '+' : ''}${progress.toFixed(1)} kg` : 'N/A'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-blue-500/10 rounded-xl">
                  <Target className="w-5 h-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Progress</p>
                  <p className="text-2xl font-bold">{getTotalProgress().toFixed(1)} kg</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      {/* Chart Section */}
      {!loading && entries.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Progress Chart</CardTitle>
                <CardDescription>Track your measurements over time</CardDescription>
              </div>
              <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weight">Weight</SelectItem>
                  <SelectItem value="chest">Chest</SelectItem>
                  <SelectItem value="waist">Waist</SelectItem>
                  <SelectItem value="hips">Hips</SelectItem>
                  <SelectItem value="arms">Arms</SelectItem>
                  <SelectItem value="thighs">Thighs</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={getChartData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis
                  dataKey="date"
                  className="text-xs"
                  stroke="#541A96"
                  tick={{ fill: '#541A96', fontSize: 12 }}
                />
                <YAxis
                  className="text-xs"
                  stroke="#541A96"
                  tick={{ fill: '#541A96', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#541A96',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: '#541A96',
                  }}
                  labelStyle={{ color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', stroke: '#fff', strokeWidth: 2, r: 5 }}
                  activeDot={{ r: 7, fill: '#3b82f6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Entries List */}
      {loading ? (
        <Card>
          <CardHeader>
            <CardTitle>Progress History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </CardContent>
        </Card>
      ) : entries.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="max-w-md mx-auto">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Activity className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Start Tracking Your Progress</h3>
              <p className="text-muted-foreground mb-6">
                Add your first entry to start tracking your fitness journey
              </p>
              <Button size="lg" onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Entry
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Progress History</CardTitle>
            <CardDescription>Your recorded measurements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {entries.map((entry, index) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant="outline">
                          <Calendar className="w-3 h-3 mr-1" />
                          {format(new Date(entry.date), 'MMM dd, yyyy')}
                        </Badge>
                        {index === 0 && <Badge>Latest</Badge>}
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Weight</p>
                          <p className="font-semibold">{entry.weight} kg</p>
                        </div>
                        {entry.chest && (
                          <div>
                            <p className="text-muted-foreground">Chest</p>
                            <p className="font-semibold">{entry.chest} cm</p>
                          </div>
                        )}
                        {entry.waist && (
                          <div>
                            <p className="text-muted-foreground">Waist</p>
                            <p className="font-semibold">{entry.waist} cm</p>
                          </div>
                        )}
                        {entry.hips && (
                          <div>
                            <p className="text-muted-foreground">Hips</p>
                            <p className="font-semibold">{entry.hips} cm</p>
                          </div>
                        )}
                        {entry.arms && (
                          <div>
                            <p className="text-muted-foreground">Arms</p>
                            <p className="font-semibold">{entry.arms} cm</p>
                          </div>
                        )}
                        {entry.thighs && (
                          <div>
                            <p className="text-muted-foreground">Thighs</p>
                            <p className="font-semibold">{entry.thighs} cm</p>
                          </div>
                        )}
                      </div>
                      {entry.notes && (
                        <p className="text-sm text-muted-foreground mt-2 italic">"{entry.notes}"</p>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => entry.id && handleDelete(entry.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
