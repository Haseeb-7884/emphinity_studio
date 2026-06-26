import { useEffect, useRef, useState } from 'react'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

function useCountUp(target, started) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!started) return
    const n = parseInt(String(target).replace(/\D/g, '')) || 0
    const t0 = Date.now(), dur = 2000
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

function StatCard({ icon, target, suffix, label, sublabel }) {
  const [started, setStarted] = useState(false)
  const ref = useRef(null)
  const count = useCountUp(target, started)

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setStarted(true) },
      { threshold: 0.4 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className="bg-white rounded-2xl border border-primary-100 p-7 text-center shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200">
      <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
        {icon}
      </div>
      <div className="text-4xl font-extrabold text-primary-600 mb-1">
        {started ? count.toLocaleString() : 0}{suffix}
      </div>
      <div className="text-navy font-semibold text-sm">{label}</div>
      {sublabel && <div className="text-gray-400 text-xs mt-1">{sublabel}</div>}
    </div>
  )
}

export default function TrustBadges() {
  const { settings } = useSiteData()

  const stats = [
    {
      icon: '😊',
      target: settings.stat_happy_clients || '500',
      suffix: '+',
      label: 'Happy Clients',
      sublabel: 'Satisfied students worldwide',
    },
    {
      icon: '🎨',
      target: settings.stat_graphics || '20',
      suffix: '',
      label: 'Graphics Projects',
      sublabel: 'Completed successfully',
    },
    {
      icon: '🏪',
      target: settings.stat_stores || '4',
      suffix: '',
      label: 'eBay Stores',
      sublabel: 'Active in UK & USA',
    },
    {
      icon: '✅',
      target: settings.stat_projects || '20',
      suffix: '+',
      label: 'Projects Completed',
      sublabel: 'Delivered on time',
    },
  ]

  return (
    <section className="py-20 bg-lightblue">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Our Track Record</p>
        <h2 className="section-title">Trusted by Thousands Worldwide</h2>
        <p className="text-center text-gray-500 mb-12 max-w-lg mx-auto text-sm leading-relaxed">
          From Karachi to Islamabad — our students build real businesses and earn real foreign currency from the comfort of their homes.
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>
      </div>
    </section>
  )
}