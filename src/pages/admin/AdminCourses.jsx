import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase.js'

const EMPTY = { title:'', description:'', price:'', duration:'', level:'Beginner', category:'', image_url:'', visible:true }
const INP = "w-full px-4 py-2.5 border border-primary-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"


// Resize + compress image in the browser (max 1200px wide, JPEG 0.82)
function compressImage(file, maxW = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = ev => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width)
        const canvas = document.createElement('canvas')
        canvas.width  = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Compression failed')), 'image/jpeg', quality)
      }
      img.src = ev.target.result
    }
    reader.readAsDataURL(file)
  })
}

const blobToDataUrl = blob => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(r.result)
  r.onerror = reject
  r.readAsDataURL(blob)
})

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
  const [categories, setCategories] = useState([])
  const [form,       setForm]       = useState(EMPTY)
  const [editing,    setEditing]    = useState(null)
  const [showForm,   setShowForm]   = useState(false)
  const [saving,     setSaving]     = useState(false)
  const [loading,    setLoading]    = useState(true)
  const [confirmId,  setConfirmId]  = useState(null)
  const [uploading,  setUploading]  = useState(false)
  const [uploadErr,  setUploadErr]  = useState('')

  const handleImageUpload = async e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadErr('')
    if (!file.type.startsWith('image/')) { setUploadErr('Please select an image file'); return }
    if (file.size > 10 * 1024 * 1024)   { setUploadErr('Image must be under 10MB'); return }
    setUploading(true)
    try {
      const blob = await compressImage(file)
      const path = `courses/course_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`
      const { error } = await supabase.storage.from('site-assets').upload(path, blob, { contentType: 'image/jpeg', upsert: true })
      if (!error) {
        const { data } = supabase.storage.from('site-assets').getPublicUrl(path)
        setForm(f => ({ ...f, image_url: data.publicUrl }))
      } else {
        // Storage bucket missing / not permitted -> store compressed image directly
        console.warn('Storage upload failed, using inline image:', error.message)
        const dataUrl = await blobToDataUrl(blob)
        setForm(f => ({ ...f, image_url: dataUrl }))
      }
    } catch (err) {
      console.error(err)
      setUploadErr('Upload failed. Try another image.')
    }
    setUploading(false)
  }

  const loadCategories = async () => {
    const { data } = await supabase.from('categories').select('*').in('type', ['courses','both']).order('created_at')
    if (data) setCategories(data.map(c => c.name))
  }

  const load = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('courses').select('*').order('created_at', { ascending: false })
    if (data) setCourses(data)
    if (error) console.error(error)
    setLoading(false)
  }

  useEffect(() => {
    load()
    loadCategories()
    // Listen for category changes
    window.addEventListener('categories_changed', loadCategories)
    return () => window.removeEventListener('categories_changed', loadCategories)
  }, [])

  const ch = e => setForm(f => ({ ...f, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))

  const openNew = () => {
    setEditing(null)
    setForm({ ...EMPTY, category: categories[0] || '' })
    setShowForm(true)
    window.scrollTo(0, 0)
  }

  const openEdit = c => {
    setEditing(c.id)
    setForm({
      title: c.title || '', description: c.description || '',
      price: c.price || '', duration: c.duration || '',
      level: c.level || 'Beginner', category: c.category || categories[0] || '',
      image_url: c.image_url || '', visible: c.visible ?? true,
    })
    setShowForm(true)
    window.scrollTo(0, 0)
  }

  const cancel = () => { setShowForm(false); setEditing(null); setForm(EMPTY); setUploadErr('') }

  const save = async e => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      title: form.title, description: form.description,
      price: parseFloat(form.price) || 0, duration: form.duration,
      level: form.level, category: form.category,
      image_url: form.image_url, visible: form.visible,
    }
    let error
    if (editing) ({ error } = await supabase.from('courses').update(payload).eq('id', editing))
    else         ({ error } = await supabase.from('courses').insert(payload))
    if (error) { console.error(error); alert('Error: ' + error.message) }
    else { await load(); cancel() }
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
      {confirmId && <ConfirmModal message="Are you sure you want to delete this course?" onConfirm={doDelete} onCancel={() => setConfirmId(null)} />}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-navy mb-1">Courses</h1>
          <p className="text-gray-500 text-sm">{courses.length} course{courses.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="flex gap-3">
          <a href="/admin/categories" className="px-4 py-2.5 rounded-full border border-primary-200 text-sm font-semibold text-primary-600 hover:bg-primary-50 transition-colors">
            📂 Manage Categories
          </a>
          <button onClick={openNew} className="btn-primary">+ Add Course</button>
        </div>
      </div>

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
                  {categories.length === 0
                    ? <option value="">No categories — add from Categories page</option>
                    : categories.map(c => <option key={c} value={c}>{c}</option>)
                  }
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
                <label className="block text-sm font-medium text-navy mb-1.5">Course Image</label>
                <div className="flex items-center gap-3">
                  {form.image_url ? (
                    <img src={form.image_url} alt="Course" className="w-20 h-14 object-cover rounded-lg border border-primary-100 flex-shrink-0"/>
                  ) : (
                    <div className="w-20 h-14 rounded-lg border border-dashed border-primary-200 flex items-center justify-center text-gray-400 text-xl flex-shrink-0">🖼️</div>
                  )}
                  <div className="flex flex-col gap-1.5">
                    <label className={`px-4 py-2 rounded-xl border border-primary-200 text-sm font-semibold text-primary-600 hover:bg-primary-50 transition-colors cursor-pointer text-center ${uploading ? 'opacity-60 pointer-events-none' : ''}`}>
                      {uploading ? '⏳ Uploading...' : form.image_url ? '🔄 Change Image' : '📤 Upload Image'}
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden"/>
                    </label>
                    {form.image_url && !uploading && (
                      <button type="button" onClick={() => setForm(f => ({ ...f, image_url: '' }))} className="text-xs text-red-500 hover:text-red-700 font-medium">Remove</button>
                    )}
                  </div>
                </div>
                {uploadErr && <p className="text-xs text-red-500 mt-1.5">{uploadErr}</p>}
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
              <button type="submit" disabled={saving || uploading} className="btn-primary">
                {saving ? '⏳ Saving...' : editing ? '💾 Update Course' : '➕ Add Course'}
              </button>
              <button type="button" onClick={cancel} className="px-5 py-2.5 rounded-full border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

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
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">No courses yet.</td></tr>
              ) : courses.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium text-navy text-sm">{c.title}</div>
                    <div className="text-gray-400 text-xs line-clamp-1 mt-0.5">{c.description}</div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-xs font-semibold bg-primary-50 text-primary-700 px-2.5 py-1 rounded-full">{c.category}</span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">PKR {Number(c.price).toLocaleString()}</td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => toggleVis(c)} className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto text-sm font-bold transition-colors ${c.visible ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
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