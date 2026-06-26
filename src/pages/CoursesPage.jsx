import { useState } from 'react'
import { useSiteData } from '../contexts/SiteDataContext.jsx'
import CourseCard from '../components/CourseCard.jsx'
import CtaBanner  from '../components/CtaBanner.jsx'

const CATS   = ['All','eBay','Etsy','Amazon','Dropshipping']
const LEVELS = ['All','Beginner','Intermediate','Advanced']

export default function CoursesPage() {
  const { courses } = useSiteData()
  const [cat,    setCat]    = useState('All')
  const [level,  setLevel]  = useState('All')
  const [search, setSearch] = useState('')

  const filtered = courses.filter(c =>
    (cat   === 'All' || c.category === cat) &&
    (level === 'All' || c.level    === level) &&
    (!search || c.title.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="pt-20">
      <div className="bg-gradient-dark text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-primary-400 font-semibold text-sm uppercase tracking-widest mb-3">Expert-Led Training</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">All Courses</h1>
          <p className="text-blue-200 text-lg max-w-xl mx-auto">Start your eCommerce journey with Pakistan's most comprehensive training programs.</p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white py-6 shadow-sm sticky top-[72px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row gap-4 items-start lg:items-center">
          <div className="relative flex-1 max-w-xs">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input type="text" placeholder="Search courses..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-primary-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"/>
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATS.map(c => (
              <button key={c} onClick={() => setCat(c)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${cat === c ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700 hover:bg-primary-100'}`}>
                {c}
              </button>
            ))}
          </div>
          <div className="flex gap-2 flex-wrap">
            {LEVELS.map(l => (
              <button key={l} onClick={() => setLevel(l)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${level === l ? 'bg-navy text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filtered.length > 0 ? (
          <>
            <p className="text-sm text-gray-400 mb-6">{filtered.length} course{filtered.length !== 1 ? 's' : ''} found</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(c => <CourseCard key={c.id} course={c}/>)}
            </div>
          </>
        ) : (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg font-medium mb-2">No courses found</p>
            <p className="text-sm">Try adjusting your filters.</p>
          </div>
        )}
      </div>
      <CtaBanner/>
    </div>
  )
}
