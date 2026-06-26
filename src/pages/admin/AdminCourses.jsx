import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const EMPTY = { title:'', description:'', price:'', duration:'', level:'Beginner', category:'eBay', image_url:'', visible:true }

const S = `
  .lbl { display:block; font-size:.8125rem; font-weight:500; color:#0D1B2A; margin-bottom:.375rem }
  .inp { width:100%; padding:.625rem .875rem; border:1px solid #dbeafe; border-radius:.75rem; font-size:.875rem; outline:none }
  .inp:focus { box-shadow:0 0 0 3px rgba(21,101,192,.15); border-color:#93c5fd }
`

export default function AdminCourses() {
  const [courses, setCourses] = useState([])
  const [form,    setForm]    = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [show,    setShow]    = useState(false)
  const [saving,  setSaving]  = useState(false)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    const { data } = await supabase.from('courses').select('*').order('created_at', { ascending:false })
    if (data) setCourses(data); setLoading(false)
  }
  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const openNew  = () => { setEditing(null); setForm(EMPTY); setShow(true) }
  const openEdit = c => { setEditing(c.id); setForm({ ...c }); setShow(true) }
  const cancel   = () => { setShow(false); setEditing(null) }

  const save = async e => {
    e.preventDefault(); setSaving(true)
    const p = { ...form, price: parseFloat(form.price) || 0 }
    if (editing) await supabase.from('courses').update(p).eq('id', editing)
    else          await supabase.from('courses').insert(p)
    await load(); cancel(); setSaving(false)
  }

  const del = async id => {
    if (!confirm('Delete this course?')) return
    await supabase.from('courses').delete().eq('id', id); await load()
  }

  const toggleVis = async c => {
    await supabase.from('courses').update({ visible: !c.visible }).eq('id', c.id); await load()
  }

  return (
    <div>
      <style>{S}</style>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="text-2xl font-bold text-navy mb-1">Courses</h1><p className="text-gray-500 text-sm">{courses.length} courses</p></div>
        <button onClick={openNew} className="btn-primary">+ Add Course</button>
      </div>

      {show && (
        <div className="card p-6 mb-6">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? 'Edit' : 'New'} Course</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="lbl">Title *</label><input name="title" required value={form.title} onChange={ch} className="inp" placeholder="Course title"/></div>
              <div>
                <label className="lbl">Category</label>
                <select name="category" value={form.category} onChange={ch} className="inp">
                  {['eBay','Etsy','Amazon','Dropshipping'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="lbl">Price (PKR)</label><input name="price" type="number" value={form.price} onChange={ch} className="inp" placeholder="25000"/></div>
              <div><label className="lbl">Duration</label><input name="duration" value={form.duration} onChange={ch} className="inp" placeholder="8 Weeks"/></div>
              <div>
                <label className="lbl">Level</label>
                <select name="level" value={form.level} onChange={ch} className="inp">
                  {['Beginner','Intermediate','Advanced'].map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div><label className="lbl">Image URL</label><input name="image_url" value={form.image_url} onChange={ch} className="inp" placeholder="https://..."/></div>
            </div>
            <div><label className="lbl">Description</label><textarea name="description" rows={3} value={form.description} onChange={ch} className="inp resize-none"/></div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="visible" id="cv" checked={form.visible} onChange={ch} className="w-4 h-4 accent-primary-600"/>
              <label htmlFor="cv" className="text-sm font-medium text-navy">Visible on site</label>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving…' : 'Save Course'}</button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div className="text-center py-12 text-gray-400">Loading…</div> : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead><tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Course</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Category</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Price</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Visible</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">
              {courses.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3"><div className="font-medium text-navy text-sm">{c.title}</div><div className="text-gray-400 text-xs line-clamp-1 mt-0.5">{c.description}</div></td>
                  <td className="px-4 py-3 hidden md:table-cell"><span className="badge bg-primary-50 text-primary-700">{c.category}</span></td>
                  <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">PKR {Number(c.price).toLocaleString()}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => toggleVis(c)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto text-sm font-bold ${c.visible ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-400'}`}>
                      {c.visible ? '✓' : '✗'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(c)} className="text-primary-600 hover:text-primary-800 text-sm font-medium mr-3">Edit</button>
                    <button onClick={() => del(c.id)}    className="text-red-500 hover:text-red-700 text-sm font-medium">Delete</button>
                  </td>
                </tr>
              ))}
              {courses.length === 0 && <tr><td colSpan={5} className="text-center py-12 text-gray-400">No courses yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
