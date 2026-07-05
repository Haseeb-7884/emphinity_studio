import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const today = () => new Date().toISOString().split('T')[0]
const EMPTY  = { title:'', excerpt:'', content:'', image_url:'', date:today(), category:'eBay', visible:true }
const INP = "w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"

const CATEGORY_COLORS = {
  'eBay':            'bg-blue-50 text-blue-700',
  'Etsy':            'bg-purple-50 text-purple-700',
  'Amazon':          'bg-orange-50 text-orange-700',
  'Success Stories': 'bg-green-50 text-green-700',
  'Dropshipping':    'bg-yellow-50 text-yellow-700',
  'Finance':         'bg-red-50 text-red-700',
}

function ConfirmModal({ onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background:'rgba(0,0,0,0.5)' }}>
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full">
        <div className="text-4xl text-center mb-3">🗑️</div>
        <h3 className="font-bold text-navy text-center text-lg mb-2">Delete Article</h3>
        <p className="text-gray-500 text-sm text-center mb-6">Are you sure you want to delete this article? This cannot be undone.</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors">Yes, Delete</button>
        </div>
      </div>
    </div>
  )
}

function ArticleCard({ article, onEdit, onDelete }) {
  const catColor = CATEGORY_COLORS[article.category] || 'bg-gray-100 text-gray-600'
  const date = new Date(article.date).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' })

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 hover:shadow-md transition-all duration-200 flex gap-4">
      {/* Image */}
      <div className="flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-primary-50">
        <img
          src={article.image_url || `https://picsum.photos/seed/${article.id}/200/200`}
          alt={article.title}
          className="w-full h-full object-cover"
          onError={e => { e.target.src = `https://picsum.photos/seed/${article.id}/200/200` }}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3 mb-1.5">
          <h3 className="font-bold text-navy text-sm leading-snug line-clamp-1 flex-1">{article.title}</h3>
          {/* Visible badge */}
          <span className={`flex-shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full ${article.visible ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-500'}`}>
            {article.visible ? '👁 Visible' : '🙈 Hidden'}
          </span>
        </div>

        <p className="text-gray-400 text-xs line-clamp-2 mb-3 leading-relaxed">{article.excerpt}</p>

        <div className="flex items-center justify-between gap-3">
          {/* Meta */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${catColor}`}>
              {article.category}
            </span>
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              {date}
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => onEdit(article)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-600 hover:bg-primary-50 transition-colors"
            >
              ✏️ Edit
            </button>
            <button
              onClick={() => onDelete(article.id)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors"
            >
              🗑️ Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function AdminArticles() {
  const [items,     setItems]     = useState([])
  const [form,      setForm]      = useState(EMPTY)
  const [editing,   setEditing]   = useState(null)
  const [showForm,  setShowForm]  = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [loading,   setLoading]   = useState(true)
  const [confirmId, setConfirmId] = useState(null)
  const [search,    setSearch]    = useState('')
  const [filter,    setFilter]    = useState('All')

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('articles').select('*').order('date', { ascending: false })
    if (data) setItems(data)
    if (error) console.error(error)
    setLoading(false)
  }
  useEffect(() => { load() }, [])

  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const openNew  = () => { setEditing(null); setForm({ ...EMPTY, date: today() }); setShowForm(true); window.scrollTo(0,0) }
  const openEdit = r => { setEditing(r.id); setForm({ ...r }); setShowForm(true); window.scrollTo(0,0) }
  const cancel   = () => { setShowForm(false); setEditing(null); setForm(EMPTY) }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    const payload = { ...form }
    if (!editing) delete payload.id
    let error
    if (editing) ({ error } = await supabase.from('articles').update(payload).eq('id', editing))
    else         ({ error } = await supabase.from('articles').insert(payload))
    if (error) { console.error(error); alert('Error: ' + error.message) }
    else { await load(); cancel() }
    setSaving(false)
  }

  const doDelete = async () => {
    const { error } = await supabase.from('articles').delete().eq('id', confirmId)
    if (error) alert('Error: ' + error.message)
    else setItems(prev => prev.filter(r => r.id !== confirmId))
    setConfirmId(null)
  }

  // Filter + search
  const categories = ['All', ...Object.keys(CATEGORY_COLORS)]
  const filtered = items.filter(a => {
    const matchCat    = filter === 'All' || a.category === filter
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || (a.excerpt || '').toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  return (
    <div>
      {confirmId && <ConfirmModal onConfirm={doDelete} onCancel={() => setConfirmId(null)} />}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy mb-1">Blog Articles</h1>
          <p className="text-gray-500 text-sm">{items.length} article{items.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={openNew} className="btn-primary">+ Add Article</button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-white border-2 border-primary-100 rounded-2xl p-6 mb-6 shadow-sm">
          <h2 className="text-lg font-bold text-navy mb-5">{editing ? '✏️ Edit' : '➕ New'} Article</h2>
          <form onSubmit={save} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-navy mb-1.5">Title *</label>
                <input name="title" required value={form.title} onChange={ch} className={INP} placeholder="Article title"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Category</label>
                <select name="category" value={form.category} onChange={ch} className={INP}>
                  {Object.keys(CATEGORY_COLORS).map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-navy mb-1.5">Date</label>
                <input type="date" name="date" value={form.date} onChange={ch} className={INP}/>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-navy mb-1.5">Image URL</label>
                <input name="image_url" value={form.image_url} onChange={ch} className={INP} placeholder="https://..."/>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-navy mb-1.5">Excerpt</label>
                <textarea name="excerpt" rows={2} value={form.excerpt} onChange={ch} className={INP + ' resize-none'} placeholder="Short preview shown in the blog list..."/>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-navy mb-1.5">Full Content</label>
                <textarea name="content" rows={6} value={form.content} onChange={ch} className={INP + ' resize-none'} placeholder="Full article content..."/>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" name="visible" id="av" checked={form.visible} onChange={ch} className="w-4 h-4 accent-primary-600"/>
              <label htmlFor="av" className="text-sm font-medium text-navy">Visible on website</label>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary">
                {saving ? '⏳ Saving...' : editing ? '💾 Update Article' : '➕ Add Article'}
              </button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search + filter bar */}
      {!showForm && (
        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <input
            type="text"
            placeholder="🔍 Search articles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
          <div className="flex gap-2 flex-wrap">
            {categories.map(c => (
              <button key={c} onClick={() => setFilter(c)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${filter === c ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Articles list */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">
          <div className="text-3xl mb-2">⏳</div>Loading articles...
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">📝</div>
          <p className="font-medium">{search || filter !== 'All' ? 'No articles match your search.' : 'No articles yet.'}</p>
          {!search && filter === 'All' && <p className="text-sm mt-1">Click "+ Add Article" to create your first one.</p>}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(a => (
            <ArticleCard
              key={a.id}
              article={a}
              onEdit={openEdit}
              onDelete={setConfirmId}
            />
          ))}
        </div>
      )}
    </div>
  )
}