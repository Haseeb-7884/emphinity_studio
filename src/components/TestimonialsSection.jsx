import { useState } from 'react'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

const DEMO_TESTIMONIALS = [
  { id: 't1', name: 'Usman Ali',      city: 'Lahore',    stars: 5, quote: 'I started earning $2,000/month within 3 months of completing the eBay Business Course. The training is practical and the support is incredible.', photo_url: 'https://picsum.photos/seed/t1/80/80' },
  { id: 't2', name: 'Sara Ahmed',     city: 'Karachi',   stars: 5, quote: 'Infinity Studio changed my life. I was a housewife with no tech background and now I run a successful Etsy shop earning in dollars every month.', photo_url: 'https://picsum.photos/seed/t2/80/80' },
  { id: 't3', name: 'Bilal Mahmood',  city: 'Islamabad', stars: 5, quote: 'The eBay Australia Boot Camp was worth every rupee. My store hit $5,000 in its first month. The instructors are experienced, supportive, and genuinely care.', photo_url: 'https://picsum.photos/seed/t3/80/80' },
  { id: 't4', name: 'Ayesha Tariq',   city: 'Faisalabad',stars: 5, quote: 'What I love most is the ongoing community support. Even after completing the course, I still get help when I need it. Highly recommended for any beginner.', photo_url: 'https://picsum.photos/seed/t4/80/80' },
  { id: 't5', name: 'Zain Qureshi',   city: 'Multan',    stars: 5, quote: 'I was skeptical at first but the results speak for themselves. Six months in and I have a full-time eBay business running from my bedroom in Multan.', photo_url: 'https://picsum.photos/seed/t5/80/80' },
  { id: 't6', name: 'Hina Naz',       city: 'Peshawar',  stars: 5, quote: 'The Etsy course was detailed, well-structured, and easy to follow even for someone with no prior eCommerce experience. Now I earn consistently every month.', photo_url: 'https://picsum.photos/seed/t6/80/80' },
]

function Stars({ n = 5 }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <svg key={i} className={`w-4 h-4 ${i <= n ? 'text-amber-400' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

export default function TestimonialsSection() {
  const { testimonials, sectionVisibility } = useSiteData()
  const [page, setPage] = useState(0)

  if (sectionVisibility.student_achievements === false) return null

  const all = testimonials.length > 0 ? testimonials : DEMO_TESTIMONIALS
  const PER_PAGE = 3
  const pages = Math.ceil(all.length / PER_PAGE)
  const visible = all.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE)

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Student Success</p>
        <h2 className="section-title">Infinity Studio Achievers</h2>

        {/* Overall stars */}
        <div className="flex flex-col items-center gap-1 mb-3">
          <Stars n={5} />
          <p className="text-xs text-gray-400">Rated 5/5 by 890+ students</p>
        </div>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto text-sm leading-relaxed">
          Real results from real students — Pakistan's most trusted eCommerce education platform.
        </p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
          {visible.map(t => (
            <div key={t.id} className="bg-white rounded-2xl border border-primary-100 shadow-sm p-6 flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
              <Stars n={t.stars} />
              <blockquote className="mt-4 text-gray-600 text-sm leading-relaxed flex-1 italic">
                "{t.quote}"
              </blockquote>
              <div className="flex items-center gap-3 mt-5 pt-4 border-t border-primary-50">
                <img
                  src={t.photo_url || `https://picsum.photos/seed/${t.id}/80/80`}
                  alt={t.name}
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-primary-100"
                />
                <div>
                  <div className="font-bold text-navy text-sm">{t.name}</div>
                  <div className="text-xs text-gray-400 flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    {t.city}, Pakistan
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {pages > 1 && (
          <div className="flex justify-center gap-2">
            {Array.from({ length: pages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i)}
                className={`h-2 rounded-full transition-all duration-200 ${i === page ? 'bg-primary-600 w-8' : 'bg-primary-200 w-2 hover:bg-primary-400'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}