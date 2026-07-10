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
  const [categories,        setCategories]        = useState([])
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

  const loadCourses = async () => {
    const { data } = await supabase.from('courses').select('*').eq('visible', true).order('created_at')
    if (data) setCourses(data)
  }

  const loadCategories = async () => {
    const { data } = await supabase.from('categories').select('*').order('created_at')
    if (data) {
      setCategories(data)
      localStorage.setItem('course_categories', JSON.stringify(data.filter(c => c.type === 'courses' || c.type === 'both').map(c => c.name)))
      localStorage.setItem('article_categories', JSON.stringify(data.filter(c => c.type === 'articles' || c.type === 'both').map(c => c.name)))
    }
  }

  async function loadAll() {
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

    await Promise.all([loadSettings(), loadSectionVisibility(), loadCourses(), loadCategories()])

    if (tRes.data) setTestimonials(tRes.data)
    if (aRes.data) setArticles(aRes.data)
    if (fRes.data) setFaqs(fRes.data)
    setLoading(false)
  }

  useEffect(() => {
    loadAll()

    const coursesChannel = supabase.channel('rt_courses')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courses' }, loadCourses)
      .subscribe()

    const catsChannel = supabase.channel('rt_categories')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, loadCategories)
      .subscribe()

    const visChannel = supabase.channel('rt_section_vis')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'section_visibility' }, loadSectionVisibility)
      .subscribe()

    const settingsChannel = supabase.channel('rt_settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, loadSettings)
      .subscribe()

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
      supabase.removeChannel(catsChannel)
      supabase.removeChannel(visChannel)
      supabase.removeChannel(settingsChannel)
      window.removeEventListener('section_visibility_changed', handleVisChange)
    }
  }, [])

  return (
    <Ctx.Provider value={{ settings, sectionVisibility, courses, testimonials, articles, faqs, categories, loading, reload: loadAll }}>
      {children}
    </Ctx.Provider>
  )
}

export const useSiteData = () => useContext(Ctx)