import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const today = () => new Date().toISOString().split('T')[0]
const EMPTY  = { title:'', excerpt:'', content:'', image_url:'', date:today(), category:'eBay', visible:true }
const S = `.lbl{display:block;font-size:.8125rem;font-weight:500;color:#0D1B2A;margin-bottom:.375rem}.inp{width:100%;padding:.625rem .875rem;border:1px solid #dbeafe;border-radius:.75rem;font-size:.875rem;outline:none}.inp:focus{box-shadow:0 0 0 3px rgba(21,101,192,.15);border-color:#93c5fd}`

export default function AdminArticles() {
  const [items,   setItems]   = useState([])
  const [form,    setForm]    = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [show,    setShow]    = useState(false)
  const [saving,  setSaving]  = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const { data } = await supabase.from('articles').select('*').order('date', { ascending:false })
    if (data) setItems(data); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.type==='checkbox' ? e.target.checked : e.target.value }))
  const openNew  = () => { setEditing(null); setForm({ ...EMPTY, date:today() }); setShow(true) }
  const openEdit = r => { setEditing(r.id); setForm({ ...r }); setShow(true) }
  const cancel   = () => { setShow(false); setEditing(null) }

  const save = async e => {
    e.preventDefault(); setSaving(true)
    if (editing) await supabase.from('articles').update(form).eq('id', editing)
    else          await supabase.from('articles').insert(form)
    await load(); cancel(); setSaving(false)
  }

  const del = async id => {
    if (!confirm('Delete this article?')) return
    await supabase.from('articles').delete().eq('id', id); await load()
  }

  return (
    <div>
      <style>{S}</style>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-navy mb-1">Blog Articles</h1><p className="text-gray-500 text-sm">{items.length} articles</p></div>
        <button onClick={openNew} className="btn-primary">+ Add Article</button>
      </div>

      {show && (
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? 'Edit' : 'New'} Article</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2"><label className="lbl">Title *</label><input name="title" required value={form.title} onChange={ch} className="inp"/></div>
              <div>
                <label className="lbl">Category</label>
                <select name="category" value={form.category} onChange={ch} className="inp">
                  {['eBay','Etsy','Amazon','Success Stories','Dropshipping'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="lbl">Date</label><input type="date" name="date" value={form.date} onChange={ch} className="inp"/></div>
              <div className="sm:col-span-2"><label className="lbl">Image URL</label><input name="image_url" value={form.image_url} onChange={ch} className="inp"/></div>
            </div>
            <div><label className="lbl">Excerpt</label><textarea name="excerpt" rows={2} value={form.excerpt} onChange={ch} className="inp resize-none"/></div>
            <div><label className="lbl">Full Content</label><textarea name="content" rows={5} value={form.content} onChange={ch} className="inp resize-none"/></div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="visible" id="av" checked={form.visible} onChange={ch} className="w-4 h-4 accent-primary-600"/>
              <label htmlFor="av" className="text-sm font-medium text-navy">Visible</label>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save Article'}</button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="text-center py-12 text-gray-400">Loading…</div> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Article</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Category</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Date</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Visible</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {items.map(r => (
                <tr key={r.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3"><div className="font-medium text-navy text-sm line-clamp-1">{r.title}</div><div className="text-gray-400 text-xs line-clamp-1">{r.excerpt}</div></td>
                  <td className="px-4 py-3 hidden sm:table-cell"><span className="badge bg-primary-50 text-primary-700">{r.category}</span></td>
                  <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">{r.date}</td>
                  <td className="px-4 py-3 text-center"><span className={`badge ${r.visible ? 'bg-primary-50 text-primary-700' : 'bg-gray-100 text-gray-400'}`}>{r.visible ? 'Yes' : 'No'}</span></td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(r)} className="text-primary-600 hover:text-primary-800 text-sm font-medium mr-3">Edit</button>
                    <button onClick={() => del(r.id)}    className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
                  </td>
                </tr>
              ))}
              {items.length === 0 && <tr><td colSpan={5} className="text-center py-12 text-gray-400">No articles yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
