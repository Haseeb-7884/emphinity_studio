import { useState } from 'react'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

function Stars({ n = 5 }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-4 h-4 ${i <= n ? 'text-primary-500' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  )
}

export default function TestimonialsSection() {
  const { testimonials, sectionVisibility } = useSiteData()
  const [page, setPage] = useState(0)
  if (sectionVisibility.student_achievements === false) return null
  if (testimonials.length === 0) return null

  const PER_PAGE = 3
  const pages = Math.ceil(testimonials.length / PER_PAGE)
  const visible = testimonials.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Student Success</p>
        <h2 className="section-title">Infinity Studio Achievers</h2>
        <div className="flex justify-center mb-4"><Stars n={5}/></div>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto">
          Real results from real students — Pakistan's most trusted eCommerce education platform.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {visible.map(t => (
            <div key={t.id} className="card p-6 flex flex-col">
              <Stars n={t.stars}/>
              <blockquote className="mt-4 text-gray-600 text-sm leading-relaxed flex-1 italic">"{t.quote}"</blockquote>
              <div className="flex items-center gap-3 mt-5 pt-5 border-t border-primary-50">
                <img src={t.photo_url || `https://picsum.photos/seed/${t.id}/80/80`}
                  alt={t.name} className="w-11 h-11 rounded-full object-cover ring-2 ring-primary-100"/>
                <div>
                  <div className="font-semibold text-navy text-sm">{t.name}</div>
                  <div className="text-xs text-gray-400">{t.city}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {pages > 1 && (
          <div className="flex justify-center gap-2">
            {Array.from({ length: pages }).map((_, i) => (
              <button key={i} onClick={() => setPage(i)}
                className={`h-2.5 rounded-full transition-all duration-200 ${i === page ? 'bg-primary-600 w-6' : 'bg-primary-200 w-2.5 hover:bg-primary-400'}`}/>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
