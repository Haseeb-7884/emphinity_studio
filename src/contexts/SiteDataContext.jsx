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

  // Load ALL courses (visible + hidden) so CoursesPage always reflects latest
  const loadCourses = async () => {
    const { data } = await supabase
      .from('courses')
      .select('*')
      .eq('visible', true)
      .order('created_at')
    if (data) setCourses(data)
  }

  async function loadAll() {
    // Instant render from localStorage cache
    try {
      const cv = localStorage.getItem('section_visibility')
      const cs = localStorage.getItem('site_settings')
      if (cv) setSectionVisibility(JSON.parse(cv))
      if (cs) setSettings(JSON.parse(cs))
    } catch(e) {}

    const [tRes, aRes, fRes] = await Promise.all([
      supabase.from('testimonials').select('*').eq('visible', true).order('created_at'),
      supabase.from('articles').select('*').eq('visible', true).order('date', { ascending: false }),
      supabase.from('faqs').select('*').order('order_index'),
    ])

    await loadSettings()
    await loadSectionVisibility()
    await loadCourses()

    if (tRes.data) setTestimonials(tRes.data)
    if (aRes.data) setArticles(aRes.data)
    if (fRes.data) setFaqs(fRes.data)
    setLoading(false)
  }

  useEffect(() => {
    loadAll()

    // Real-time: courses table — reload whenever any course changes
    const coursesChannel = supabase
      .channel('realtime_courses')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'courses' },
        async () => { await loadCourses() }
      )
      .subscribe()

    // Real-time: section_visibility
    const visChannel = supabase
      .channel('realtime_section_vis')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'section_visibility' },
        async () => { await loadSectionVisibility() }
      )
      .subscribe()

    // Real-time: site_settings
    const settingsChannel = supabase
      .channel('realtime_settings')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings' },
        async () => { await loadSettings() }
      )
      .subscribe()

    // Instant visibility toggle from admin (same tab)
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
      supabase.removeChannel(coursesChannel)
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