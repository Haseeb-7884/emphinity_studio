import { useState } from 'react'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

const CATS = ['All','eBay','Etsy','Amazon','Success Stories','Dropshipping']

function ArticleCard({ article }) {
  const date = new Date(article.date).toLocaleDateString('en-US',{ year:'numeric', month:'long', day:'numeric' })
  return (
    <article className="card overflow-hidden group flex flex-col">
      <div className="relative h-52 overflow-hidden">
        <img src={article.image_url || `https://picsum.photos/seed/${article.id}/600/400`}
          alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
        <span className="absolute top-3 left-3 badge bg-primary-600 text-white">{article.category}</span>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <p className="text-xs text-gray-400 mb-2">{date}</p>
        <h2 className="text-xl font-bold text-navy mb-3 line-clamp-2 leading-snug">{article.title}</h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-5 flex-1 line-clamp-3">{article.excerpt}</p>
        <button className="text-primary-600 font-semibold text-sm flex items-center gap-1 hover:text-primary-800 group/link">
          Read Full Article
          <svg className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
    </article>
  )
}

export default function BlogPage() {
  const { articles } = useSiteData()
  const [cat, setCat]       = useState('All')
  const [search, setSearch] = useState('')

  const filtered = articles.filter(a =>
    (cat === 'All' || a.category === cat) &&
    (!search || a.title.toLowerCase().includes(search.toLowerCase()) || (a.excerpt || '').toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="pt-20">
      <div className="bg-gradient-dark text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-primary-400 font-semibold text-sm uppercase tracking-widest mb-3">Knowledge Center</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Blog &amp; Articles</h1>
          <p className="text-blue-200 text-lg max-w-xl mx-auto">Expert insights, tutorials, and success stories for Pakistani eCommerce sellers.</p>
        </div>
      </div>

      <div className="bg-white py-6 shadow-sm sticky top-[72px] z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative flex-1 max-w-xs">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            <input type="text" placeholder="Search articles..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-primary-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary-300"/>
          </div>
          <div className="flex gap-2 flex-wrap">
            {CATS.map(c => (
              <button key={c} onClick={() => setCat(c)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${cat === c ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-700 hover:bg-primary-100'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {filtered.length > 0 ? (
          <>
            <p className="text-sm text-gray-400 mb-6">{filtered.length} article{filtered.length !== 1 ? 's' : ''} found</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(a => <ArticleCard key={a.id} article={a}/>)}
            </div>
          </>
        ) : (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">📰</div>
            <p className="text-lg font-medium mb-2">No articles found</p>
            <p className="text-sm">Try adjusting your search or category.</p>
          </div>
        )}
      </div>
    </div>
  )
}
