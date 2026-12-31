import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import AdminAttendance from './AdminAttendance.jsx'

// The attendance server checks this token, and that the account is an attendance admin.
const getAccessToken = async () => (await supabase.auth.getSession()).data.session?.access_token

export default function AttendanceAdminPage() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <p className="text-gray-500">Loading…</p>
  if (session) return <AdminAttendance getAccessToken={getAccessToken} />

  return (
    <div>
      <h1 className="text-2xl font-bold text-navy mb-6">Attendance</h1>
      <div className="card p-8 max-w-xl">
        <h2 className="text-lg font-bold text-navy mb-2">Please log in again</h2>
        <p className="text-gray-500 text-sm">Sign out, then log in with your admin password. Attendance will open here.</p>
      </div>
    </div>
  )
}
