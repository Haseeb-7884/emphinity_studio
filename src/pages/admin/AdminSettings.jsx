import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const GROUPS = [
  {
    title: 'Site Logo',
    icon:  '🖼️',
    keys: [
      { key: 'logo_url', label: 'Logo Image URL', type: 'text', full: true,
        hint: 'Upload your logo below or paste an external image URL here' },
    ],
  },
  {
    title: 'Hero Section',
    icon:  '🦸',
    keys: [
      { key: 'hero_headline',      label: 'Hero Headline',             type: 'text' },
      { key: 'hero_subheadline',   label: 'Hero Subheadline',          type: 'text' },
      { key: 'hero_cta_primary',   label: 'Primary CTA Button Text',   type: 'text' },
      { key: 'hero_cta_secondary', label: 'Secondary CTA Button Text', type: 'text' },
    ],
  },
  {
    title: 'Statistics Counter',
    icon:  '📊',
    keys: [
      { key: 'stat_happy_clients', label: 'Happy Clients',       type: 'number' },
      { key: 'stat_graphics',      label: 'Graphics Projects',   type: 'number' },
      { key: 'stat_stores',        label: 'eBay Stores (UK/USA)', type: 'number' },
      { key: 'stat_projects',      label: 'Projects Completed',  type: 'number' },
    ],
  },
  {
    title: 'Contact & Social',
    icon:  '📞',
    keys: [
      { key: 'contact_email',   label: 'Contact Email',   type: 'email' },
      { key: 'whatsapp_number', label: 'WhatsApp Number', type: 'text' },
      { key: 'facebook_url',    label: 'Facebook URL',    type: 'url' },
      { key: 'youtube_url',     label: 'YouTube URL',     type: 'url' },
      { key: 'instagram_url',   label: 'Instagram URL',   type: 'url' },
    ],
  },
]

export default function AdminSettings() {
  const [settings, setSettings] = useState({})
  const [saving,   setSaving]   = useState(false)
  const [saved,    setSaved]    = useState(false)
  const [loading,  setLoading]  = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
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

    // Check file type
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload an image file (PNG, JPG, SVG)')
      setUploading(false)
      return
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('File size must be less than 2MB')
      setUploading(false)
      return
    }

    try {
      const ext      = file.name.split('.').pop()
      const fileName = `logo_${Date.now()}.${ext}`

      // Upload to Supabase Storage
      const { error: uploadErr } = await supabase.storage
        .from('site-assets')
        .upload(fileName, file, { upsert: true })

      if (uploadErr) {
        // If storage bucket doesn't exist, convert to base64 and save as setting
        const reader = new FileReader()
        reader.onload = async ev => {
          const base64 = ev.target.result
          setSettings(s => ({ ...s, logo_url: base64 }))
          await supabase.from('site_settings').upsert(
            [{ key: 'logo_url', value: base64 }],
            { onConflict: 'key' }
          )
          setUploading(false)
        }
        reader.readAsDataURL(file)
        return
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('site-assets')
        .getPublicUrl(fileName)

      setSettings(s => ({ ...s, logo_url: publicUrl }))
      setUploading(false)
    } catch (err) {
      setUploadError('Upload failed. Please try again.')
      setUploading(false)
    }
  }

  const handleSave = async e => {
    e.preventDefault()
    setSaving(true)
    const upserts = Object.entries(settings).map(([key, value]) => ({ key, value: String(value) }))
    await supabase.from('site_settings').upsert(upserts, { onConflict: 'key' })

    // Update localStorage cache
    localStorage.setItem('site_settings', JSON.stringify(settings))
    window.dispatchEvent(new CustomEvent('settings_changed'))

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (loading) return (
    <div className="text-center py-12 text-gray-400">
      <div className="text-3xl mb-2">⏳</div>
      Loading settings...
    </div>
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy mb-1">Site Settings</h1>
        <p className="text-gray-500 text-sm">Manage logo, hero content, statistics, and contact information.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {GROUPS.map(g => (
          <div key={g.title} className="card p-6">
            <h2 className="font-bold text-navy mb-5 flex items-center gap-2 text-base">
              <span>{g.icon}</span>{g.title}
            </h2>

            {/* Logo Upload Special UI */}
            {g.title === 'Site Logo' && (
              <div className="mb-5">
                {/* Current logo preview */}
                <div className="flex items-center gap-6 mb-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex-shrink-0">
                    {settings.logo_url ? (
                      <img
                        src={settings.logo_url}
                        alt="Current Logo"
                        className="w-20 h-20 object-contain rounded-xl border border-gray-200 bg-white p-2"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-primary-50 rounded-xl border-2 border-dashed border-primary-200 flex items-center justify-center text-primary-400 text-3xl">
                        🖼️
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-navy text-sm mb-1">
                      {settings.logo_url ? 'Current Logo' : 'No logo uploaded'}
                    </div>
                    <div className="text-gray-400 text-xs mb-3">
                      Recommended: PNG or SVG, transparent background, min 200x200px
                    </div>
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                      className="btn-primary text-xs px-4 py-2"
                    >
                      {uploading ? '⏳ Uploading...' : '📁 Upload New Logo'}
                    </button>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </div>
                </div>

                {uploadError && (
                  <div className="text-red-600 text-xs mb-3 bg-red-50 px-3 py-2 rounded-lg">
                    ❌ {uploadError}
                  </div>
                )}
                {uploading && (
                  <div className="text-primary-600 text-xs mb-3 bg-primary-50 px-3 py-2 rounded-lg">
                    ⏳ Uploading logo, please wait...
                  </div>
                )}
              </div>
            )}

            <div className={`grid gap-4 ${g.title === 'Site Logo' ? 'grid-cols-1' : 'sm:grid-cols-2'}`}>
              {g.keys.map(({ key, label, type, full, hint }) => (
                <div key={key} className={full ? 'col-span-full' : ''}>
                  <label className="block text-sm font-medium text-navy mb-1.5">{label}</label>
                  {hint && <p className="text-xs text-gray-400 mb-1.5">{hint}</p>}
                  <input
                    type={type}
                    value={settings[key] || ''}
                    onChange={e => setSettings(s => ({ ...s, [key]: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
                    placeholder={`Enter ${label.toLowerCase()}...`}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="flex items-center gap-4 pb-6">
          <button type="submit" disabled={saving} className="btn-primary px-8 py-3.5">
            {saving ? '⏳ Saving...' : '💾 Save All Settings'}
          </button>
          {saved && (
            <span className="text-green-600 font-medium text-sm flex items-center gap-1">
              ✅ Settings saved successfully!
            </span>
          )}
        </div>
      </form>
    </div>
  )
}