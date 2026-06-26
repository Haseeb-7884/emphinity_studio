import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const GROUPS = [
  { title:'Hero Section', icon:'🦸', keys:[
    { key:'hero_headline',      label:'Hero Headline',              type:'text' },
    { key:'hero_subheadline',   label:'Hero Subheadline',           type:'text' },
    { key:'hero_cta_primary',   label:'Primary CTA Button Text',    type:'text' },
    { key:'hero_cta_secondary', label:'Secondary CTA Button Text',  type:'text' },
  ]},
  { title:'Statistics Counter', icon:'📊', keys:[
    { key:'stat_students',        label:'Students Trained',   type:'number' },
    { key:'stat_years',           label:'Years Experience',   type:'number' },
    { key:'stat_success_stories', label:'Success Stories',    type:'number' },
    { key:'stat_cities',          label:'Cities Covered',     type:'number' },
  ]},
  { title:'Contact & Social', icon:'📞', keys:[
    { key:'contact_email',   label:'Contact Email',    type:'email' },
    { key:'whatsapp_number', label:'WhatsApp Number',  type:'text' },
    { key:'facebook_url',    label:'Facebook URL',     type:'url' },
    { key:'youtube_url',     label:'YouTube URL',      type:'url' },
    { key:'instagram_url',   label:'Instagram URL',    type:'url' },
  ]},
]

export default function AdminSettings() {
  const [settings, setSettings] = useState({})
  const [saving,   setSaving]   = useState(false)
  const [saved,    setSaved]    = useState(false)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    supabase.from('site_settings').select('*').then(({ data }) => {
      if (data) { const m = {}; data.forEach(s => { m[s.key] = s.value }); setSettings(m) }
      setLoading(false)
    })
  }, [])

  const handleSave = async e => {
    e.preventDefault(); setSaving(true)
    const upserts = Object.entries(settings).map(([key, value]) => ({ key, value: String(value) }))
    await supabase.from('site_settings').upsert(upserts, { onConflict:'key' })
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 3000)
  }

  if (loading) return <div className="text-center py-12 text-gray-400">Loading…</div>

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-navy mb-1">Site Settings</h1>
        <p className="text-gray-500 text-sm">Manage hero content, statistics, and contact information.</p>
      </div>
      <form onSubmit={handleSave} className="space-y-6">
        {GROUPS.map(g => (
          <div key={g.title} className="card p-6">
            <h2 className="font-bold text-navy mb-5 flex items-center gap-2"><span>{g.icon}</span>{g.title}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {g.keys.map(({ key, label, type }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-navy mb-1.5">{label}</label>
                  <input type={type} value={settings[key] || ''} onChange={e => setSettings(s => ({ ...s, [key]: e.target.value }))}
                    className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"/>
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="flex items-center gap-4">
          <button type="submit" disabled={saving} className="btn-primary px-8 py-3.5">
            {saving ? 'Saving…' : 'Save All Settings'}
          </button>
          {saved && <span className="text-primary-600 font-medium text-sm">✓ Settings saved!</span>}
        </div>
      </form>
    </div>
  )
}
