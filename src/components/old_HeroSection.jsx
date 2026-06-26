import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

export default function HeroSection() {
  const { settings } = useSiteData()
  const headline   = settings.hero_headline    || 'Learn To Sell on eBay and Etsy Globally'
  const sub        = settings.hero_subheadline || "Pakistan's #1 eCommerce Training Platform"
  const cta1       = settings.hero_cta_primary  || 'Start Learning'
  const cta2       = settings.hero_cta_secondary || 'View Courses'

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden">
      {/* BG */}
      <div className="absolute inset-0">
        <img src="https://picsum.photos/seed/classroomec/1600/900" alt="" className="w-full h-full object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-br from-navy/92 via-primary-700/88 to-primary-600/80"/>
      </div>
      <div className="absolute top-16 right-0 w-96 h-96 bg-primary-400/10 rounded-full blur-3xl"/>
      <div className="absolute bottom-20 -left-20 w-64 h-64 bg-primary-300/10 rounded-full blur-2xl"/>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 text-white">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 text-sm font-medium text-blue-100 mb-7">
            <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse"/>
            Live Zoom-based training — Enroll now
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-5">{headline}</h1>
          <p className="text-xl sm:text-2xl text-blue-100 font-semibold mb-3">{sub}</p>
          <p className="text-blue-200 text-lg mb-9 max-w-xl leading-relaxed">
            Join 4,500+ Pakistani entrepreneurs earning in dollars from home. Expert-led, practical, results-driven eCommerce education.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/courses" className="btn-primary text-base px-9 py-4 shadow-xl">{cta1}</Link>
            <Link to="/courses"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full border-2 border-white/50 text-white font-semibold hover:bg-white/10 transition-all duration-200 text-base">
              {cta2}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="relative bg-white/10 backdrop-blur-md border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-white text-center">
            {[['4500+','Students Trained'],['8+','Years Experience'],['890+','Success Stories'],['200+','Cities Covered']].map(([val,lbl]) => (
              <div key={lbl}>
                <div className="text-3xl font-bold">{val}</div>
                <div className="text-blue-200 text-sm mt-1">{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
