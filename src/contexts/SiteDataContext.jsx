import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { updateBrowserTab } from '../lib/browserTab.js'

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

  const loadFaqs = async () => {
    const { data } = await supabase.from('faqs').select('*').order('order_index')
    if (data) setFaqs(data)
  }

  const loadTestimonials = async () => {
    const { data } = await supabase.from('testimonials').select('*').eq('visible', true).order('created_at')
    if (data) setTestimonials(data)
  }

  const loadArticles = async () => {
    const { data } = await supabase.from('articles').select('*').eq('visible', true).order('date', { ascending: false })
    if (data) setArticles(data)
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

    await Promise.all([
      loadSettings(),
      loadSectionVisibility(),
      loadCourses(),
      loadFaqs(),
      loadTestimonials(),
      loadArticles(),
      loadCategories(),
    ])

    setLoading(false)
  }

  useEffect(() => { updateBrowserTab(settings) }, [settings])

  useEffect(() => {
    loadAll()

    // Real-time: courses
    const coursesChannel = supabase.channel('rt_courses')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courses' }, loadCourses)
      .subscribe()

    // Real-time: faqs ← THIS WAS MISSING
    const faqsChannel = supabase.channel('rt_faqs')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'faqs' }, loadFaqs)
      .subscribe()

    // Real-time: testimonials
    const testimonialsChannel = supabase.channel('rt_testimonials')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'testimonials' }, loadTestimonials)
      .subscribe()

    // Real-time: articles
    const articlesChannel = supabase.channel('rt_articles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'articles' }, loadArticles)
      .subscribe()

    // Real-time: categories
    const catsChannel = supabase.channel('rt_categories')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, loadCategories)
      .subscribe()

    // Real-time: section_visibility
    const visChannel = supabase.channel('rt_section_vis')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'section_visibility' }, loadSectionVisibility)
      .subscribe()

    // Real-time: site_settings
    const settingsChannel = supabase.channel('rt_settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_settings' }, loadSettings)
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
    // Saved in the admin settings (same tab)
    window.addEventListener('settings_changed', loadSettings)

    return () => {
      supabase.removeChannel(coursesChannel)
      supabase.removeChannel(faqsChannel)
      supabase.removeChannel(testimonialsChannel)
      supabase.removeChannel(articlesChannel)
      supabase.removeChannel(catsChannel)
      supabase.removeChannel(visChannel)
      supabase.removeChannel(settingsChannel)
      window.removeEventListener('section_visibility_changed', handleVisChange)
      window.removeEventListener('settings_changed', loadSettings)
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
      categories,
      loading,
      reload: loadAll,
    }}>
      {children}
    </Ctx.Provider>
  )
}

export const useSiteData = () => useContext(Ctx)