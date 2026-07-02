import { useEffect, useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import Logo from '../../components/Logo.jsx'

const NAV = [
  { to: '/admin',              label: 'Dashboard',          icon: '📊', end: true },
  { to: '/admin/sections',     label: 'Section Visibility', icon: '👁️' },
  { to: '/admin/courses',      label: 'Courses',            icon: '📚' },
  { to: '/admin/testimonials', label: 'Testimonials',       icon: '⭐' },
  { to: '/admin/articles',     label: 'Blog Articles',      icon: '📝' },
  { to: '/admin/faqs',         label: 'FAQs',               icon: '❓' },
  { to: '/admin/settings',     label: 'Settings',           icon: '⚙️' },
]

export default function AdminLayout() {
  const [sideOpen, setSideOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('admin_logged_in')
    if (!isLoggedIn) {
      navigate('/admin/login')
    }
  }, [navigate])

  const isLoggedIn = localStorage.getItem('admin_logged_in')
  if (!isLoggedIn) return null

  const handleSignOut = () => {
    localStorage.removeItem('admin_logged_in')
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#f9fafb' }}>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${sideOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ background: '#0D1B2A' }}>

        {/* Logo */}
        <div className="p-5 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ background: 'white', borderRadius: 10, padding: 6 }}>
            <Logo className="w-8 h-8" />
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: 700, fontSize: 14 }}>Emfinity Studio</div>
            <div style={{ color: '#93c5fd', fontSize: 11 }}>Admin Panel</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSideOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-blue-200 hover:text-white'
                }`
              }
              style={({ isActive }) => ({
                backgroundColor: isActive ? '#1565C0' : 'transparent',
              })}
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="flex items-center gap-3 mb-3">
            <div style={{ width: 32, height: 32, background: '#1565C0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14 }}>
              A
            </div>
            <div>
              <div style={{ color: 'white', fontSize: 12, fontWeight: 500 }}>admin@emfinitystudio.com</div>
              <div style={{ color: '#93c5fd', fontSize: 11 }}>Administrator</div>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            style={{ width: '100%', textAlign: 'left', padding: '8px 16px', borderRadius: 12, color: '#93c5fd', fontSize: 14, background: 'transparent', border: 'none', cursor: 'pointer' }}
            onMouseOver={e => e.target.style.background = 'rgba(255,255,255,0.1)'}
            onMouseOut={e => e.target.style.background = 'transparent'}
          >
            🚪 Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sideOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: 'rgba(0,0,0,0.5)' }}
          onClick={() => setSideOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Header */}
        <header
          className="px-6 py-4 flex items-center justify-between sticky top-0 z-30"
          style={{ background: 'white', borderBottom: '1px solid #e5e7eb' }}
        >
          <button
            onClick={() => setSideOpen(o => !o)}
            className="lg:hidden p-2 rounded-lg"
            style={{ color: '#6b7280' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span style={{ fontWeight: 600, color: '#0D1B2A' }} className="hidden lg:block">
            Admin Panel
          </span>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            style={{ color: '#1565C0', fontSize: 14, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            View Site
          </a>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}