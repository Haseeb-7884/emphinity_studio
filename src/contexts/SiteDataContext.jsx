import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const Ctx = createContext(null)

export function SiteDataProvider({ children }) {
  const [settings,          setSettings]          = useState({})
  const [sectionVisibility, setSectionVisibility] = useState({})
  const [courses,           setCourses]           = useState([])
  const [testimonials,      setTestimonials]      = useState([])
  const [articles,          setArticles]          = useState([])
  const [faqs,              setFaqs]              = useState([])
  const [loading,           setLoading]           = useState(true)

  async function loadAll() {
    const [sRes, vRes, cRes, tRes, aRes, fRes] = await Promise.all([
      supabase.from('site_settings').select('*'),
      supabase.from('section_visibility').select('*'),
      supabase.from('courses').select('*').eq('visible', true).order('created_at'),
      supabase.from('testimonials').select('*').eq('visible', true).order('created_at'),
      supabase.from('articles').select('*').eq('visible', true).order('date', { ascending: false }),
      supabase.from('faqs').select('*').order('order_index'),
    ])

    const sm = {}; (sRes.data || []).forEach(r => { sm[r.key] = r.value }); setSettings(sm)
    const vm = {}; (vRes.data || []).forEach(r => { vm[r.section_key] = r.is_visible }); setSectionVisibility(vm)
    if (cRes.data) setCourses(cRes.data)
    if (tRes.data) setTestimonials(tRes.data)
    if (aRes.data) setArticles(aRes.data)
    if (fRes.data) setFaqs(fRes.data)
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
    const ch = supabase
      .channel('section_vis')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'section_visibility' }, () => {
        (async () => {
          const { data } = await supabase.from('section_visibility').select('*')
          if (data) { const m = {}; data.forEach(r => { m[r.section_key] = r.is_visible }); setSectionVisibility(m) }
        })()
      })
      .subscribe()
    return () => supabase.removeChannel(ch)
  }, [])

  return (
    <Ctx.Provider value={{ settings, sectionVisibility, courses, testimonials, articles, faqs, loading, reload: loadAll }}>
      {children}
    </Ctx.Provider>
  )
}

export const useSiteData = () => useContext(Ctx)
