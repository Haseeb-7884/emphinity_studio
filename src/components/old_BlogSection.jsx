import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

function ArticleCard({ article }) {
  const date = new Date(article.date).toLocaleDateString('en-US',{ year:'numeric', month:'long', day:'numeric' })
  return (
    <article className="card overflow-hidden group flex flex-col">
      <div className="relative h-44 overflow-hidden">
        <img src={article.image_url || `https://picsum.photos/seed/${article.id}/600/400`}
          alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
        <span className="absolute top-3 left-3 badge bg-primary-600 text-white">{article.category}</span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs text-gray-400 mb-2">{date}</p>
        <h3 className="font-bold text-navy text-base mb-2 line-clamp-2 leading-snug flex-1">{article.title}</h3>
        <p className="text-gray-500 text-sm line-clamp-2 mb-4">{article.excerpt}</p>
        <Link to="/blog" className="text-primary-600 text-sm font-semibold hover:text-primary-800 flex items-center gap-1 group/link">
          Read More
          <svg className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
          </svg>
        </Link>
      </div>
    </article>
  )
}

export default function BlogSection() {
  const { articles } = useSiteData()
  return (
    <section className="py-20 bg-lightblue">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Stay Informed</p>
        <h2 className="section-title">Recent Articles</h2>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto">
          Expert insights, tips, and strategies to fuel your eCommerce journey from Pakistan.
        </p>
        {articles.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.slice(0, 3).map(a => <ArticleCard key={a.id} article={a}/>)}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-400"><div className="text-5xl mb-4">📝</div><p>No articles yet.</p></div>
        )}
        <div className="text-center mt-10">
          <Link to="/blog" className="btn-primary px-10 py-4">View All Articles</Link>
        </div>
      </div>
    </section>
  )
}
