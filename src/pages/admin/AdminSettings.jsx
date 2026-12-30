import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const GROUPS = [
  {
    title: 'Site Logo',
    icon: '🖼️',
    keys: [
      { key: 'logo_url', label: 'Logo Image URL', type: 'text', full: true, hint: 'Upload logo above or paste external image URL. Also used as the browser tab icon.' },
    ],
  },
  {
    title: 'Site Identity',
    icon: '🏷️',
    keys: [
      { key: 'site_name',        label: 'Site Name',         type: 'text', placeholder: 'Emfinity Studio' },
      { key: 'site_tagline',     label: 'Site Tagline',      type: 'text', placeholder: 'Pakistan\'s #1 Training Platform' },
      { key: 'tab_title',        label: 'Browser Tab Text',  type: 'text', full: true, hint: 'Leave empty to use the site name and tagline', placeholder: 'Emfinity Studio - Pakistan\'s #1 eCommerce Training Platform' },
      { key: 'footer_copyright', label: 'Footer Copyright Text', type: 'text', placeholder: '© 2026 Emfinity Studio. All Rights Reserved.' },
      { key: 'footer_location',  label: 'Location (Footer)', type: 'text', placeholder: 'Gulghast near Cotham Institute, Multan' },
    ],
  },
  {
    title: 'Top Bar (Navbar)',
    icon: '📢',
    keys: [
      { key: 'topbar_announcement', label: 'Announcement Text', type: 'text', full: true, placeholder: '🔥 New batch starting soon — Limited seats!' },
    ],
  },
  {
    title: 'Hero Section',
    icon: '🦸',
    keys: [
      { key: 'hero_badge_text',     label: 'Hero Badge Text (top pill)',   type: 'text', full: true, placeholder: 'Live Zoom-Based Training — Enroll Now' },
      { key: 'hero_headline',       label: 'Hero Headline',                type: 'text', full: true, placeholder: 'Learn Digital Skills Build Your Career. Earn Online' },
      { key: 'hero_subheadline',    label: 'Hero Subheadline',             type: 'text', full: true, placeholder: 'Pakistan\'s #1 eCommerce Training Platform' },
      { key: 'hero_description',    label: 'Hero Description Paragraph',   type: 'text', full: true, placeholder: 'Learn Graphic Design, Freelancing, eBay...' },
      { key: 'hero_cta_primary',    label: 'Primary Button Text',          type: 'text', placeholder: 'View All Courses' },
      { key: 'hero_cta_secondary',  label: 'WhatsApp Button Text',         type: 'text', placeholder: 'Chat on WhatsApp' },
      { key: 'hero_feature_1',      label: 'Feature Point 1',              type: 'text', full: true, placeholder: '✅ 100% live zoom based training | Enroll now' },
      { key: 'hero_feature_2',      label: 'Feature Point 2',              type: 'text', full: true, placeholder: '✅ Learn Digital Skills, Build your Career' },
      { key: 'hero_feature_3',      label: 'Feature Point 3',              type: 'text', full: true, placeholder: '✅ Pakistan Trusted Online Training Platform' },
      { key: 'hero_social_proof',   label: 'Social Proof Text',            type: 'text', full: true, placeholder: 'Trusted by 4,500+ students across Pakistan' },
    ],
  },
  {
    title: 'Hero Registration Form',
    icon: '📋',
    keys: [
      { key: 'form_title',       label: 'Form Title',         type: 'text', placeholder: 'Register Your Interest' },
      { key: 'form_subtitle',    label: 'Form Subtitle',      type: 'text', placeholder: 'Our team will contact you within 24 hours' },
      { key: 'form_badge',       label: 'Form Badge Text',    type: 'text', placeholder: 'Free Consultation' },
      { key: 'form_cta_button',  label: 'Form Submit Button', type: 'text', placeholder: 'Register Free Interest →' },
      { key: 'form_privacy',     label: 'Privacy Note',       type: 'text', placeholder: '🔒 No spam. We respect your privacy.' },
    ],
  },
  {
    title: 'Hero Stats Bar (Bottom)',
    icon: '📊',
    keys: [
      { key: 'hero_stat1_val',   label: 'Stat 1 Value',  type: 'text', placeholder: '10+' },
      { key: 'hero_stat1_label', label: 'Stat 1 Label',  type: 'text', placeholder: 'Students Trained' },
      { key: 'hero_stat2_val',   label: 'Stat 2 Value',  type: 'text', placeholder: '4+' },
      { key: 'hero_stat2_label', label: 'Stat 2 Label',  type: 'text', placeholder: 'Years Experience' },
      { key: 'hero_stat3_val',   label: 'Stat 3 Value',  type: 'text', placeholder: '10+' },
      { key: 'hero_stat3_label', label: 'Stat 3 Label',  type: 'text', placeholder: 'Success Stories' },
      { key: 'hero_stat4_val',   label: 'Stat 4 Value',  type: 'text', placeholder: '30+' },
      { key: 'hero_stat4_label', label: 'Stat 4 Label',  type: 'text', placeholder: 'Clients Covered' },
    ],
  },
  {
    title: 'Hero Mini Badges (Form)',
    icon: '🏅',
    keys: [
      { key: 'badge1_val',   label: 'Badge 1 Value',  type: 'text', placeholder: '10+' },
      { key: 'badge1_label', label: 'Badge 1 Label',  type: 'text', placeholder: 'Students' },
      { key: 'badge2_val',   label: 'Badge 2 Value',  type: 'text', placeholder: '4+' },
      { key: 'badge2_label', label: 'Badge 2 Label',  type: 'text', placeholder: 'Years' },
      { key: 'badge3_val',   label: 'Badge 3 Value',  type: 'text', placeholder: '30+' },
      { key: 'badge3_label', label: 'Badge 3 Label',  type: 'text', placeholder: 'Clients' },
    ],
  },
  {
    title: 'Statistics Section',
    icon: '🔢',
    keys: [
      { key: 'stat_happy_clients', label: 'Happy Clients Count',     type: 'number', placeholder: '500' },
      { key: 'stat_graphics',      label: 'Graphics Projects Count', type: 'number', placeholder: '20' },
      { key: 'stat_stores',        label: 'eBay Stores Count',       type: 'number', placeholder: '4' },
      { key: 'stat_projects',      label: 'Projects Completed',      type: 'number', placeholder: '20' },
    ],
  },
  {
    title: 'Footer CTA Strip',
    icon: '🎯',
    keys: [
      { key: 'footer_cta_title',    label: 'CTA Headline',    type: 'text', full: true, placeholder: 'Ready to Start Earning in Dollars?' },
      { key: 'footer_cta_subtitle', label: 'CTA Subtitle',    type: 'text', full: true, placeholder: 'Join 500+ happy clients who built successful eCommerce businesses with us.' },
      { key: 'footer_cta_btn1',     label: 'Button 1 Text',   type: 'text', placeholder: 'View Courses' },
      { key: 'footer_cta_btn2',     label: 'Button 2 Text',   type: 'text', placeholder: 'WhatsApp Us' },
    ],
  },
  {
    title: 'Footer Description',
    icon: '📄',
    keys: [
      { key: 'footer_description',       label: 'Footer About Text',          type: 'text', full: true, placeholder: 'Pakistan\'s #1 eCommerce training platform...' },
      { key: 'footer_newsletter_title',  label: 'Newsletter Section Title',   type: 'text', placeholder: 'Stay Updated' },
      { key: 'footer_newsletter_text',   label: 'Newsletter Description',     type: 'text', full: true, placeholder: 'Get notified about new courses, tips...' },
      { key: 'footer_newsletter_btn',    label: 'Newsletter Button Text',     type: 'text', placeholder: 'Subscribe Now' },
    ],
  },
  {
    title: 'Contact & Social',
    icon: '📞',
    keys: [
      { key: 'contact_email',   label: 'Contact Email',   type: 'email', placeholder: 'info@emfinitystudio.com' },
      { key: 'whatsapp_number', label: 'WhatsApp Number', type: 'text',  placeholder: '+92 300 123 4567' },
      { key: 'facebook_url',    label: 'Facebook URL',    type: 'url',   placeholder: 'https://facebook.com/...' },
      { key: 'youtube_url',     label: 'YouTube URL',     type: 'url',   placeholder: 'https://youtube.com/...' },
      { key: 'instagram_url',   label: 'Instagram URL',   type: 'url',   placeholder: 'https://instagram.com/...' },
    ],
  },
]

const INP = "w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"

export default function AdminSettings() {
  const [settings,    setSettings]    = useState({})
  const [saving,      setSaving]      = useState(false)
  const [saved,       setSaved]       = useState(false)
  const [loading,     setLoading]     = useState(true)
  const [uploading,   setUploading]   = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [activeTab,   setActiveTab]   = useState(0)
  const fileRef = useRef(null)

  useEffect(() => {
    supabase.from('site_settings').select('*').then(({ data }) => {
      if (data) {
        const m = {}
        data.forEach(s => { m[s.key] = s.value })
        setSettings(m)
      }
      setLoading(false)
    })
  }, [])

  const handleLogoUpload = async e => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    setUploadError('')
    if (!file.type.startsWith('image/')) { setUploadError('Please upload an image file'); setUploading(false); return }
    if (file.size > 2 * 1024 * 1024) { setUploadError('File must be under 2MB'); setUploading(false); return }
    try {
      const path = `logo_${Date.now()}.${file.name.split('.').pop()}`
      const { error: uploadErr } = await supabase.storage.from('site-assets').upload(path, file, { upsert: true })
      if (uploadErr) {
        const reader = new FileReader()
        reader.onload = async ev => {
          const base64 = ev.target.result
          setSettings(s => ({ ...s, logo_url: base64 }))
          await supabase.from('site_settings').upsert([{ key: 'logo_url', value: base64 }], { onConflict: 'key' })
          localStorage.setItem('site_settings', JSON.stringify({ ...settings, logo_url: base64 }))
          window.dispatchEvent(new CustomEvent('settings_changed'))
          setUploading(false)
        }
        reader.readAsDataURL(file)
        return
      }
      const { data: { publicUrl } } = supabase.storage.from('site-assets').getPublicUrl(path)
      setSettings(s => ({ ...s, logo_url: publicUrl }))
      setUploading(false)
    } catch { setUploadError('Upload failed. Try again.'); setUploading(false) }
  }

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    const upserts = Object.entries(settings).map(([key, value]) => ({ key, value: String(value) }))
    const { error } = await supabase.from('site_settings').upsert(upserts, { onConflict: 'key' })
    if (error) {
      alert('Settings were not saved: ' + error.message)
      setSaving(false)
      return
    }
    localStorage.setItem('site_settings', JSON.stringify(settings))
    window.dispatchEvent(new CustomEvent('settings_changed'))
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading) return <div className="text-center py-12 text-gray-400"><div className="text-3xl mb-2">⏳</div>Loading settings...</div>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-navy mb-1">Site Settings</h1>
        <p className="text-gray-500 text-sm">Edit every text, link, and number visible on your website.</p>
      </div>

      {/* Tab navigation */}
      <div className="flex flex-wrap gap-2 mb-6">
        {GROUPS.map((g, i) => (
          <button key={i} onClick={() => setActiveTab(i)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === i ? 'bg-primary-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-primary-300 hover:text-primary-600'
            }`}>
            <span>{g.icon}</span>{g.title}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave}>
        <div className="card p-6 mb-6">
          <h2 className="font-bold text-navy mb-1 flex items-center gap-2 text-base">
            <span>{GROUPS[activeTab].icon}</span>{GROUPS[activeTab].title}
          </h2>
          <p className="text-gray-400 text-xs mb-5">Changes here update the corresponding section on your website.</p>

          {/* Logo upload UI */}
          {GROUPS[activeTab].title === 'Site Logo' && (
            <div className="mb-5 p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center gap-6">
              <div className="flex-shrink-0">
                {settings.logo_url
                  ? <img src={settings.logo_url} alt="Logo" className="w-20 h-20 object-contain rounded-xl border border-gray-200 bg-white p-2"/>
                  : <div className="w-20 h-20 bg-primary-50 rounded-xl border-2 border-dashed border-primary-200 flex items-center justify-center text-3xl">🖼️</div>
                }
              </div>
              <div>
                <div className="font-semibold text-navy text-sm mb-1">{settings.logo_url ? 'Current Logo' : 'No logo uploaded'}</div>
                <div className="text-gray-400 text-xs mb-3">PNG or SVG, transparent background, min 200×200px, max 2MB</div>
                <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-primary text-xs px-4 py-2">
                  {uploading ? '⏳ Uploading...' : '📁 Upload New Logo'}
                </button>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden"/>
              </div>
            </div>
          )}
          {uploadError && <div className="text-red-600 text-xs mb-3 bg-red-50 px-3 py-2 rounded-lg">❌ {uploadError}</div>}

          {/* Fields grid */}
          <div className="grid sm:grid-cols-2 gap-4">
            {GROUPS[activeTab].keys.map(({ key, label, type, full, hint, placeholder }) => (
              <div key={key} className={full ? 'sm:col-span-2' : ''}>
                <label className="block text-sm font-medium text-navy mb-1.5">{label}</label>
                {hint && <p className="text-xs text-gray-400 mb-1.5">{hint}</p>}
                <input
                  type={type || 'text'}
                  value={settings[key] || ''}
                  onChange={e => setSettings(s => ({ ...s, [key]: e.target.value }))}
                  className={INP}
                  placeholder={placeholder || `Enter ${label.toLowerCase()}...`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 pb-6">
          <button type="submit" disabled={saving} className="btn-primary px-8 py-3.5">
            {saving ? '⏳ Saving...' : '💾 Save Settings'}
          </button>
          {saved && <span className="text-green-600 font-medium text-sm">✅ Saved successfully!</span>}
          <span className="text-gray-400 text-xs">Changes save to database and reflect on the website instantly.</span>
        </div>
      </form>
    </div>
  )
}