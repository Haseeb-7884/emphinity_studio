import { useState } from 'react'
import emailjs from '@emailjs/browser'

// ── REPLACE THESE WITH YOUR EMAILJS CREDENTIALS ──
const EMAILJS_SERVICE_ID  = 'service_98381pm'   // e.g. service_abc123
const EMAILJS_TEMPLATE_ID = 'template_ul2sy2y'  // e.g. template_abc123
const EMAILJS_PUBLIC_KEY  = 'vQELIjZe3HZd8SSLX'   // e.g. aBcDeFgHiJkLmNoPq
// ─────────────────────────────────────────────────

const WA_NUMBER = '923136132679'
const TO_EMAIL  = 'Emfinitystudio@gmail.com'

export default function EnrollModal({ course, onClose }) {
  const [tab,     setTab]     = useState('email')
  const [sending, setSending] = useState(false)
  const [sent,    setSent]    = useState(false)
  const [error,   setError]   = useState('')

  const [emailForm, setEmailForm] = useState({ name:'', email:'', phone:'', city:'', message:'' })
  const [waForm,    setWaForm]    = useState({ name:'', phone:'' })

  const chEmail = e => setEmailForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const chWa    = e => setWaForm(f =>    ({ ...f, [e.target.name]: e.target.value }))

  // ── Send via EmailJS ──
  const handleEmailSubmit = async e => {
    e.preventDefault()
    setSending(true)
    setError('')

    // Check if EmailJS credentials are configured
    if (
      EMAILJS_SERVICE_ID  === 'service_98381pm'  ||
      EMAILJS_TEMPLATE_ID === 'template_ul2sy2y' ||
      EMAILJS_PUBLIC_KEY  === 'vQELIjZe3HZd8SSLX'
    ) {
      // Fallback: open mailto if EmailJS not configured yet
      const subject = encodeURIComponent(`Course Enrollment: ${course.title}`)
      const body = encodeURIComponent(
`New Course Enrollment Application
===================================
Course:   ${course.title}
Category: ${course.category || 'N/A'}
Price:    PKR ${Number(course.price || 0).toLocaleString()}
Duration: ${course.duration || 'N/A'}
Level:    ${course.level || 'N/A'}

Student Details
---------------
Name:    ${emailForm.name}
Email:   ${emailForm.email}
Phone:   ${emailForm.phone}
City:    ${emailForm.city}
Message: ${emailForm.message || 'No message provided'}`)
      window.open(`mailto:${TO_EMAIL}?subject=${subject}&body=${body}`)
      setSent(true)
      setSending(false)
      return
    }

    // EmailJS send
    try {
      const templateParams = {
        to_email:         TO_EMAIL,
        course_name:      course.title,
        course_category:  course.category  || 'N/A',
        course_price:     `PKR ${Number(course.price || 0).toLocaleString()}`,
        course_duration:  course.duration  || 'N/A',
        course_level:     course.level     || 'N/A',
        student_name:     emailForm.name,
        student_email:    emailForm.email,
        student_phone:    emailForm.phone,
        student_city:     emailForm.city,
        student_message:  emailForm.message || 'No message provided',
      }

      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        templateParams,
        EMAILJS_PUBLIC_KEY
      )
      setSent(true)
    } catch (err) {
      console.error('EmailJS error:', err)
      setError('Failed to send email. Please try WhatsApp instead or email us directly at ' + TO_EMAIL)
    }
    setSending(false)
  }

  // ── WhatsApp Quick Apply ──
  const handleWaSubmit = e => {
    e.preventDefault()
    const msg = encodeURIComponent(
`Hello Emfinity Studio! 👋

I want to enroll in the following course:

📚 *Course:* ${course.title}
💰 *Price:* PKR ${Number(course.price || 0).toLocaleString()}
⏱ *Duration:* ${course.duration || 'N/A'}
📊 *Level:* ${course.level || 'N/A'}

👤 *My Details:*
Name: ${waForm.name}
Phone: ${waForm.phone}

Please guide me with the enrollment process. Thank you!`)
    window.open(`https://wa.me/${WA_NUMBER}?text=${msg}`, '_blank')
    onClose()
  }

  // Close on backdrop click
  const handleBackdrop = e => { if (e.target === e.currentTarget) onClose() }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onClick={handleBackdrop}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="bg-gradient-to-r from-primary-700 to-primary-500 px-6 py-5 rounded-t-2xl relative">
          <button onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
          <div className="text-xs font-semibold text-primary-200 uppercase tracking-wider mb-1">Enroll Now</div>
          <h2 className="text-white font-extrabold text-lg leading-snug pr-8">{course.title}</h2>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {course.price    && <span className="text-primary-200 text-xs">💰 PKR {Number(course.price).toLocaleString()}</span>}
            {course.duration && <span className="text-primary-200 text-xs">⏱ {course.duration}</span>}
            {course.level    && <span className="text-primary-200 text-xs">📊 {course.level}</span>}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100">
          <button onClick={() => { setTab('email'); setSent(false); setError('') }}
            className={`flex-1 py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              tab === 'email'
                ? 'text-primary-600 border-b-2 border-primary-600 bg-primary-50'
                : 'text-gray-500 hover:text-primary-600'
            }`}>
            📧 Full Application
          </button>
          <button onClick={() => setTab('whatsapp')}
            className={`flex-1 py-3.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              tab === 'whatsapp'
                ? 'text-green-600 border-b-2 border-green-500 bg-green-50'
                : 'text-gray-500 hover:text-green-600'
            }`}>
            💬 Quick Apply
          </button>
        </div>

        <div className="p-6">

          {/* ── EMAIL TAB ── */}
          {tab === 'email' && (
            sent ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-3">🎉</div>
                <h3 className="font-bold text-navy text-lg mb-2">Application Sent!</h3>
                <p className="text-gray-500 text-sm leading-relaxed mb-2">
                  Your enrollment application has been sent to our team at
                </p>
                <p className="font-bold text-primary-600 text-sm mb-4">{TO_EMAIL}</p>
                <p className="text-gray-400 text-xs mb-6">We'll contact you within 24 hours on <strong>{emailForm.phone}</strong></p>
                <div className="flex gap-3 justify-center">
                  <button onClick={onClose} className="btn-primary px-8 py-2.5 text-sm">Done</button>
                  <button onClick={() => setTab('whatsapp')}
                    className="px-6 py-2.5 rounded-full border border-green-200 text-green-600 text-sm font-semibold hover:bg-green-50 transition-colors">
                    Also apply via WhatsApp
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="text-gray-500 text-sm mb-5">
                  Fill in your details and we'll contact you within 24 hours.
                </p>
                <form onSubmit={handleEmailSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-navy mb-1.5">Full Name *</label>
                      <input name="name" required value={emailForm.name} onChange={chEmail}
                        className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                        placeholder="Your full name"/>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-navy mb-1.5">City *</label>
                      <input name="city" required value={emailForm.city} onChange={chEmail}
                        className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                        placeholder="Your city"/>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">Email Address *</label>
                    <input name="email" type="email" required value={emailForm.email} onChange={chEmail}
                      className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                      placeholder="your@email.com"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">WhatsApp / Phone *</label>
                    <input name="phone" required value={emailForm.phone} onChange={chEmail}
                      className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                      placeholder="+92 300 000 0000"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-navy mb-1.5">Message (Optional)</label>
                    <textarea name="message" rows={3} value={emailForm.message} onChange={chEmail}
                      className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                      placeholder="Any questions or special requirements..."/>
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-100 text-red-600 text-xs px-4 py-3 rounded-xl leading-relaxed">
                      ❌ {error}
                    </div>
                  )}

                  <button type="submit" disabled={sending} className="btn-primary w-full py-3 text-sm">
                    {sending ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                        Sending...
                      </span>
                    ) : '📧 Send Application'}
                  </button>
                  <p className="text-center text-xs text-gray-400">
                    Sends to <strong>{TO_EMAIL}</strong> · We reply within 24 hours
                  </p>
                </form>
              </>
            )
          )}

          {/* ── WHATSAPP TAB ── */}
          {tab === 'whatsapp' && (
            <>
              <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-5 flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">💬</span>
                <div>
                  <div className="font-semibold text-green-800 text-sm mb-0.5">Quick Apply via WhatsApp</div>
                  <p className="text-green-700 text-xs leading-relaxed">
                    Enter your details and we'll open WhatsApp with a pre-filled message. Fastest way to get a response!
                  </p>
                </div>
              </div>

              <form onSubmit={handleWaSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">Full Name *</label>
                  <input name="name" required value={waForm.name} onChange={chWa}
                    className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                    placeholder="Your full name"/>
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy mb-1.5">Your Phone Number *</label>
                  <input name="phone" required value={waForm.phone} onChange={chWa}
                    className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
                    placeholder="+92 300 000 0000"/>
                </div>

                {/* Live message preview */}
                {(waForm.name || waForm.phone) && (
                  <div className="bg-gray-50 border border-gray-100 rounded-xl p-4">
                    <p className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wide">Message Preview</p>
                    <div className="bg-white rounded-xl p-3 border border-gray-100 text-xs text-gray-600 leading-relaxed whitespace-pre-line font-mono">
{`Hello Emfinity Studio! 👋

I want to enroll in:
📚 ${course.title}
💰 PKR ${Number(course.price || 0).toLocaleString()}
⏱ ${course.duration || 'N/A'}

👤 Name: ${waForm.name || '___'}
📞 Phone: ${waForm.phone || '___'}`}
                    </div>
                  </div>
                )}

                <button type="submit"
                  className="w-full py-3 text-sm font-bold text-white rounded-full bg-green-500 hover:bg-green-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-green-500/30">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  Apply via WhatsApp
                </button>
                <p className="text-center text-xs text-gray-400">
                  Opens WhatsApp to <strong>+92 313 613 2679</strong>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}