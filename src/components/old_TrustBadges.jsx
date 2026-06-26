import { useEffect, useRef, useState } from 'react'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

function useCountUp(target, started) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!started) return
    const n = parseInt(String(target).replace(/\D/g, '')) || 0
    const t0 = Date.now()
    const dur = 2000
    const tick = () => {
      const p = Math.min((Date.now() - t0) / dur, 1)
      const e = 1 - Math.pow(1 - p, 3)
      setCount(Math.floor(e * n))
      if (p < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [started, target])
  return count
}

function StatCard({ icon, target, suffix, label }) {
  const [started, setStarted] = useState(false)
  const ref = useRef(null)
  const count = useCountUp(target, started)

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true) }, { threshold: 0.4 })
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className="card p-8 text-center hover:-translate-y-1 transition-transform duration-200">
      <div className="text-4xl mb-3">{icon}</div>
      <div className="text-4xl font-bold text-primary-600 mb-2">
        {started ? count.toLocaleString() : 0}{suffix}
      </div>
      <div className="text-navy font-medium">{label}</div>
    </div>
  )
}

export default function TrustBadges() {
  const { settings } = useSiteData()
  const stats = [
    { icon: '🎓', target: settings.stat_students       || '4500', suffix: '+', label: 'Students Trained' },
    { icon: '⭐', target: settings.stat_years          || '8',    suffix: '+', label: 'Years Experience' },
    { icon: '🏆', target: settings.stat_success_stories|| '890',  suffix: '+', label: 'Success Stories' },
    { icon: '🌍', target: settings.stat_cities         || '200',  suffix: '+', label: 'Cities Covered' },
  ]
  return (
    <section className="py-20 bg-lightblue">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Our Track Record</p>
        <h2 className="section-title">Trusted by Thousands Worldwide</h2>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto">
          From Karachi to Islamabad — our students build real businesses and earn real foreign currency.
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map(s => <StatCard key={s.label} {...s}/>)}
        </div>
      </div>
    </section>
  )
}
