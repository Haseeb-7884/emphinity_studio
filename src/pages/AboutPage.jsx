import { Link } from 'react-router-dom'

const TEAM = [
  { name:'Muhammad Arslan',  role:'Founder & Lead Trainer – eBay Expert', photo:'https://picsum.photos/seed/arslan/300/300', bio:'8+ years of eBay selling experience across UK, US, and Australia.' },
  { name:'Zainab Malik',     role:'Etsy Training Lead',                    photo:'https://picsum.photos/seed/zainab/300/300', bio:'Successful Etsy seller with $50K+ annual sales, helping Pakistanis build shops.' },
  { name:'Hamza Siddiqui',   role:'Amazon FBA Coach',                      photo:'https://picsum.photos/seed/hamzas/300/300', bio:'Amazon FBA expert with multiple private label brands and extensive PPC knowledge.' },
  { name:'Sana Iqbal',       role:'Community Manager',                     photo:'https://picsum.photos/seed/sanaiq/300/300', bio:'Managing our 4,500+ strong community of Pakistani eCommerce entrepreneurs.' },
]

const VALUES = [
  { icon:'🎯', title:'Results-Focused',  desc:'Every course is designed to get real results — not theory, actionable steps to start earning.' },
  { icon:'🤝', title:'Community First',  desc:'We believe in community. Our students support each other and grow together as a family.' },
  { icon:'🌍', title:'Global Mindset',   desc:'We train Pakistanis to compete globally on eBay UK, Etsy USA, Amazon US, and beyond.' },
  { icon:'📈', title:'Always Evolving',  desc:'eCommerce changes fast. We keep our curriculum updated with the latest strategies and trends.' },
]

export default function AboutPage() {
  return (
    <div className="pt-20">
      <div className="bg-gradient-dark text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-primary-400 font-semibold text-sm uppercase tracking-widest mb-3">Our Story</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">About Infinity Studio</h1>
          <p className="text-blue-200 text-lg max-w-2xl mx-auto leading-relaxed">
            We started with one mission: to help every Pakistani with internet access build a sustainable online income by selling on eBay, Etsy, and beyond.
          </p>
        </div>
      </div>

      {/* Mission & Vision */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="section-subtitle text-left">Why We Exist</p>
              <h2 className="text-3xl font-bold text-navy mb-6 text-left">Our Mission &amp; Vision</h2>
              <div className="space-y-5">
                <div className="card p-6 border-l-4 border-primary-600">
                  <h3 className="font-bold text-navy mb-2">🎯 Our Mission</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    To democratize eCommerce education in Pakistan by providing world-class, affordable, practical training that enables every student to build a successful online business and earn foreign currency from home.
                  </p>
                </div>
                <div className="card p-6 border-l-4 border-primary-400">
                  <h3 className="font-bold text-navy mb-2">🔭 Our Vision</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    To be the leading force behind Pakistan's eCommerce revolution — creating 100,000 successful online sellers contributing meaningfully to the national economy through forex earnings by 2030.
                  </p>
                </div>
              </div>
            </div>
            <div className="relative">
              <img src="https://picsum.photos/seed/teammeeting/600/500" alt="Team" className="rounded-2xl shadow-xl w-full"/>
              <div className="absolute -bottom-5 -left-5 bg-primary-600 text-white rounded-2xl p-5 shadow-xl">
                <div className="text-3xl font-bold">8+</div>
                <div className="text-blue-200 text-sm">Years of Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-lightblue">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-subtitle">What Drives Us</p>
          <h2 className="section-title">Our Core Values</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {VALUES.map(v => (
              <div key={v.title} className="card p-6 text-center hover:-translate-y-1 transition-transform duration-200">
                <div className="text-4xl mb-4">{v.icon}</div>
                <h3 className="font-bold text-navy mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-subtitle">The People Behind Your Success</p>
          <h2 className="section-title">Meet Our Team</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            {TEAM.map(m => (
              <div key={m.name} className="card p-6 text-center group hover:-translate-y-1 transition-transform duration-200">
                <img src={m.photo} alt={m.name} className="w-20 h-20 rounded-full object-cover mx-auto mb-4 ring-4 ring-primary-100 group-hover:ring-primary-300 transition-all"/>
                <h3 className="font-bold text-navy">{m.name}</h3>
                <p className="text-primary-600 text-xs font-semibold mb-3">{m.role}</p>
                <p className="text-gray-500 text-sm leading-relaxed">{m.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-blue text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-blue-100 mb-8">Join 4,500+ students who have transformed their lives with Infinity Studio.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/courses" className="bg-white text-primary-600 font-bold px-8 py-4 rounded-full hover:bg-blue-50 transition-colors shadow-lg">Browse Courses</Link>
            <Link to="/contact" className="border-2 border-white text-white font-semibold px-8 py-4 rounded-full hover:bg-white/10 transition-colors">Contact Us</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
