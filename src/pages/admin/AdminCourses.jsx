import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const EMPTY = { title:'', description:'', price:'', duration:'', level:'Beginner', category:'', image_url:'', visible:true }
const INP = "w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"
const DEFAULT_CATS = ['eBay','Etsy','Amazon','Dropshipping']

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.5)' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
        <div className="text-4xl text-center mb-3">🗑️</div>
        <h3 className="font-bold text-navy text-center text-lg mb-2">Delete Course</h3>
        <p className="text-gray-500 text-sm text-center mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors">Yes, Delete</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminCourses() {
  const [courses,    setCourses]    = useState([])
  const [form,       setForm]       = useState(EMPTY)
  const [editing,    setEditing]    = useState(null)
  const [showForm,   setShowForm]   = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [loading,    setLoading]    = useState(true)
  const [confirmId,  setConfirmId]  = useState(null)

  // Dynamic categories — built from existing courses + defaults
  const [categories,    setCategories]    = useState(DEFAULT_CATS)
  const [newCat,        setNewCat]        = useState('')
  const [showCatInput,  setShowCatInput]  = useState(false)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('courses').select('*').order('created_at', { ascending: false })
    if (data) {
      setCourses(data)
      // Build dynamic category list from existing courses
      const dbCats = [...new Set(data.map(c => c.category).filter(Boolean))]
      const merged  = [...new Set([...DEFAULT_CATS, ...dbCats])]
      setCategories(merged)
      // Set default category for new form if empty
      setForm(f => f.category ? f : { ...f, category: merged[0] || 'eBay' })
    }
    if (error) console.error(error)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({
    ...f,
    [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
  }))

  const openNew = () => {
    setEditing(null)
    setForm({ ...EMPTY, category: categories[0] || 'eBay' })
    setShowForm(true)
    window.scrollTo(0, 0)
  }

  const openEdit = c => {
    setEditing(c.id)
    // Only pick editable fields — exclude DB-managed fields
    setForm({
      title:       c.title       || '',
      description: c.description || '',
      price:       c.price       || '',
      duration:    c.duration    || '',
      level:       c.level       || 'Beginner',
      category:    c.category    || categories[0] || 'eBay',
      image_url:   c.image_url   || '',
      visible:     c.visible     ?? true,
    })
    setShowForm(true)
    window.scrollTo(0, 0)
  }

  const cancel = () => { setShowForm(false); setEditing(null); setForm(EMPTY) }

  const addCategory = () => {
    const trimmed = newCat.trim()
    if (!trimmed || categories.includes(trimmed)) { setNewCat(''); setShowCatInput(false); return }
    const updated = [...categories, trimmed]
    setCategories(updated)
    setForm(f => ({ ...f, category: trimmed }))
    setNewCat('')
    setShowCatInput(false)
    // Persist to localStorage so CoursesPage picks it up
    localStorage.setItem('course_categories', JSON.stringify(updated))
    window.dispatchEvent(new CustomEvent('categories_changed', { detail: updated }))
  }

  const save = async e => {
    e.preventDefault()
    setSaving(true)

    // Only send the fields the DB expects — never send id/created_at on insert
    const payload = {
      title:       form.title,
      description: form.description,
      price:       parseFloat(form.price) || 0,
      duration:    form.duration,
      level:       form.level,
      category:    form.category,
      image_url:   form.image_url,
      visible:     form.visible,
    }

    let error
    if (editing) {
      ;({ error } = await supabase.from('courses').update(payload).eq('id', editing))
    } else {
      ;({ error } = await supabase.from('courses').insert(payload))
    }

    if (error) {
      console.error('Save error:', error)
      alert('Error saving course: ' + error.message)
    } else {
      await load()
      cancel()
    }
    setSaving(false)
  }

  const doDelete = async () => {
    const { error } = await supabase.from('courses').delete().eq('id', confirmId)
    if (error) alert('Error: ' + error.message)
    else setCourses(prev => prev.filter(c => c.id !== confirmId))
    setConfirmId(null)
  }

  const toggleVis = async c => {
    const { error } = await supabase.from('courses').update({ visible: !c.visible }).eq('id', c.id)
    if (!error) setCourses(prev => prev.map(r => r.id === c.id ? { ...r, visible: !c.visible } : r))
  }

  return (
    <div>
      {confirmId && (
        <ConfirmModal
          message="Are you sure you want to delete this course? This cannot be undone."
          onConfirm={doDelete}
          onCancel={() => setConfirmId(null)}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy mb-1">Courses</h1>
          <p className="text-gray-500 text-sm">{courses.length} course{courses.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openNew} className="btn-primary">+ Add Course</button>
      </div>

      {/* Category manager */}
      <div className="card p-4 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-navy text-sm">📂 Course Categories</h3>
          <button onClick={() => setShowCatInput(v => !v)}
            className="text-xs font-semibold text-primary-600 hover:text-primary-800 transition-colors">
            + Add Category
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mb-3">
          {categories.map(cat => (
            <span key={cat} className="bg-primary-50 text-primary-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-primary-100">
              {cat}
            </span>
          ))}
        </div>
        {showCatInput && (
          <div className="flex gap-2 mt-2">
            <input
              type="text"
              value={newCat}
              onChange={e => setNewCat(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCategory())}
              placeholder="New category name..."
              className={INP + ' flex-1'}
              autoFocus
            />
            <button onClick={addCategory} className="btn-primary text-xs px-4 py-2">Add</button>
            <button onClick={() => { setShowCatInput(false); setNewCat('') }}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs text-gray-500 hover:bg-gray-50">Cancel</button>
          </div>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <div className="card p-6 mb-6 border-2 border-primary-100">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? '✏️ Edit' : '➕ New'} Course</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Title *</label>
                <input name="title" required value={form.title} onChange={ch} className={INP} placeholder="Course title"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Category</label>
                <select name="category" value={form.category} onChange={ch} className={INP}>
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Price (PKR)</label>
                <input name="price" type="number" value={form.price} onChange={ch} className={INP} placeholder="25000"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Duration</label>
                <input name="duration" value={form.duration} onChange={ch} className={INP} placeholder="8 Weeks"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Level</label>
                <select name="level" value={form.level} onChange={ch} className={INP}>
                  {['Beginner','Intermediate','Advanced'].map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Image URL</label>
                <input name="image_url" value={form.image_url} onChange={ch} className={INP} placeholder="https://..."/>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-navy mb-1.5">Description</label>
                <textarea name="description" rows={3} value={form.description} onChange={ch} className={INP + ' resize-none'} placeholder="Course description..."/>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="visible" id="cv" checked={form.visible} onChange={ch} className="w-4 h-4 accent-primary-600"/>
              <label htmlFor="cv" className="text-sm font-medium text-navy">Visible on site</label>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? '⏳ Saving...' : editing ? '💾 Update Course' : '➕ Add Course'}
              </button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="text-center py-12 text-gray-400"><div className="text-3xl mb-2">⏳</div>Loading courses...</div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Course</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Price</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Visible</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {courses.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">No courses yet. Add your first one!</td></tr>
              ) : courses.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-navy text-sm">{c.title}</div>
                    <div className="text-gray-400 text-xs line-clamp-1 mt-0.5">{c.description}</div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-xs font-semibold bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full">{c.category}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">
                    PKR {Number(c.price).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => toggleVis(c)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto text-sm font-bold transition-colors ${c.visible ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                      {c.visible ? '✓' : '✗'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button onClick={() => openEdit(c)} className="text-primary-600 hover:text-primary-800 text-sm font-semibold mr-3 transition-colors">✏️ Edit</button>
                    <button onClick={() => setConfirmId(c.id)} className="text-red-500 hover:text-red-700 text-sm font-semibold transition-colors">🗑️ Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}