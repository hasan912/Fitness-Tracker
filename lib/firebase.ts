import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage, connectStorageEmulator } from 'firebase/storage'

const firebaseConfig = {
   apiKey: "AIzaSyD3bXleBflFntP197Ny0pwr-cbqcyKnYhE",
  authDomain: "fitness-d5a64.firebaseapp.com",
  projectId: "fitness-d5a64",
  storageBucket: "fitness-d5a64.firebasestorage.app",
  messagingSenderId: "593011001378",
  appId: "1:593011001378:web:78d4b8b9b418fd6015a27b",
  measurementId: "G-WRDJQKWTEN"
}

// Initialize Firebase (singleton pattern)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]

export const auth = getAuth(app)
export const db = getFirestore(app)

// Initialize Storage with better configuration
const storageInstance = getStorage(app)
// Set max operation retry time to 2 minutes (default is 10 minutes)
storageInstance.maxOperationRetryTime = 120000 // 2 minutes in milliseconds
export const storage = storageInstance

export default app
