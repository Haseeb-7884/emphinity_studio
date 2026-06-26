import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const META = {
  physical_incubator: { label:'Physical Incubator Network', desc:'Physical training center network' },
  in_the_media:       { label:'In The Media',               desc:'Press coverage and media mentions' },
  upcoming_events:    { label:'Upcoming Events',            desc:'Webinars, workshops, meetups' },
  news_section:       { label:'News Section',               desc:'Latest news and updates' },
  as_seen_on:         { label:'As Seen On',                 desc:'Media outlet logos strip' },
  student_achievements: { label:'Student Achievements / Testimonials', desc:'Student success testimonials' },
}

export default function AdminSections() {
  const [sections, setSections] = useState([])
  const [saving,   setSaving]   = useState({})
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    supabase.from('section_visibility').select('*').then(({ data }) => {
      if (data) setSections(data)
      setLoading(false)
    })
  }, [])

  const toggle = async s => {
    setSaving(prev => ({ ...prev, [s.id]: true }))
    const newVal = !s.is_visible
    await supabase.from('section_visibility').update({ is_visible: newVal }).eq('id', s.id)
    setSections(prev => prev.map(r => r.id === s.id ? { ...r, is_visible: newVal } : r))
    setSaving(prev => ({ ...prev, [s.id]: false }))
  }

  if (loading) return <div className="text-center py-12 text-gray-400">Loading…</div>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy mb-1">Section Visibility</h1>
        <p className="text-gray-500 text-sm">Toggle homepage sections. Changes apply instantly via real-time subscriptions.</p>
      </div>
      <div className="card overflow-hidden">
        {sections.map(s => {
          const m = META[s.section_key] || { label: s.section_key, desc: '' }
          return (
            <div key={s.id} className="flex items-center justify-between px-6 py-5 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
              <div>
                <div className="font-semibold text-navy">{m.label}</div>
                <div className="text-gray-400 text-xs mt-0.5">{m.desc}</div>
              </div>
              <button onClick={() => toggle(s)} disabled={!!saving[s.id]}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ${s.is_visible ? 'bg-primary-600' : 'bg-gray-300'}`}
                role="switch" aria-checked={s.is_visible}>
                <span className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${s.is_visible ? 'translate-x-5' : 'translate-x-0'}`}/>
              </button>
            </div>
          )
        })}
      </div>
      <div className="mt-4 p-4 bg-primary-50 border border-primary-100 rounded-xl text-sm text-primary-700">
        <strong>Note:</strong> Changes are applied instantly via Supabase real-time subscriptions.
      </div>
    </div>
  )
}
