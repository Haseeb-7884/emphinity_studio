import { useState } from 'react'
import { useSiteData } from '../contexts/SiteDataContext.jsx'
import { sendLead, errorCode } from '../lib/leadEmail.js'

export default function ContactPage() {
  const { settings } = useSiteData()
  const [form, setForm]         = useState({ name:'', email:'', phone:'', message:'' })
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')

  const waNum = (settings.whatsapp_number || '+923001234567').replace(/\D/g,'')

  const handleSubmit = async e => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      await sendLead({ subject: 'Contact form message', ...form })
      setSubmitted(true)
    } catch (err) {
      console.error('EmailJS error:', err)
      setError('Could not send your message. Please try again or contact us on WhatsApp.' + errorCode(err))
    }
    setSaving(false)
  }

  return (
    <div className="pt-20">
      <div className="bg-gradient-dark text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-primary-400 font-semibold text-sm uppercase tracking-widest mb-3">Get In Touch</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us</h1>
          <p className="text-blue-200 text-lg max-w-xl mx-auto">Have questions about our courses? We're here to help you start your eCommerce journey.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-5 gap-12">

          {/* Info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-navy mb-3">Get In Touch</h2>
              <p className="text-gray-500 leading-relaxed text-sm">Whether you want to enroll, have a question, or just want to learn more — we're here for you.</p>
            </div>
            {[
              { icon:'📧', label:'Email',        val: settings.contact_email || 'Emfinitystudio@gmail.com' },
              { icon:'📱', label:'WhatsApp',     val: settings.whatsapp_number || '+923136132679' },
              { icon:'📍', label:'Location',     val: 'Gulghast near Cotham Institute, Multan' },
              { icon:'🕐', label:'Working Hours', val: 'Mon–Sat: 10 AM – 8 PM PKT' },
            ].map(item => (
              <div key={item.label} className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 border border-primary-100 rounded-xl flex items-center justify-center text-xl flex-shrink-0">{item.icon}</div>
                <div>
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{item.label}</div>
                  <div className="text-navy font-medium mt-0.5 text-sm">{item.val}</div>
                </div>
              </div>
            ))}
            <a href={`https://wa.me/${waNum}`} target="_blank" rel="noopener noreferrer"
              className="btn-primary w-full flex items-center justify-center gap-3 py-4">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              Chat on WhatsApp
            </a>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            {submitted ? (
              <div className="card p-10 text-center">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="text-2xl font-bold text-navy mb-2">Message Sent!</h3>
                <p className="text-gray-500 mb-6">Thank you! Our team will get back to you within 24 hours.</p>
                <button onClick={() => { setSubmitted(false); setForm({ name:'', email:'', phone:'', message:'' }) }}
                  className="btn-primary px-8">Send Another</button>
              </div>
            ) : (
              <div className="card p-8">
                <h3 className="text-xl font-bold text-navy mb-6">Send Us a Message</h3>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="form-label">Full Name *</label>
                      <input className="form-input" name="name" required value={form.name}
                        onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name"/>
                    </div>
                    <div>
                      <label className="form-label">Email *</label>
                      <input className="form-input" type="email" name="email" required value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="your@email.com"/>
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Phone</label>
                    <input className="form-input" name="phone" value={form.phone}
                      onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+92 300 0000000"/>
                  </div>
                  <div>
                    <label className="form-label">Message *</label>
                    <textarea className="form-input resize-none" rows={5} name="message" required value={form.message}
                      onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                      placeholder="Tell us which course you're interested in..."/>
                  </div>
                  {error && <p role="alert" className="text-red-600 text-sm">{error}</p>}
                  <button type="submit" disabled={saving} className="btn-primary w-full py-4">
                    {saving ? 'Sending...' : 'Send Message'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
