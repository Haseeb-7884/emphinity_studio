import { useEffect, useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'
import Logo from '../../components/Logo.jsx'

const NAV = [
  { to:'/admin',              label:'Dashboard',         icon:'📊', end:true },
  { to:'/admin/sections',     label:'Section Visibility', icon:'👁️' },
  { to:'/admin/courses',      label:'Courses',           icon:'📚' },
  { to:'/admin/testimonials', label:'Testimonials',      icon:'⭐' },
  { to:'/admin/articles',     label:'Blog Articles',     icon:'📝' },
  { to:'/admin/faqs',         label:'FAQs',              icon:'❓' },
  { to:'/admin/settings',     label:'Settings',          icon:'⚙️' },
]

export default function AdminLayout() {
  const [user,     setUser]     = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [sideOpen, setSideOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate('/admin/login')
      else setUser(session.user)
      setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      (async () => { if (!session) navigate('/admin/login'); else setUser(session.user) })()
    })
    return () => subscription.unsubscribe()
  }, [navigate])

  if (loading) return <div className="min-h-screen bg-lightblue flex items-center justify-center"><span className="text-primary-600 font-semibold">Loading…</span></div>
  if (!user)   return null

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-navy text-white flex flex-col transform transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${sideOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-5 border-b border-white/10 flex items-center gap-3">
          <div className="bg-white rounded-lg p-1.5"><Logo className="w-8 h-8"/></div>
          <div>
            <div className="font-bold text-white text-sm">Infinity Studio</div>
            <div className="text-blue-300 text-xs">Admin Panel</div>
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} onClick={() => setSideOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive ? 'bg-primary-600 text-white' : 'text-blue-200 hover:bg-white/10 hover:text-white'
                }`
              }>
              <span>{item.icon}</span>{item.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-sm font-bold">
              {user.email?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-medium truncate">{user.email}</div>
              <div className="text-blue-300 text-xs">Administrator</div>
            </div>
          </div>
          <button onClick={() => supabase.auth.signOut().then(() => navigate('/admin/login'))}
            className="w-full px-4 py-2 rounded-xl text-sm font-medium text-blue-200 hover:bg-white/10 hover:text-white transition-colors text-left">
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {sideOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSideOpen(false)}/>}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <button onClick={() => setSideOpen(o => !o)} className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <span className="font-semibold text-navy hidden lg:block">Admin Panel</span>
          <a href="/" target="_blank" className="text-sm text-primary-600 hover:text-primary-800 flex items-center gap-1 font-medium">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
            </svg>View Site
          </a>
        </header>
        <main className="flex-1 p-6 overflow-y-auto"><Outlet/></main>
      </div>
    </div>
  )
}
