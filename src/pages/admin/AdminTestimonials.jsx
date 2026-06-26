import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const EMPTY = { name:'', city:'', photo_url:'', quote:'', stars:5, visible:true }
const S = `.lbl{display:block;font-size:.8125rem;font-weight:500;color:#0D1B2A;margin-bottom:.375rem}.inp{width:100%;padding:.625rem .875rem;border:1px solid #dbeafe;border-radius:.75rem;font-size:.875rem;outline:none}.inp:focus{box-shadow:0 0 0 3px rgba(21,101,192,.15);border-color:#93c5fd}`

export default function AdminTestimonials() {
  const [items,   setItems]   = useState([])
  const [form,    setForm]    = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [show,    setShow]    = useState(false)
  const [saving,  setSaving]  = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const { data } = await supabase.from('testimonials').select('*').order('created_at', { ascending:false })
    if (data) setItems(data); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.type==='checkbox' ? e.target.checked : e.target.value }))
  const openNew  = () => { setEditing(null); setForm(EMPTY); setShow(true) }
  const openEdit = r => { setEditing(r.id); setForm({ ...r }); setShow(true) }
  const cancel   = () => { setShow(false); setEditing(null) }

  const save = async e => {
    e.preventDefault(); setSaving(true)
    const p = { ...form, stars: parseInt(form.stars) }
    if (editing) await supabase.from('testimonials').update(p).eq('id', editing)
    else          await supabase.from('testimonials').insert(p)
    await load(); cancel(); setSaving(false)
  }

  const del = async id => {
    if (!confirm('Delete this testimonial?')) return
    await supabase.from('testimonials').delete().eq('id', id); await load()
  }

  return (
    <div>
      <style>{S}</style>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-navy mb-1">Testimonials</h1><p className="text-gray-500 text-sm">{items.length} testimonials</p></div>
        <button onClick={openNew} className="btn-primary">+ Add Testimonial</button>
      </div>

      {show && (
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? 'Edit' : 'New'} Testimonial</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="lbl">Name *</label><input name="name" required value={form.name} onChange={ch} className="inp"/></div>
              <div><label className="lbl">City</label><input name="city" value={form.city} onChange={ch} className="inp"/></div>
              <div><label className="lbl">Photo URL</label><input name="photo_url" value={form.photo_url} onChange={ch} className="inp"/></div>
              <div>
                <label className="lbl">Stars</label>
                <select name="stars" value={form.stars} onChange={ch} className="inp">
                  {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} Star{n>1?'s':''}</option>)}
                </select>
              </div>
            </div>
            <div><label className="lbl">Quote *</label><textarea name="quote" required rows={4} value={form.quote} onChange={ch} className="inp resize-none"/></div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="visible" id="tv" checked={form.visible} onChange={ch} className="w-4 h-4 accent-primary-600"/>
              <label htmlFor="tv" className="text-sm font-medium text-navy">Visible</label>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save'}</button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="text-center py-12 text-gray-400">Loading…</div> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(r => (
            <div key={r.id} className="card p-5">
              <div className="flex items-start gap-3 mb-3">
                <img src={r.photo_url || `https://picsum.photos/seed/${r.id}/80/80`} alt={r.name} className="w-12 h-12 rounded-full object-cover flex-shrink-0"/>
                <div>
                  <div className="font-semibold text-navy text-sm">{r.name}</div>
                  <div className="text-gray-400 text-xs">{r.city}</div>
                  <div className="flex gap-0.5 mt-1">{[1,2,3,4,5].map(i=><span key={i} className={`text-xs ${i<=r.stars?'text-primary-500':'text-gray-200'}`}>★</span>)}</div>
                </div>
              </div>
              <p className="text-gray-500 text-xs italic line-clamp-3 mb-3">"{r.quote}"</p>
              <div className="flex items-center justify-between">
                <span className={`badge text-xs ${r.visible ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-500'}`}>{r.visible ? 'Visible' : 'Hidden'}</span>
                <div className="flex gap-3">
                  <button onClick={() => openEdit(r)} className="text-primary-600 text-xs font-medium hover:text-primary-800">Edit</button>
                  <button onClick={() => del(r.id)}    className="text-red-500 text-xs font-medium hover:text-red-700">Delete</button>
                </div>
              </div>
            </div>
          ))}
          {items.length === 0 && <div className="col-span-3 text-center py-12 text-gray-400">No testimonials yet.</div>}
        </div>
      )}
    </div>
  )
}
