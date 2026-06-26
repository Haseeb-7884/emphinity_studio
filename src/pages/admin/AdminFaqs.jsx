import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const EMPTY = { question:'', answer:'', order_index:0 }
const S = `.lbl{display:block;font-size:.8125rem;font-weight:500;color:#0D1B2A;margin-bottom:.375rem}.inp{width:100%;padding:.625rem .875rem;border:1px solid #dbeafe;border-radius:.75rem;font-size:.875rem;outline:none}.inp:focus{box-shadow:0 0 0 3px rgba(21,101,192,.15);border-color:#93c5fd}`

export default function AdminFaqs() {
  const [items,   setItems]   = useState([])
  const [form,    setForm]    = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [show,    setShow]    = useState(false)
  const [saving,  setSaving]  = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const { data } = await supabase.from('faqs').select('*').order('order_index')
    if (data) setItems(data); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const openNew  = () => { setEditing(null); setForm({ ...EMPTY, order_index: items.length + 1 }); setShow(true) }
  const openEdit = r => { setEditing(r.id); setForm({ ...r }); setShow(true) }
  const cancel   = () => { setShow(false); setEditing(null) }

  const save = async e => {
    e.preventDefault(); setSaving(true)
    const p = { ...form, order_index: parseInt(form.order_index) || 0 }
    if (editing) await supabase.from('faqs').update(p).eq('id', editing)
    else          await supabase.from('faqs').insert(p)
    await load(); cancel(); setSaving(false)
  }

  const del = async id => {
    if (!confirm('Delete this FAQ?')) return
    await supabase.from('faqs').delete().eq('id', id); await load()
  }

  return (
    <div>
      <style>{S}</style>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-navy mb-1">FAQs</h1><p className="text-gray-500 text-sm">{items.length} questions</p></div>
        <button onClick={openNew} className="btn-primary">+ Add FAQ</button>
      </div>

      {show && (
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? 'Edit' : 'New'} FAQ</h2>
          <form onSubmit={save} className="space-y-4">
            <div><label className="lbl">Question *</label><input name="question" required value={form.question} onChange={ch} className="inp"/></div>
            <div><label className="lbl">Answer *</label><textarea name="answer" required rows={5} value={form.answer} onChange={ch} className="inp resize-none"/></div>
            <div><label className="lbl">Order Index (lower = first)</label><input type="number" name="order_index" value={form.order_index} onChange={ch} className="inp" style={{maxWidth:'8rem'}}/></div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save FAQ'}</button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="text-center py-12 text-gray-400">Loading…</div> : (
        <div className="space-y-3">
          {items.map(r => (
            <div key={r.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-6 h-6 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{r.order_index}</span>
                    <div className="font-semibold text-navy text-sm">{r.question}</div>
                  </div>
                  <p className="text-gray-500 text-xs leading-relaxed ml-8 line-clamp-2">{r.answer}</p>
                </div>
                <div className="flex gap-3 flex-shrink-0">
                  <button onClick={() => openEdit(r)} className="text-primary-600 text-sm font-medium hover:text-primary-800">Edit</button>
                  <button onClick={() => del(r.id)}    className="text-red-500 text-sm font-medium hover:text-red-700">Delete</button>
                </div>
              </div>
            </div>
          ))}
          {items.length === 0 && <div className="card p-8 text-center text-gray-400">No FAQs yet. Add your first one!</div>}
        </div>
      )}
    </div>
  )
}
