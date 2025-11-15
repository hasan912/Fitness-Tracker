import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore'
import { db } from './firebase'

export interface WorkoutPlan {
  id?: string
  userId: string
  name: string
  exercises: string[]
  duration: number
  notes?: string
  createdAt: Timestamp
}

export interface ActivityLog {
  id?: string
  userId: string
  date: string
  exercise: string
  sets: number
  reps: number
  calories: number
  notes?: string
  createdAt: Timestamp
}

// Workout Plans
export async function addWorkoutPlan(plan: Omit<WorkoutPlan, 'id' | 'createdAt'>) {
  const docRef = await addDoc(collection(db, 'plans'), {
    ...plan,
    createdAt: Timestamp.now(),
  })
  return docRef.id
}

export async function getWorkoutPlans(userId: string) {
  const q = query(
    collection(db, 'plans'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as WorkoutPlan[]
}

export async function updateWorkoutPlan(id: string, data: Partial<WorkoutPlan>) {
  const docRef = doc(db, 'plans', id)
  await updateDoc(docRef, data)
}

export async function deleteWorkoutPlan(id: string) {
  await deleteDoc(doc(db, 'plans', id))
}

// Activity Logs
export async function addActivityLog(log: Omit<ActivityLog, 'id' | 'createdAt'>) {
  const docRef = await addDoc(collection(db, 'logs'), {
    ...log,
    createdAt: Timestamp.now(),
  })
  return docRef.id
}

export async function getActivityLogs(userId: string) {
  const q = query(
    collection(db, 'logs'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as ActivityLog[]
}

export async function deleteActivityLog(id: string) {
  await deleteDoc(doc(db, 'logs', id))
}

// Progress Entries
export interface ProgressEntry {
  id?: string
  userId: string
  date: string
  weight: number
  chest?: number
  waist?: number
  hips?: number
  arms?: number
  thighs?: number
  notes?: string
  createdAt: Timestamp
}

export async function addProgressEntry(entry: Omit<ProgressEntry, 'id' | 'createdAt'>) {
  const docRef = await addDoc(collection(db, 'progress'), {
    ...entry,
    createdAt: Timestamp.now(),
  })
  return docRef.id
}

export async function getProgressEntries(userId: string) {
  const q = query(
    collection(db, 'progress'),
    where('userId', '==', userId),
    orderBy('date', 'desc')
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as ProgressEntry[]
}

export async function deleteProgressEntry(id: string) {
  await deleteDoc(doc(db, 'progress', id))
}
