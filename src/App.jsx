import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './firebase'
import './App.css'
import Dashboard from './Dashboard'
import Welcome from './Welcome'
import Login from './Login'

function App() {
  const [user, setUser] = useState(null)
  const [explored, setExplored] = useState(false)

  useEffect(() => onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser)
    if (!currentUser) setExplored(false)
  }), [])

  if (!user) return <Login />
  if (!explored) return <Welcome onExplore={() => setExplored(true)} />
  return <Dashboard user={user} />
}

export default App