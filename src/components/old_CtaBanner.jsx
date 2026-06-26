import { Link } from 'react-router-dom'

const STEPS = [
  { icon: '📝', title: 'Choose Your Course',   desc: 'Pick the right program for your goals and schedule' },
  { icon: '🎓', title: 'Learn & Practice',     desc: 'Attend live sessions and implement what you learn' },
  { icon: '💰', title: 'Start Earning Dollars', desc: 'Launch your store and earn your first dollars online' },
]

export default function CtaBanner() {
  return (
    <section className="py-20 bg-gradient-dark text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"/>
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-400/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"/>
      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-sm font-medium text-blue-200 mb-6">
          🚀 Limited Seats Available — Enroll Today
        </div>
        <h2 className="text-4xl sm:text-5xl font-bold mb-4">Ready to Dollarize Your Income?</h2>
        <p className="text-xl text-blue-200 mb-14">Start Your Journey in 3 Simple Steps</p>
        <div className="grid sm:grid-cols-3 gap-6 mb-12">
          {STEPS.map((s, i) => (
            <div key={i} className="bg-white/10 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/15 transition-colors">
              <div className="text-4xl mb-3">{s.icon}</div>
              <h3 className="font-bold text-white mb-2">{s.title}</h3>
              <p className="text-blue-200 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
        <Link to="/courses" className="inline-flex items-center gap-2 btn-primary text-lg px-12 py-5 shadow-2xl">
          Join Infinity Studio Now
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6"/>
          </svg>
        </Link>
      </div>
    </section>
  )
}
