import { useState, useEffect } from 'react'
import './App.css'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import Navbar from './components/Navbar'
import BroKod from './components/BroKod/BroKod'

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('dashboard') // 'dashboard' or 'brokod'

  useEffect(() => {
    // Check if user is logged in (session check)
    const savedUser = localStorage.getItem('bank_user')
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const handleLogin = (userData) => {
    setUser(userData)
    localStorage.setItem('bank_user', JSON.stringify(userData))
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('bank_user')
    setView('dashboard')
  }

  if (loading) return <div className="loading">Loading...</div>

  if (user && view === 'brokod') {
    return <BroKod user={user} onBack={() => setView('dashboard')} />
  }

  return (
    <div className="app-container">
      <Navbar user={user} onLogout={handleLogout} />
      {user ? (
        <Dashboard user={user} onOpenBroKod={() => setView('brokod')} />
      ) : (
        <Auth onLogin={handleLogin} />
      )}
    </div>
  )
}

export default App
