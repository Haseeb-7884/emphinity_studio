import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const EMPTY = { name:'', city:'', photo_url:'', quote:'', stars:5, visible:true }

// Custom confirm modal
function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.5)' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
        <div className="text-4xl text-center mb-3">🗑️</div>
        <h3 className="font-bold text-navy text-center text-lg mb-2">Delete Testimonial</h3>
        <p className="text-gray-500 text-sm text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors">
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminTestimonials() {
  const [items,      setItems]      = useState([])
  const [form,       setForm]       = useState(EMPTY)
  const [editing,    setEditing]    = useState(null)
  const [showForm,   setShowForm]   = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [loading,    setLoading]    = useState(true)
  const [confirmId,  setConfirmId]  = useState(null)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('testimonials')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setItems(data)
    if (error) console.error('Load error:', error)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({
    ...f,
    [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
  }))

  const openNew  = () => { setEditing(null); setForm(EMPTY); setShowForm(true) }
  const openEdit = r  => { setEditing(r.id); setForm({ ...r }); setShowForm(true) }
  const cancel   = () => { setShowForm(false); setEditing(null); setForm(EMPTY) }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, stars: parseInt(form.stars) }
    // Remove id from payload for insert
    if (!editing) delete payload.id

    let error
    if (editing) {
      const res = await supabase.from('testimonials').update(payload).eq('id', editing)
      error = res.error
    } else {
      const res = await supabase.from('testimonials').insert(payload)
      error = res.error
    }

    if (error) {
      console.error('Save error:', error)
      alert('Error saving: ' + error.message)
    } else {
      await load()
      cancel()
    }
    setSaving(false)
  }

  const confirmDelete = id => setConfirmId(id)

  const doDelete = async () => {
    const { error } = await supabase.from('testimonials').delete().eq('id', confirmId)
    if (error) {
      console.error('Delete error:', error)
      alert('Error deleting: ' + error.message)
    } else {
      setItems(prev => prev.filter(r => r.id !== confirmId))
    }
    setConfirmId(null)
  }

  return (
    <div>
      {/* Custom delete confirm modal */}
      {confirmId && (
        <ConfirmModal
          message="Are you sure you want to delete this testimonial? This action cannot be undone."
          onConfirm={doDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy mb-1">Testimonials</h1>
          <p className="text-gray-500 text-sm">{items.length} testimonial{items.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openNew} className="btn-primary">+ Add Testimonial</button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card p-6 mb-6 border-2 border-primary-100">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? '✏️ Edit' : '➕ New'} Testimonial</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Name *</label>
                <input name="name" required value={form.name} onChange={ch}
                  className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" placeholder="Student name"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">City</label>
                <input name="city" value={form.city} onChange={ch}
                  className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" placeholder="e.g. Lahore"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Photo URL</label>
                <input name="photo_url" value={form.photo_url} onChange={ch}
                  className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" placeholder="https://..."/>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Stars</label>
                <select name="stars" value={form.stars} onChange={ch}
                  className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300">
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''} {'⭐'.repeat(n)}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Quote *</label>
              <textarea name="quote" required rows={4} value={form.quote} onChange={ch}
                className="w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 resize-none"
                placeholder="Student's testimonial..."/>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="visible" id="tv" checked={form.visible} onChange={ch} className="w-4 h-4 accent-primary-600"/>
              <label htmlFor="tv" className="text-sm font-medium text-navy">Visible on website</label>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? '⏳ Saving...' : editing ? '💾 Update' : '➕ Add Testimonial'}
              </button>
              <button type="button" onClick={cancel}
                className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-3xl mb-2">⏳</div>Loading testimonials...
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">💬</div>
          <p className="font-medium">No testimonials yet.</p>
          <p className="text-sm mt-1">Add your first student testimonial above.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(r => (
            <div key={r.id} className="card p-5">
              <div className="flex items-start gap-3 mb-3">
                <img
                  src={r.photo_url || `https://picsum.photos/seed/${r.id}/80/80`}
                  alt={r.name}
                  className="w-12 h-12 rounded-full object-cover flex-shrink-0 ring-2 ring-primary-100"
                  onError={e => { e.target.src = `https://picsum.photos/seed/${r.id}/80/80` }}
                />
                <div>
                  <div className="font-semibold text-navy text-sm">{r.name}</div>
                  <div className="text-gray-400 text-xs">{r.city}</div>
                  <div className="flex gap-0.5 mt-1">
                    {[1,2,3,4,5].map(i => (
                      <span key={i} className={`text-sm ${i <= r.stars ? 'text-amber-400' : 'text-gray-200'}`}>★</span>
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-gray-500 text-xs italic line-clamp-3 mb-4">"{r.quote}"</p>
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${r.visible ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {r.visible ? '👁 Visible' : '🙈 Hidden'}
                </span>
                <div className="flex gap-3">
                  <button onClick={() => openEdit(r)} className="text-primary-600 text-xs font-semibold hover:text-primary-800 transition-colors">
                    ✏️ Edit
                  </button>
                  <button onClick={() => confirmDelete(r.id)} className="text-red-500 text-xs font-semibold hover:text-red-700 transition-colors">
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}