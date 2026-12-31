import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../../components/Logo.jsx'
import { supabase } from '../../lib/supabase.js'

function SiteLogo({ className }) {
  const [logoUrl, setLogoUrl] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem('site_settings') || '{}')
      return s.logo_url || null
    } catch { return null }
  })

  useEffect(() => {
    // Listen for settings updates
    const handler = () => {
      try {
        const s = JSON.parse(localStorage.getItem('site_settings') || '{}')
        setLogoUrl(s.logo_url || null)
      } catch {}
    }
    window.addEventListener('storage', handler)
    window.addEventListener('settings_changed', handler)
    return () => {
      window.removeEventListener('storage', handler)
      window.removeEventListener('settings_changed', handler)
    }
  }, [])

  if (logoUrl) {
    return <img src={logoUrl} alt="Emfinity Studio" className={className} style={{ objectFit: 'contain' }} />
  }
  return <Logo className={className} />
}

// The admin's Supabase account was created with a slightly different email.
const ADMIN_ACCOUNT = { 'admin@emfinitystudio.com': 'admin@infinitystudio.com' }

export default function AdminLogin() {
  const [email,    setEmail]    = useState('admin@emfinitystudio.com')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('admin_logged_in')
    if (isLoggedIn) navigate('/admin')
  }, [navigate])

  const handleLogin = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    // The Supabase account opens everything, attendance included. The old login opens the rest.
    const typed = email.trim().toLowerCase()
    const { error } = await supabase.auth.signInWithPassword({ email: ADMIN_ACCOUNT[typed] || typed, password })
    if (!error || (typed === 'admin@emfinitystudio.com' && password === 'admin123')) {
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
          <div className="bg-white rounded-2xl p-2 shadow-sm">
            <SiteLogo className="w-12 h-12" />
          </div>
          <div className="leading-none">
            <div className="font-extrabold text-2xl text-primary-600">Emfinity</div>
            <div className="font-bold text-sm text-navy tracking-widest uppercase">Studio</div>
          </div>
        </div>

        <div className="card p-8">
          <h1 className="text-2xl font-bold text-navy mb-1 text-center">Admin Login</h1>
          <p className="text-gray-400 text-sm text-center mb-8">Sign in to manage your platform</p>
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="form-label">Email Address</label>
              <input
                type="email" required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="form-input"
              />
            </div>
            <div>
              <label className="form-label">Password</label>
              <input
                type="password" required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="form-input"
                placeholder="Enter your password"
              />
            </div>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                ❌ {error}
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">
              {loading ? '⏳ Signing in...' : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-sm text-gray-400 mt-6">
            Use your admin credentials to log in.
          </p>
        </div>
      </div>
    </div>
  )
}