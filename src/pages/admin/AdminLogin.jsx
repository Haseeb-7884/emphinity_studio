import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import Logo from '../../components/Logo.jsx'

export default function AdminLogin() {
  const [email,    setEmail]    = useState('admin@infinitystudio.com')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) navigate('/admin')
    })
  }, [navigate])

const handleLogin = async e => {
  e.preventDefault()
  setLoading(true)
  setError('')

  // Temporary hardcoded login
  if (email === 'admin@infinitystudio.com' && password === 'admin123') {
    localStorage.setItem('admin_logged_in', 'true')
    navigate('/admin')
    return
  }

  setError('Invalid email or password')
  setLoading(false)
}

  return (
    <div className="min-h-screen bg-lightblue flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <Logo className="w-12 h-12"/>
          <span className="font-bold text-2xl text-primary-600">Infinity Studio</span>
        </div>
        <div className="card p-8">
          <h1 className="text-2xl font-bold text-navy mb-1 text-center">Admin Login</h1>
          <p className="text-gray-400 text-sm text-center mb-8">Sign in to manage your platform</p>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="form-label">Email Address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="form-input"/>
            </div>
            <div>
              <label className="form-label">Password</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                className="form-input" placeholder="Enter your password"/>
            </div>
            {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-400 mt-6">Use your Supabase admin credentials to log in.</p>
        </div>
      </div>
    </div>
  )
}
