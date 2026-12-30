import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'
import { sendLead, errorCode } from '../lib/leadEmail.js'

export default function HeroSection() {
  const { settings, courses } = useSiteData()

  const headline      = settings.hero_headline      || 'Learn Digital Skills Build Your Career. Earn Online'
  const sub           = settings.hero_subheadline   || "Pakistan's #1 eCommerce Training Platform"
  const description   = settings.hero_description   || 'Learn Graphic Design, Freelancing, eBay Dropshipping, and Etsy through live zoom classes. Gain practical skills, real-world experience, and start your online career from anywhere in Pakistan.'
  const badgeText     = settings.hero_badge_text    || 'Live Zoom-Based Training — Enroll Now'
  const cta1          = settings.hero_cta_primary   || 'View All Courses'
  const cta2          = settings.hero_cta_secondary || 'Chat on WhatsApp'
  const socialProof   = settings.hero_social_proof  || 'Trusted by 4,500+ students across Pakistan'
  const features      = [
    settings.hero_feature_1 || '✅ 100% live zoom based training | Enroll now',
    settings.hero_feature_2 || '✅ Learn Digital Skills, Build your Career, Earn Online.',
    settings.hero_feature_3 || '✅ Pakistan Trusted Online Training Platform',
  ].filter(Boolean)

  // Stats bar
  const stats = [
    { val: settings.hero_stat1_val || '10+',  lbl: settings.hero_stat1_label || 'Students Trained' },
    { val: settings.hero_stat2_val || '4+',   lbl: settings.hero_stat2_label || 'Years Experience' },
    { val: settings.hero_stat3_val || '10+',  lbl: settings.hero_stat3_label || 'Success Stories' },
    { val: settings.hero_stat4_val || '30+',  lbl: settings.hero_stat4_label || 'Clients Covered' },
  ]

  // Mini badges
  const badges = [
    { val: settings.badge1_val || '10+', lbl: settings.badge1_label || 'Students' },
    { val: settings.badge2_val || '4+',  lbl: settings.badge2_label || 'Years' },
    { val: settings.badge3_val || '30+', lbl: settings.badge3_label || 'Clients' },
  ]

  // Form
  const formTitle   = settings.form_title      || 'Register Your Interest'
  const formSubtitle= settings.form_subtitle   || 'Our team will contact you within 24 hours'
  const formBadge   = settings.form_badge      || 'Free Consultation'
  const formBtn     = settings.form_cta_button || 'Register Free Interest →'
  const formPrivacy = settings.form_privacy    || '🔒 No spam. We respect your privacy.'

  const waNum = (settings.whatsapp_number || '923001234567').replace(/\D/g, '')

  const [form, setForm]           = useState({ name: '', phone: '', course: '' })
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending]     = useState(false)
  const [error, setError]         = useState('')
  const handleSubmit = async e => {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      await sendLead({
        subject: form.course || 'Home page registration',
        name:    form.name,
        phone:   form.phone,
        message: 'Sent from the home page registration form.',
        course:  courses.find(c => c.title === form.course),
      })
      setSubmitted(true)
    } catch (err) {
      console.error('EmailJS error:', err)
      setError('Could not send. Please try again or message us on WhatsApp.' + errorCode(err))
    }
    setSending(false)
  }

  return (
    <section className="relative min-h-screen flex flex-col justify-center overflow-hidden bg-navy pt-[100px] md:pt-[116px]">

      {/* Background */}
      <div className="absolute inset-0">
        <img src="https://picsum.photos/seed/ecommercepk/1600/900" alt="" className="w-full h-full object-cover opacity-20"/>
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/96 to-primary-900/75"/>
      </div>
      <div className="absolute top-24 right-16 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl pointer-events-none"/>
      <div className="absolute bottom-32 left-1/4 w-64 h-64 bg-primary-400/10 rounded-full blur-2xl pointer-events-none"/>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* LEFT */}
          <div>
            <div className="inline-flex items-center gap-2 bg-primary-600/20 border border-primary-400/30 rounded-full px-4 py-1.5 text-xs font-semibold text-primary-300 mb-6 uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"/>
              {badgeText}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.1rem] font-extrabold leading-[1.1] text-white mb-5 tracking-tight">{headline}</h1>
            <p className="text-primary-300 text-lg font-semibold mb-3">{sub}</p>
            <p className="text-slate-400 text-base mb-8 max-w-lg leading-relaxed">{description}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 mb-8">
              {features.map(f => <p key={f} className="text-slate-300 text-sm">{f}</p>)}
            </div>

            <div className="flex flex-wrap gap-3 mb-8">
              <Link to="/courses" className="btn-primary text-sm px-8 py-3.5 shadow-lg shadow-primary-900/40">{cta1}</Link>
              <a href={`https://wa.me/${waNum}`} target="_blank" rel="noreferrer"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-all duration-200 shadow-lg">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                {cta2}
              </a>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {[11,22,33,44,55].map(s => <img key={s} src={`https://picsum.photos/seed/${s}/40/40`} alt="" className="w-8 h-8 rounded-full ring-2 ring-navy object-cover"/>)}
              </div>
              <div>
                <div className="flex gap-0.5 mb-0.5">
                  {[1,2,3,4,5].map(i => <svg key={i} className="w-3 h-3 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>)}
                </div>
                <span className="text-slate-400 text-xs">{socialProof}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Form */}
          <div className="hidden lg:flex justify-end">
            <div className="w-full max-w-[360px]">
              <div className="bg-white rounded-2xl shadow-2xl shadow-primary-900/40 overflow-hidden">
                <div className="bg-gradient-to-br from-primary-700 to-primary-500 px-6 py-5 text-center">
                  <div className="text-xs font-semibold uppercase tracking-widest text-primary-200 mb-1">{formBadge}</div>
                  <h3 className="text-xl font-extrabold text-white">{formTitle}</h3>
                  <p className="text-primary-200 text-xs mt-1.5">{formSubtitle}</p>
                </div>
                {submitted ? (
                  <div className="px-6 py-10 text-center">
                    <div className="text-5xl mb-3">🎉</div>
                    <h4 className="font-bold text-navy text-lg mb-2">Thank You!</h4>
                    <p className="text-gray-500 text-sm leading-relaxed">We'll contact you within 24 hours to discuss the best course for you.</p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-navy mb-1.5">Full Name *</label>
                      <input type="text" required placeholder="Enter your full name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="form-input text-sm"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy mb-1.5">Phone / WhatsApp *</label>
                      <input type="tel" required placeholder="+92 300 000 0000" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="form-input text-sm"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy mb-1.5">Interested Course</label>
                      <select value={form.course} onChange={e => setForm(f => ({ ...f, course: e.target.value }))} className="form-input text-sm text-gray-600">
                        <option value="">Select a course...</option>
                        {courses.length > 0
                          ? courses.map(c => <option key={c.id} value={c.title}>{c.title}</option>)
                          : ['eBay Business Course','Etsy Training Program','Dropshipping Masterclass'].map(c => <option key={c}>{c}</option>)
                        }
                      </select>
                    </div>
                    {error && <p role="alert" className="text-red-600 text-xs">{error}</p>}
                    <button type="submit" disabled={sending} className="btn-primary w-full py-3 text-sm mt-1">{sending ? 'Sending...' : formBtn}</button>
                    <p className="text-center text-xs text-gray-400">{formPrivacy}</p>
                  </form>
                )}
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                {badges.map(b => (
                  <div key={b.lbl} className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-xl py-3">
                    <div className="text-white font-extrabold text-base">{b.val}</div>
                    <div className="text-primary-300 text-xs">{b.lbl}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats bar */}
      <div className="relative border-t border-white/10 bg-black/25 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {stats.map(s => (
              <div key={s.lbl} className="py-1">
                <div className="text-xl font-extrabold text-white">{s.val}</div>
                <div className="text-primary-300 text-xs mt-0.5 font-medium">{s.lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}