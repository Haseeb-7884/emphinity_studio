import { Link } from 'react-router-dom'

export default function LiveExperience() {
  return (
    <section className="py-20 bg-white" id="community">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Real Events, Real Community</p>
        <h2 className="section-title">Get Live Learning Experiences</h2>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto">
          Beyond online courses — we host physical meetups and build communities so you never feel alone on your journey.
        </p>
        <div className="grid md:grid-cols-2 gap-6">

          {/* Meet & Greet */}
          <div className="card overflow-hidden group">
            <div className="relative h-52 overflow-hidden">
              <img src="https://picsum.photos/seed/meetgreet99/700/350" alt="Meet & Greet"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
              <div className="absolute inset-0 bg-gradient-to-t from-primary-800/70 to-transparent"/>
              <span className="absolute bottom-4 left-4 badge bg-primary-600 text-white">In-Person Event</span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-navy mb-2">Empowerers eBay UK Meet &amp; Greet</h3>
              <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-4">
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>Upcoming 2024
                </span>
                <span className="flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>Lahore, Pakistan
                </span>
              </div>
              <p className="text-gray-600 text-sm mb-5 leading-relaxed">
                Meet top eBay UK sellers face-to-face! Network, share strategies, and get direct mentorship from Pakistan's top eBay experts.
              </p>
              <Link to="/contact" className="btn-primary">Register Interest</Link>
            </div>
          </div>

          {/* UK Community */}
          <div className="card overflow-hidden group">
            <div className="relative h-52 overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800">
              <img src="https://picsum.photos/seed/ukcommunity88/700/350" alt="UK Community"
                className="w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-500"/>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                <div className="text-5xl mb-2">🇬🇧</div>
                <div className="font-bold text-lg">eBay UK Community</div>
              </div>
              <span className="absolute bottom-4 left-4 badge bg-white text-primary-700">Online Community</span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-navy mb-2">Join the eBay UK Community</h3>
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">
                Connect with 4,500+ Pakistani eBay sellers. Share listings, get feedback, learn from top earners, and stay updated with the latest eBay UK trends.
              </p>
              <div className="flex flex-wrap gap-2 mb-5">
                {['WhatsApp Group','Facebook Group','Weekly Q&A','Seller Meetups'].map(t => (
                  <span key={t} className="badge bg-primary-50 text-primary-700 border border-primary-100">{t}</span>
                ))}
              </div>
              <Link to="/contact" className="btn-primary">Join Community</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
