import { Link } from 'react-router-dom'

export default function LiveExperience() {
  return (
    <section className="py-20 bg-white" id="community">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Real Events, Real Community</p>
        <h2 className="section-title">Get Live Learning Experiences</h2>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto text-sm leading-relaxed">
          Beyond online courses — we host physical meetups and build communities so you never feel alone on your journey.
        </p>

        <div className="grid md:grid-cols-2 gap-6">

          {/* Meet & Greet Card */}
          <div className="rounded-2xl border border-primary-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 group">
            <div className="relative h-56 overflow-hidden">
              <img
                src="https://picsum.photos/seed/meetgreet99/700/350"
                alt="Meet & Greet"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary-900/75 via-primary-800/20 to-transparent" />
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center gap-1.5 bg-primary-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                  <span className="w-1.5 h-1.5 bg-primary-200 rounded-full animate-pulse" />
                  In-Person Event
                </span>
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-white font-bold text-lg leading-snug">Empowerers eBay UK Meet &amp; Greet</h3>
              </div>
            </div>
            <div className="p-6 bg-white">
              <div className="flex flex-wrap gap-4 text-xs text-gray-400 mb-4">
                <span className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Upcoming 2024
                </span>
                <span className="flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Lahore, Pakistan
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-5 leading-relaxed">
                Meet top eBay UK sellers face-to-face! Network, share strategies, and get direct mentorship from Pakistan's top eBay experts.
              </p>
              <Link to="/contact" className="btn-primary text-sm px-6 py-2.5">Register Interest</Link>
            </div>
          </div>

          {/* UK Community Card */}
          <div className="rounded-2xl border border-primary-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 group">
            <div className="relative h-56 overflow-hidden bg-gradient-to-br from-primary-700 to-primary-900">
              <img
                src="https://picsum.photos/seed/ukcommunity88/700/350"
                alt="UK Community"
                className="w-full h-full object-cover opacity-20 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 flex flex-col items-start justify-end p-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-4xl">🇬🇧</span>
                  <div>
                    <div className="text-white font-bold text-lg">eBay UK Community</div>
                    <div className="text-primary-200 text-xs">4,500+ Active Members</div>
                  </div>
                </div>
              </div>
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/25">
                  Online Community
                </span>
              </div>
            </div>
            <div className="p-6 bg-white">
              <h3 className="text-xl font-bold text-navy mb-3">Join the eBay UK Community</h3>
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                Connect with 4,500+ Pakistani eBay sellers. Share listings, get feedback, and stay updated with the latest eBay UK trends.
              </p>
              <div className="flex flex-wrap gap-2 mb-5">
                {['WhatsApp Group', 'Facebook Group', 'Weekly Q&A', 'Seller Meetups'].map(t => (
                  <span key={t} className="text-xs font-medium bg-primary-50 text-primary-700 border border-primary-100 px-2.5 py-1 rounded-full">
                    {t}
                  </span>
                ))}
              </div>
              <Link to="/contact" className="btn-primary text-sm px-6 py-2.5">Join Community</Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}