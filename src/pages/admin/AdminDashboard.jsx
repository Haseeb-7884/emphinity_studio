import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase.js'

export default function AdminDashboard() {
  const [stats,   setStats]   = useState({ courses:0, testimonials:0, articles:0, faqs:0, sections:0, categories:0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [c,t,a,f,s,cat] = await Promise.all([
        supabase.from('courses').select('id', { count:'exact', head:true }),
        supabase.from('testimonials').select('id', { count:'exact', head:true }),
        supabase.from('articles').select('id', { count:'exact', head:true }),
        supabase.from('faqs').select('id', { count:'exact', head:true }),
        supabase.from('section_visibility').select('*').eq('is_visible', true),
        supabase.from('categories').select('id', { count:'exact', head:true }),
      ])
      setStats({ courses:c.count||0, testimonials:t.count||0, articles:a.count||0, faqs:f.count||0, sections:s.data?.length||0, categories:cat.count||0 })
      setLoading(false)
    }
    load()
  }, [])

  const cards = [
    { label:'Total Courses',    val:stats.courses,      icon:'📚', to:'/admin/courses' },
    { label:'Testimonials',     val:stats.testimonials, icon:'⭐', to:'/admin/testimonials' },
    { label:'Blog Articles',    val:stats.articles,     icon:'📝', to:'/admin/articles' },
    { label:'FAQ Items',        val:stats.faqs,         icon:'❓', to:'/admin/faqs' },
    { label:'Categories',       val:stats.categories,   icon:'📂', to:'/admin/categories' },
    { label:'Active Sections',  val:stats.sections,     icon:'👁️', to:'/admin/sections' },
  ]

  const actions = [
    { to:'/admin/sections',   label:'Manage Sections',   desc:'Toggle homepage sections on/off',    icon:'👁️' },
    { to:'/admin/categories', label:'Manage Categories', desc:'Add/edit categories for courses & blog', icon:'📂' },
    { to:'/admin/courses',    label:'Add New Course',    desc:'Create a new training program',       icon:'📚' },
    { to:'/admin/settings',   label:'Update Settings',   desc:'Edit hero text, stats, contact info', icon:'⚙️' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy mb-1">Dashboard</h1>
        <p className="text-gray-500 text-sm">Welcome back! Here's an overview of your platform.</p>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading stats…</div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          {cards.map(c => (
            <Link key={c.label} to={c.to} className="card p-5 flex flex-col items-center text-center hover:-translate-y-0.5 transition-transform duration-150">
              <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center text-2xl mb-3">{c.icon}</div>
              <div className="text-3xl font-bold text-primary-600 mb-1">{c.val}</div>
              <div className="text-gray-500 text-xs">{c.label}</div>
            </Link>
          ))}
        </div>
      )}

      <h2 className="text-lg font-bold text-navy mb-4">Quick Actions</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map(a => (
          <Link key={a.to} to={a.to} className="card p-5 hover:-translate-y-0.5 transition-transform duration-150">
            <div className="text-2xl mb-3">{a.icon}</div>
            <h3 className="font-semibold text-navy text-sm mb-1">{a.label}</h3>
            <p className="text-gray-400 text-xs leading-snug">{a.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}