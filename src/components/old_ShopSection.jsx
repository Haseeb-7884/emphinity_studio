import { Link } from 'react-router-dom'

export default function ShopSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Knowledge Hub</p>
        <h2 className="section-title">Infinity Studio Ecommerce Shop</h2>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto">
          Free guides and resources to help you start and scale your eCommerce business.
        </p>
        <div className="grid md:grid-cols-2 gap-6">

          {/* Article card */}
          <div className="card overflow-hidden group">
            <div className="relative h-52 overflow-hidden">
              <img src="https://picsum.photos/seed/ebayvsam2/700/400" alt="eBay vs Amazon"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
              <div className="absolute inset-0 bg-gradient-to-t from-primary-800/60 to-transparent"/>
              <span className="absolute top-4 left-4 badge bg-primary-600 text-white">Featured Guide</span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-navy mb-3 leading-snug">
                Why eBay is Easier Than Amazon for Pakistani Sellers
              </h3>
              <p className="text-gray-600 text-sm mb-5 leading-relaxed">
                Discover why thousands of Pakistani entrepreneurs choose eBay over Amazon as their first eCommerce platform.
              </p>
              <Link to="/blog" className="btn-primary">Read Full Guide</Link>
            </div>
          </div>

          {/* Comparison card */}
          <div className="card overflow-hidden bg-gradient-to-br from-primary-50 to-lightblue p-8 flex flex-col">
            <div className="flex items-center justify-center gap-8 mb-6">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl mb-2 shadow-lg">eBay</div>
                <span className="text-sm font-semibold text-primary-700">Easier for Pakistanis</span>
              </div>
              <div className="text-3xl font-bold text-primary-300">VS</div>
              <div className="text-center">
                <div className="w-20 h-20 bg-navy rounded-2xl flex items-center justify-center text-white font-bold text-base mb-2 shadow-lg">Amazon</div>
                <span className="text-sm font-semibold text-gray-400">More complex</span>
              </div>
            </div>
            <div className="space-y-3 flex-1">
              {[
                ['Account Setup',   '✅ Easy',      '⚠️ Complex'],
                ['Payment Options', '✅ Payoneer',  '⚠️ US Bank Required'],
                ['Capital Needed',  '✅ Low',       '⚠️ High Investment'],
                ['Competition',     '✅ Manageable','⚠️ Very Intense'],
              ].map(([label, ebay, amz]) => (
                <div key={label} className="flex items-center gap-3 text-sm">
                  <span className="w-36 text-navy font-medium">{label}</span>
                  <span className="flex-1 text-primary-700 font-medium">{ebay}</span>
                  <span className="flex-1 text-gray-500">{amz}</span>
                </div>
              ))}
            </div>
            <Link to="/courses" className="btn-primary mt-6">Start with eBay</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
