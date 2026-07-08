import { Link } from 'react-router-dom'

const STEPS = [
  { num: '01', icon: '📝', title: 'Choose Your Course',    desc: 'Pick the right program for your goals and schedule' },
  { num: '02', icon: '🎓', title: 'Learn & Practice',      desc: 'Attend live sessions and implement what you learn'  },
  { num: '03', icon: '💰', title: 'Start Earning Dollars', desc: 'Launch your store and earn your first dollars online' },
]

export default function CtaBanner() {
  return (
    <section className="py-20 bg-navy text-white relative overflow-hidden">
      {/* Decorative blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-primary-500/10 rounded-full blur-2xl translate-y-1/3 -translate-x-1/3 pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-primary-600/20 border border-primary-400/30 rounded-full px-4 py-1.5 text-xs font-semibold text-primary-300 mb-6 uppercase tracking-wider">
          🚀 Limited Seats Available — Enroll Today
        </div>

        <h2 className="text-4xl sm:text-5xl font-extrabold mb-3 text-white">
          Ready to Dollarize Your Income?
        </h2>
        <p className="text-primary-300 text-lg mb-14 font-medium">Start Your Journey in 3 Simple Steps</p>

        {/* Steps */}
        <div className="grid sm:grid-cols-3 gap-5 mb-14 text-left">
          {STEPS.map((s) => (
            <div key={s.num} className="bg-white/8 border border-white/10 rounded-2xl p-6 hover:bg-white/12 transition-colors duration-200">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-xs font-bold text-white">
                  {s.num}
                </div>
                <span className="text-xl">{s.icon}</span>
              </div>
              <h3 className="font-bold text-white text-base mb-2">{s.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        {/* CTA */}
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 btn-primary text-base px-12 py-4 shadow-2xl shadow-primary-900/50"
        >
          Join Emfinity Studio Now
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>

        <p className="text-slate-500 text-xs mt-5">No experience needed · Live Zoom sessions · Recorded replays included</p>
      </div>
    </section>
  )
}