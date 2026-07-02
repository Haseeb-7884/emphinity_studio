import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

// Exact section_key values matching the database + homepage
const META = {
  live_experience:      { label: 'Live Learning Experiences',           desc: 'Meet & Greet and UK Community cards',          icon: '🎯' },
  courses_section:      { label: 'Online Zoom-Based Trainings',         desc: 'Courses grid section',                          icon: '📚' },
  shop_section:         { label: 'Knowledge Hub / Ecommerce Shop',      desc: 'eBay vs Amazon comparison and featured guide',  icon: '🛒' },
  blog_section:         { label: 'Recent Articles / Blog',              desc: 'Latest blog posts and articles grid',           icon: '📝' },
  student_achievements: { label: 'Student Achievements / Testimonials', desc: 'Student success testimonials carousel',         icon: '⭐' },
  as_seen_on:           { label: 'As Seen On',                          desc: 'Media outlet logos strip',                      icon: '📺' },
  faq_section:          { label: 'FAQ Section',                         desc: 'Frequently Asked Questions accordion',          icon: '❓' },
}

export default function AdminSections() {
  const [sections, setSections] = useState([])
  const [saving,   setSaving]   = useState({})
  const [loading,  setLoading]  = useState(true)
  const [inserting, setInserting] = useState(false)

  const fetchSections = async () => {
    const { data } = await supabase.from('section_visibility').select('*')
    if (data) {
      // Only show sections defined in META
      const filtered = data.filter(s => META[s.section_key])
      setSections(filtered)

      // Find missing keys and insert them
      const existingKeys = data.map(s => s.section_key)
      const missingKeys  = Object.keys(META).filter(k => !existingKeys.includes(k))

      if (missingKeys.length > 0) {
        setInserting(true)
        const newRows = missingKeys.map(k => ({ section_key: k, is_visible: true }))
        const { data: inserted } = await supabase
          .from('section_visibility')
          .insert(newRows)
          .select()
        if (inserted) {
          setSections(prev => [...prev, ...inserted.filter(s => META[s.section_key])])
        }
        setInserting(false)
      }
    }
    setLoading(false)
  }

  useEffect(() => { fetchSections() }, [])

  const toggle = async s => {
    setSaving(prev => ({ ...prev, [s.id]: true }))
    const newVal = !s.is_visible

    const { error } = await supabase
      .from('section_visibility')
      .update({ is_visible: newVal })
      .eq('id', s.id)

    if (!error) {
      // Update local state
      setSections(prev => prev.map(r => r.id === s.id ? { ...r, is_visible: newVal } : r))

      // Update localStorage
      const cached = JSON.parse(localStorage.getItem('section_visibility') || '{}')
      cached[s.section_key] = newVal
      localStorage.setItem('section_visibility', JSON.stringify(cached))

      // Fire event so homepage updates instantly
      window.dispatchEvent(new CustomEvent('section_visibility_changed', {
        detail: { section_key: s.section_key, is_visible: newVal }
      }))
    }

    setSaving(prev => ({ ...prev, [s.id]: false }))
  }

  if (loading || inserting) return (
    <div className="text-center py-12 text-gray-400">
      <div className="text-3xl mb-2">⏳</div>
      {inserting ? 'Setting up sections...' : 'Loading...'}
    </div>
  )

  // Sort sections in the order they appear on homepage
  const ORDER = Object.keys(META)
  const sorted = [...sections].sort((a, b) => ORDER.indexOf(a.section_key) - ORDER.indexOf(b.section_key))

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy mb-1">Section Visibility</h1>
        <p className="text-gray-500 text-sm">Toggle homepage sections on or off. Changes reflect instantly on the website.</p>
      </div>

      <div className="card overflow-hidden">
        {sorted.map((s, index) => {
          const m = META[s.section_key]
          return (
            <div key={s.id}
              className={`flex items-center justify-between px-6 py-5 hover:bg-gray-50 transition-colors ${
                index !== sorted.length - 1 ? 'border-b border-gray-100' : ''
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-xl flex-shrink-0">
                  {m.icon}
                </div>
                <div>
                  <div className="font-semibold text-navy text-sm">{m.label}</div>
                  <div className="text-gray-400 text-xs mt-0.5">{m.desc}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold ${s.is_visible ? 'text-green-600' : 'text-red-400'}`}>
                  {s.is_visible ? 'Visible' : 'Hidden'}
                </span>
                <button
                  onClick={() => toggle(s)}
                  disabled={!!saving[s.id]}
                  role="switch"
                  aria-checked={s.is_visible}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                    s.is_visible ? 'bg-primary-600' : 'bg-gray-300'
                  } ${saving[s.id] ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <span className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                    s.is_visible ? 'translate-x-5' : 'translate-x-0'
                  }`}/>
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 p-4 bg-primary-50 border border-primary-100 rounded-xl text-sm text-primary-700">
        💡 <strong>Note:</strong> Changes are saved instantly to the database and reflected on the website without page reload.
      </div>
    </div>
  )
}