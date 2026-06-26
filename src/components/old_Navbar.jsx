import { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import Logo from './Logo.jsx'

const NAV_LINKS = [
  { to: '/',        label: 'Home',      exact: true },
  { to: '/courses', label: 'Courses' },
  { to: '/about',   label: 'Training' },
  { to: '/about',   label: 'Community' },
  { to: '/blog',    label: 'Blog' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled]   = useState(false)
  const [menuOpen, setMenuOpen]   = useState(false)

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  return (
    <nav className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
      scrolled ? 'bg-white shadow-md py-2' : 'bg-white/95 backdrop-blur-sm py-3'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5">
            <Logo className="w-10 h-10" />
            <span className="font-bold text-xl text-primary-600 tracking-tight">Infinity Studio</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-0.5">
            {NAV_LINKS.map((l, i) => (
              <NavLink key={i} to={l.to} end={l.exact}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'text-primary-600 bg-primary-50' : 'text-navy hover:text-primary-600 hover:bg-primary-50'
                  }`
                }
              >{l.label}</NavLink>
            ))}
          </div>

          {/* CTA */}
          <div className="hidden lg:block">
            <Link to="/courses" className="btn-primary">Get Started</Link>
          </div>

          {/* Hamburger */}
          <button onClick={() => setMenuOpen(o => !o)}
            className="lg:hidden p-2 rounded-lg text-navy hover:bg-primary-50 transition-colors">
            {menuOpen
              ? <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
              : <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/></svg>
            }
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="lg:hidden mt-3 border-t border-primary-100 pt-4 pb-2 space-y-1">
            {NAV_LINKS.map((l, i) => (
              <NavLink key={i} to={l.to} end={l.exact} onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'text-primary-600 bg-primary-50' : 'text-navy hover:text-primary-600 hover:bg-primary-50'
                  }`
                }
              >{l.label}</NavLink>
            ))}
            <div className="pt-3">
              <Link to="/courses" onClick={() => setMenuOpen(false)} className="btn-primary w-full">Get Started</Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
