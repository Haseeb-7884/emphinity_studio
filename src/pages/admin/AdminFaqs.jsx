import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const EMPTY = { question:'', answer:'', order_index:0 }
const INP = "w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.5)' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
        <div className="text-4xl text-center mb-3">🗑️</div>
        <h3 className="font-bold text-navy text-center text-lg mb-2">Delete FAQ</h3>
        <p className="text-gray-500 text-sm text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors">Yes, Delete</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminFaqs() {
  const [items,     setItems]     = useState([])
  const [form,      setForm]      = useState(EMPTY)
  const [editing,   setEditing]   = useState(null)
  const [showForm,  setShowForm]  = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [loading,   setLoading]   = useState(true)
  const [confirmId, setConfirmId] = useState(null)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('faqs').select('*').order('order_index')
    if (data) setItems(data)
    if (error) console.error(error)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const openNew  = () => { setEditing(null); setForm({ ...EMPTY, order_index: items.length + 1 }); setShowForm(true) }
  const openEdit = r => { setEditing(r.id); setForm({ ...r }); setShowForm(true) }
  const cancel   = () => { setShowForm(false); setEditing(null); setForm(EMPTY) }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form, order_index: parseInt(form.order_index) || 0 }
    if (!editing) delete payload.id
    let error
    if (editing) ({ error } = await supabase.from('faqs').update(payload).eq('id', editing))
    else         ({ error } = await supabase.from('faqs').insert(payload))
    if (error) { console.error(error); alert('Error: ' + error.message) }
    else { await load(); cancel() }
    setSaving(false)
  }

  const doDelete = async () => {
    const { error } = await supabase.from('faqs').delete().eq('id', confirmId)
    if (error) alert('Error: ' + error.message)
    else setItems(prev => prev.filter(r => r.id !== confirmId))
    setConfirmId(null)
  }

  return (
    <div>
      {confirmId && (
        <ConfirmModal
          message="Are you sure you want to delete this FAQ? This cannot be undone."
          onConfirm={doDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy mb-1">FAQs</h1>
          <p className="text-gray-500 text-sm">{items.length} question{items.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openNew} className="btn-primary">+ Add FAQ</button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6 border-2 border-primary-100">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? '✏️ Edit' : '➕ New'} FAQ</h2>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Question *</label>
              <input name="question" required value={form.question} onChange={ch} className={INP} placeholder="e.g. Is eBay profitable in Pakistan?"/>
            </div>
            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Answer *</label>
              <textarea name="answer" required rows={5} value={form.answer} onChange={ch} className={INP + ' resize-none'} placeholder="Write a detailed answer..."/>
            </div>
            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Order (lower = first)</label>
              <input type="number" name="order_index" value={form.order_index} onChange={ch} className={INP} style={{ maxWidth:'8rem' }}/>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? '⏳ Saving...' : editing ? '💾 Update FAQ' : '➕ Add FAQ'}
              </button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400"><div className="text-3xl mb-2">⏳</div>Loading FAQs...</div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center text-gray-400">
          <div className="text-5xl mb-3">❓</div>
          <p className="font-medium">No FAQs yet.</p>
          <p className="text-sm mt-1">Add your first FAQ above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map(r => (
            <div key={r.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-6 h-6 bg-primary-50 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">
                      {r.order_index}
                    </span>
                    <div className="font-semibold text-navy text-sm">{r.question}</div>
                  </div>
                  <p className="text-gray-500 text-xs leading-relaxed ml-8 line-clamp-2">{r.answer}</p>
                </div>
                <div className="flex gap-3 flex-shrink-0">
                  <button onClick={() => openEdit(r)} className="text-primary-600 text-sm font-semibold hover:text-primary-800 transition-colors">✏️ Edit</button>
                  <button onClick={() => setConfirmId(r.id)} className="text-red-500 text-sm font-semibold hover:text-red-700 transition-colors">🗑️ Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}