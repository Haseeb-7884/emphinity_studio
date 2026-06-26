import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

const DEMO_ARTICLES = [
  { id: 'a1', title: 'How to Start Selling on eBay from Pakistan in 2024', excerpt: 'A complete step-by-step guide for Pakistani sellers looking to start their eBay journey and earn in dollars.', date: '2024-03-15', category: 'eBay Tips', image_url: 'https://picsum.photos/seed/blog1/600/400' },
  { id: 'a2', title: 'Top 10 Product Categories That Sell Best on Etsy',   excerpt: 'Discover which product niches are most profitable on Etsy and how Pakistani sellers can tap into global demand.', date: '2024-03-10', category: 'Etsy Guide', image_url: 'https://picsum.photos/seed/blog2/600/400' },
  { id: 'a3', title: 'Payoneer vs Wise: Best Payment Method for Pakistani eBay Sellers', excerpt: 'A detailed comparison of payment solutions available to Pakistani eCommerce sellers in 2024.', date: '2024-03-05', category: 'Finance', image_url: 'https://picsum.photos/seed/blog3/600/400' },
]

function ArticleCard({ article }) {
  const date = new Date(article.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  return (
    <article className="bg-white rounded-2xl border border-primary-100 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col group">
      <div className="relative h-44 overflow-hidden">
        <img
          src={article.image_url || `https://picsum.photos/seed/${article.id}/600/400`}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-900/30 to-transparent" />
        <span className="absolute top-3 left-3 bg-primary-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
          {article.category}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <p className="text-xs text-gray-400 mb-2.5 flex items-center gap-1.5">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {date}
        </p>
        <h3 className="font-bold text-navy text-sm mb-2.5 line-clamp-2 leading-snug flex-1">{article.title}</h3>
        <p className="text-gray-500 text-xs line-clamp-2 mb-4 leading-relaxed">{article.excerpt}</p>
        <Link
          to="/blog"
          className="text-primary-600 text-xs font-semibold hover:text-primary-800 flex items-center gap-1 group/link w-fit"
        >
          Read More
          <svg className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </article>
  )
}

export default function BlogSection() {
  const { articles } = useSiteData()
  const displayArticles = articles.length > 0 ? articles.slice(0, 3) : DEMO_ARTICLES

  return (
    <section className="py-20 bg-lightblue">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Stay Informed</p>
        <h2 className="section-title">Recent Articles</h2>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto text-sm leading-relaxed">
          Expert insights, tips, and strategies to fuel your eCommerce journey from Pakistan.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayArticles.map(a => <ArticleCard key={a.id} article={a} />)}
        </div>
        <div className="text-center mt-10">
          <Link to="/blog" className="btn-primary px-10 py-3.5">View All Articles</Link>
        </div>
      </div>
    </section>
  )
}