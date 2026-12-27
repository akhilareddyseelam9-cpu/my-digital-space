
import { getFirestore } from 'firebase/firestore'


import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: 'AIzaSyD6n6Yv8KaU3SuStJrC0CwfPqyPPl04aBg',
  authDomain: 'my-digital-space-faf03.firebaseapp.com',
  projectId: 'my-digital-space-faf03',
  storageBucket: 'my-digital-space-faf03.firebasestorage.app',
  messagingSenderId: '712096081037',
  appId: '1:712096081037:web:7e505a5a2e92dce5b86ec4'
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)

export const db = getFirestore(app)