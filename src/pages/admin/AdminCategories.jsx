import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const EMPTY = { name: '', type: 'both' }
const INP = "w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"

const TYPE_LABELS = {
  both:     { label: 'Courses & Blog',  color: 'bg-primary-50 text-primary-700' },
  courses:  { label: 'Courses Only',    color: 'bg-blue-50 text-blue-700' },
  articles: { label: 'Blog Only',       color: 'bg-purple-50 text-purple-700' },
}

function ConfirmModal({ name, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
        <div className="text-4xl text-center mb-3">🗑️</div>
        <h3 className="font-bold text-navy text-center text-lg mb-2">Delete Category</h3>
        <p className="text-gray-500 text-sm text-center mb-1">Are you sure you want to delete</p>
        <p className="font-bold text-navy text-center mb-6">"{name}"?</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors">Yes, Delete</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminCategories() {
  const [items,      setItems]      = useState([])
  const [form,       setForm]       = useState(EMPTY)
  const [editing,    setEditing]    = useState(null)
  const [showForm,   setShowForm]   = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [loading,    setLoading]    = useState(true)
  const [confirmItem, setConfirmItem] = useState(null)

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('categories').select('*').order('created_at')
    if (data) {
      setItems(data)
      // Broadcast so CoursesPage and BlogPage update instantly
      const names = data.map(c => c.name)
      localStorage.setItem('course_categories', JSON.stringify(data.filter(c => c.type === 'courses' || c.type === 'both').map(c => c.name)))
      localStorage.setItem('article_categories', JSON.stringify(data.filter(c => c.type === 'articles' || c.type === 'both').map(c => c.name)))
      window.dispatchEvent(new CustomEvent('categories_changed', { detail: names }))
    }
    if (error) console.error(error)
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const openNew  = () => { setEditing(null); setForm(EMPTY); setShowForm(true) }
  const openEdit = r => { setEditing(r.id); setForm({ name: r.name, type: r.type }); setShowForm(true) }
  const cancel   = () => { setShowForm(false); setEditing(null); setForm(EMPTY) }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    const payload = { name: form.name.trim(), type: form.type }
    let error
    if (editing) {
      ;({ error } = await supabase.from('categories').update(payload).eq('id', editing))
    } else {
      ;({ error } = await supabase.from('categories').insert(payload))
    }
    if (error) {
      alert(error.message.includes('unique') ? 'Category already exists!' : 'Error: ' + error.message)
    } else {
      await load()
      cancel()
    }
    setSaving(false)
  }

  const doDelete = async () => {
    const { error } = await supabase.from('categories').delete().eq('id', confirmItem.id)
    if (error) alert('Error: ' + error.message)
    else {
      setItems(prev => prev.filter(r => r.id !== confirmItem.id))
      load()
    }
    setConfirmItem(null)
  }

  const coursesCats  = items.filter(c => c.type === 'courses'  || c.type === 'both')
  const articlesCats = items.filter(c => c.type === 'articles' || c.type === 'both')
  const bothCats     = items.filter(c => c.type === 'both')

  return (
    <div>
      {confirmItem && (
        <ConfirmModal
          name={confirmItem.name}
          onConfirm={doDelete}
          onCancel={() => setConfirmItem(null)}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy mb-1">Categories</h1>
          <p className="text-gray-500 text-sm">{items.length} categories — used in courses and blog articles</p>
        </div>
        <button onClick={openNew} className="btn-primary">+ Add Category</button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Courses & Blog', count: bothCats.length,     color: 'bg-primary-50 text-primary-700 border-primary-100' },
          { label: 'Courses Only',   count: coursesCats.length,  color: 'bg-blue-50 text-blue-700 border-blue-100' },
          { label: 'Blog Only',      count: articlesCats.length, color: 'bg-purple-50 text-purple-700 border-purple-100' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl border p-4 text-center ${s.color}`}>
            <div className="text-2xl font-extrabold">{s.count}</div>
            <div className="text-xs font-semibold mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="card p-6 mb-6 border-2 border-primary-100">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? '✏️ Edit' : '➕ New'} Category</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Category Name *</label>
                <input
                  name="name" required
                  value={form.name}
                  onChange={ch}
                  className={INP}
                  placeholder="e.g. Freelancing, SEO, Social Media..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Apply To</label>
                <select name="type" value={form.type} onChange={ch} className={INP}>
                  <option value="both">Courses & Blog Articles</option>
                  <option value="courses">Courses Only</option>
                  <option value="articles">Blog Articles Only</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? '⏳ Saving...' : editing ? '💾 Update' : '➕ Add Category'}
              </button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="text-center py-12 text-gray-400"><div className="text-3xl mb-2">⏳</div>Loading categories...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">📂</div>
          <p className="font-medium">No categories yet.</p>
          <p className="text-sm mt-1">Add your first category above.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 grid grid-cols-12 gap-4">
            <div className="col-span-6 text-xs font-semibold text-gray-500 uppercase">Category Name</div>
            <div className="col-span-3 text-xs font-semibold text-gray-500 uppercase">Applies To</div>
            <div className="col-span-3 text-xs font-semibold text-gray-500 uppercase text-right">Actions</div>
          </div>
          {items.map((r, i) => {
            const t = TYPE_LABELS[r.type] || TYPE_LABELS.both
            return (
              <div key={r.id} className={`grid grid-cols-12 gap-4 px-4 py-4 items-center hover:bg-gray-50 transition-colors ${i !== items.length - 1 ? 'border-b border-gray-100' : ''}`}>
                <div className="col-span-6">
                  <div className="font-semibold text-navy text-sm">{r.name}</div>
                </div>
                <div className="col-span-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${t.color}`}>
                    {t.label}
                  </span>
                </div>
                <div className="col-span-3 text-right">
                  <button onClick={() => openEdit(r)} className="text-primary-600 hover:text-primary-800 text-sm font-semibold mr-3 transition-colors">✏️ Edit</button>
                  <button onClick={() => setConfirmItem(r)} className="text-red-500 hover:text-red-700 text-sm font-semibold transition-colors">🗑️ Delete</button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-4 p-4 bg-primary-50 border border-primary-100 rounded-xl text-sm text-primary-700">
        💡 <strong>Tip:</strong> Categories added here will automatically appear in the course and article dropdowns. Changes reflect instantly.
      </div>
    </div>
  )
}