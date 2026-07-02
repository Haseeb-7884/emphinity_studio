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

  const loadSectionVisibility = async () => {
    const { data } = await supabase.from('section_visibility').select('*')
    if (data) {
      const m = {}
      data.forEach(r => { m[r.section_key] = r.is_visible })
      setSectionVisibility(m)
      localStorage.setItem('section_visibility', JSON.stringify(m))
    }
  }

  const loadSettings = async () => {
    const { data } = await supabase.from('site_settings').select('*')
    if (data) {
      const sm = {}
      data.forEach(r => { sm[r.key] = r.value })
      setSettings(sm)
      localStorage.setItem('site_settings', JSON.stringify(sm))
    }
  }

  async function loadAll() {
    // Load from localStorage first for instant render
    try {
      const cv = localStorage.getItem('section_visibility')
      const cs = localStorage.getItem('site_settings')
      if (cv) setSectionVisibility(JSON.parse(cv))
      if (cs) setSettings(JSON.parse(cs))
    } catch(e) {}

    const [cRes, tRes, aRes, fRes] = await Promise.all([
      supabase.from('courses').select('*').eq('visible', true).order('created_at'),
      supabase.from('testimonials').select('*').eq('visible', true).order('created_at'),
      supabase.from('articles').select('*').eq('visible', true).order('date', { ascending: false }),
      supabase.from('faqs').select('*').order('order_index'),
    ])

    await loadSettings()
    await loadSectionVisibility()

    if (cRes.data) setCourses(cRes.data)
    if (tRes.data) setTestimonials(tRes.data)
    if (aRes.data) setArticles(aRes.data)
    if (fRes.data) setFaqs(fRes.data)
    setLoading(false)
  }

  useEffect(() => {
    loadAll()

    // Real-time for section_visibility
    const visChannel = supabase
      .channel('realtime_section_vis')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'section_visibility' },
        async () => { await loadSectionVisibility() }
      )
      .subscribe()

    // Real-time for site_settings
    const settingsChannel = supabase
      .channel('realtime_settings')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings' },
        async () => { await loadSettings() }
      )
      .subscribe()

    // Listen for instant toggle events from admin panel
    const handleVisChange = e => {
      const { section_key, is_visible } = e.detail
      setSectionVisibility(prev => {
        const updated = { ...prev, [section_key]: is_visible }
        localStorage.setItem('section_visibility', JSON.stringify(updated))
        return updated
      })
    }
    window.addEventListener('section_visibility_changed', handleVisChange)

    return () => {
      supabase.removeChannel(visChannel)
      supabase.removeChannel(settingsChannel)
      window.removeEventListener('section_visibility_changed', handleVisChange)
    }
  }, [])

  return (
    <Ctx.Provider value={{
      settings,
      sectionVisibility,
      courses,
      testimonials,
      articles,
      faqs,
      loading,
      reload: loadAll,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useSiteData = () => useContext(Ctx)