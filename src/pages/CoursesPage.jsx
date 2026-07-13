import { useState, useEffect } from 'react'
import { useSiteData } from '../contexts/SiteDataContext.jsx'
import CourseCard from '../components/CourseCard.jsx'
import CtaBanner  from '../components/CtaBanner.jsx'

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced']
const DEFAULT_CATS = ['eBay', 'Etsy', 'Amazon', 'Dropshipping']

export default function CoursesPage() {
  const { courses, categories: dbCategories } = useSiteData()
  const [cat,    setCat]    = useState('All')
  const [level,  setLevel]  = useState('All')
  const [search, setSearch] = useState('')

  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('course_categories')
      return saved ? JSON.parse(saved) : DEFAULT_CATS
    } catch { return DEFAULT_CATS }
  })

  useEffect(() => {
    if (dbCategories && dbCategories.length > 0) {
      const dbCats = dbCategories
        .filter(c => c.type === 'courses' || c.type === 'both')
        .map(c => c.name)
      setCategories([...new Set([...DEFAULT_CATS, ...dbCats])])
    } else if (courses.length > 0) {
      const fromCourses = [...new Set(courses.map(c => c.category).filter(Boolean))]
      setCategories([...new Set([...DEFAULT_CATS, ...fromCourses])])
    }
  }, [courses, dbCategories])

  useEffect(() => {
    const handler = e => { if (e.detail) setCategories(e.detail) }
    window.addEventListener('categories_changed', handler)
    return () => window.removeEventListener('categories_changed', handler)
  }, [])

  const allCats = ['All', ...categories]

  const filtered = courses.filter(c =>
    (cat   === 'All' || c.category === cat) &&
    (level === 'All' || c.level    === level) &&
    (!search || c.title.toLowerCase().includes(search.toLowerCase()) ||
     (c.description || '').toLowerCase().includes(search.toLowerCase()))
  )

  const clearFilters = () => { setCat('All'); setLevel('All'); setSearch('') }
  const hasFilters = cat !== 'All' || level !== 'All' || search !== ''

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── HERO BANNER ── */}
      <div className="relative bg-navy overflow-hidden pt-[88px] md:pt-[108px]">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full"
            style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #1565C0 0%, transparent 50%), radial-gradient(circle at 80% 20%, #1E88E5 0%, transparent 40%)' }}/>
        </div>
        <div className="absolute top-8 right-8 w-64 h-64 bg-primary-500/10 rounded-full blur-3xl pointer-events-none"/>
        <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-primary-400/10 rounded-full blur-2xl pointer-events-none"/>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-10 items-center">

            {/* Left text */}
            <div>
              <div className="inline-flex items-center gap-2 bg-primary-600/20 border border-primary-400/30 rounded-full px-4 py-1.5 text-xs font-semibold text-primary-300 mb-5 uppercase tracking-wider">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"/>
                Expert-Led Training
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight tracking-tight">
                All Courses
              </h1>
              <p className="text-slate-400 text-lg mb-8 max-w-lg leading-relaxed">
                Start your eCommerce journey with Pakistan's most comprehensive training programs. Live Zoom classes, recorded replays, lifetime support.
              </p>

              {/* Quick stats */}
              <div className="flex flex-wrap gap-6">
                {[
                  { icon:'📚', val: `${courses.length || 3}`, lbl:'Courses Available' },
                  { icon:'🎓', val:'Live',                    lbl:'Zoom Sessions' },
                  { icon:'🔴', val:'Recorded',                lbl:'Replays Included' },
                ].map(s => (
                  <div key={s.lbl} className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-primary-600/20 border border-primary-500/30 rounded-xl flex items-center justify-center text-base flex-shrink-0">
                      {s.icon}
                    </div>
                    <div>
                      <div className="text-white font-bold text-sm leading-none">{s.val}</div>
                      <div className="text-slate-400 text-xs mt-0.5">{s.lbl}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: category pills preview */}
            <div className="hidden lg:flex flex-wrap gap-2.5 justify-center">
              {[...allCats.filter(c => c !== 'All'), ...LEVELS.filter(l => l !== 'All')].map((tag, i) => (
                <div key={tag}
                  className="px-4 py-2 rounded-full text-sm font-semibold border text-slate-300 border-white/10 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                  style={{ animationDelay: `${i * 50}ms` }}
                  onClick={() => {
                    if (LEVELS.includes(tag)) setLevel(tag)
                    else setCat(tag)
                    document.getElementById('courses-grid')?.scrollIntoView({ behavior:'smooth' })
                  }}>
                  {tag}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wave bottom */}
        <div className="relative h-8 overflow-hidden">
          <svg viewBox="0 0 1440 32" className="absolute bottom-0 w-full" fill="#f9fafb" xmlns="http://www.w3.org/2000/svg">
            <path d="M0,32 C360,0 1080,0 1440,32 L1440,32 L0,32 Z"/>
          </svg>
        </div>
      </div>

      {/* ── FILTER BAR ── */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-[88px] md:top-[108px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">

          {/* Search + clear */}
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1 max-w-sm">
              <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input
                type="text"
                placeholder="Search courses..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300 bg-gray-50"
              />
              {search && (
                <button onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              )}
            </div>
            {hasFilters && (
              <button onClick={clearFilters}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-500 hover:bg-red-50 border border-red-100 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                </svg>
                Clear
              </button>
            )}
            <div className="ml-auto text-xs text-gray-400 hidden sm:block">
              {filtered.length} course{filtered.length !== 1 ? 's' : ''} found
            </div>
          </div>

          {/* Two rows: Category | Level */}
          <div className="flex flex-col sm:flex-row gap-3">

            {/* Category filters */}
            <div className="flex-1">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Category</p>
              <div className="flex flex-wrap gap-1.5">
                {allCats.map(c => (
                  <button key={c} onClick={() => setCat(c)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                      cat === c
                        ? 'bg-primary-600 text-white shadow-sm shadow-primary-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-700'
                    }`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Divider */}
            <div className="hidden sm:block w-px bg-gray-100 self-stretch"/>

            {/* Level filters */}
            <div className="sm:w-64">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Level</p>
              <div className="flex flex-wrap gap-1.5">
                {LEVELS.map(l => (
                  <button key={l} onClick={() => setLevel(l)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 ${
                      level === l
                        ? 'bg-navy text-white shadow-sm'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── COURSES GRID ── */}
      <div id="courses-grid" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {filtered.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-sm text-gray-500">
                Showing <span className="font-semibold text-navy">{filtered.length}</span> course{filtered.length !== 1 ? 's' : ''}
                {cat   !== 'All' && <span> in <span className="font-semibold text-primary-600">"{cat}"</span></span>}
                {level !== 'All' && <span> · <span className="font-semibold text-navy">{level}</span></span>}
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(c => <CourseCard key={c.id} course={c}/>)}
            </div>
          </>
        ) : courses.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-primary-50 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-5">📚</div>
            <h3 className="text-xl font-bold text-navy mb-2">No courses available yet</h3>
            <p className="text-gray-400 text-sm">Check back soon — new courses are being added!</p>
          </div>
        ) : (
          <div className="text-center py-24">
            <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center text-4xl mx-auto mb-5">🔍</div>
            <h3 className="text-xl font-bold text-navy mb-2">No courses match your filters</h3>
            <p className="text-gray-400 text-sm mb-6">Try adjusting your search, category, or level.</p>
            <button onClick={clearFilters} className="btn-primary text-sm px-6 py-2.5">
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      <CtaBanner/>
    </div>
  )
}