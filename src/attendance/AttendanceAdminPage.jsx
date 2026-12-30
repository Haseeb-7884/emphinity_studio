import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import AdminAttendance from './AdminAttendance.jsx'

// Attendance needs a real login that the server can check. It has its own client,
// so signing in here changes nothing for the other admin pages.
const auth = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
  auth: { storageKey: 'attendance-admin' },
}).auth

const getAccessToken = async () => (await auth.getSession()).data.session?.access_token

export default function AttendanceAdminPage() {
  const [user, setUser] = useState(undefined)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const { data } = auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null))
    return () => data.subscription.unsubscribe()
  }, [])

  const login = async e => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await auth.signInWithPassword({ email, password })
    if (error) setError(error.status === 400 ? 'Wrong email or password.' : error.message)
    setPassword('')
    setLoading(false)
  }

  if (user === undefined) return <p className="text-gray-500">Loading…</p>

  if (!user) {
    return (
      <div className="card p-8 max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-navy mb-1">Attendance login</h1>
        <p className="text-gray-500 text-sm mb-6">Attendance records have their own secure login.</p>
        <form onSubmit={login} className="space-y-5">
          <div>
            <label className="form-label" htmlFor="att-email">Email Address</label>
            <input id="att-email" type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="form-input" />
          </div>
          <div>
            <label className="form-label" htmlFor="att-password">Password</label>
            <input id="att-password" type="password" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="form-input" />
          </div>
          {error && <div role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">{error}</div>}
          <button type="submit" disabled={loading} className="btn-primary w-full py-3.5">{loading ? 'Signing in…' : 'Sign In'}</button>
        </form>
      </div>
    )
  }

  return (
    <>
      <AdminAttendance getAccessToken={getAccessToken} />
      <p className="text-sm text-gray-500 mt-6">
        Signed in as {user.email}.{' '}
        <button type="button" className="text-primary-600 underline" onClick={() => auth.signOut({ scope: 'local' })}>Sign out of attendance</button>
      </p>
    </>
  )
}
