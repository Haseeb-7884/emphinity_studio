import { Link } from 'react-router-dom'

export default function ShopSection() {
  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Knowledge Hub</p>
        <h2 className="section-title">Infinity Studio Ecommerce Shop</h2>
        <p className="text-center text-gray-500 mb-12 max-w-xl mx-auto text-sm leading-relaxed">
          Free guides and resources to help you start and scale your eCommerce business from Pakistan.
        </p>

        <div className="grid md:grid-cols-2 gap-6">

          {/* Article card */}
          <div className="rounded-2xl border border-primary-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200 group">
            <div className="relative h-52 overflow-hidden">
              <img
                src="https://picsum.photos/seed/ebayvsam2/700/400"
                alt="eBay vs Amazon"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary-900/70 to-transparent" />
              <span className="absolute top-4 left-4 bg-primary-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full">
                Featured Guide
              </span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-navy mb-3 leading-snug">
                Why eBay is Easier Than Amazon for Pakistani Sellers
              </h3>
              <p className="text-gray-600 text-sm mb-5 leading-relaxed">
                Discover why thousands of Pakistani entrepreneurs choose eBay over Amazon as their first eCommerce platform and start earning dollars faster.
              </p>
              <Link to="/blog" className="btn-primary text-sm px-6 py-2.5">Read Full Guide</Link>
            </div>
          </div>

          {/* Comparison card */}
          <div className="rounded-2xl border border-primary-100 overflow-hidden shadow-sm bg-gradient-to-br from-primary-50 to-lightblue flex flex-col">
            <div className="px-6 pt-6 pb-2">
              <div className="flex items-center justify-center gap-6 mb-6">
                <div className="text-center">
                  <div className="w-20 h-20 bg-primary-600 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl mb-2 shadow-lg">
                    eBay
                  </div>
                  <span className="text-xs font-semibold text-primary-700">Easier for Pakistanis</span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <div className="text-2xl font-extrabold text-primary-300">VS</div>
                  <div className="w-px h-8 bg-primary-200" />
                </div>
                <div className="text-center">
                  <div className="w-20 h-20 bg-navy rounded-2xl flex items-center justify-center text-white font-extrabold text-sm mb-2 shadow-lg">
                    Amazon
                  </div>
                  <span className="text-xs font-semibold text-gray-400">More complex</span>
                </div>
              </div>
            </div>

            <div className="px-6 pb-2 flex-1">
              <div className="bg-white rounded-xl border border-primary-100 overflow-hidden">
                <div className="grid grid-cols-3 text-xs font-semibold text-gray-400 bg-primary-50 px-4 py-2.5 border-b border-primary-100">
                  <span>Factor</span>
                  <span className="text-primary-600">eBay</span>
                  <span>Amazon</span>
                </div>
                {[
                  ['Account Setup',    '✅ Easy',       '⚠️ Complex'],
                  ['Payment Options',  '✅ Payoneer',   '⚠️ US Bank Req.'],
                  ['Capital Needed',   '✅ Low',        '⚠️ High'],
                  ['Competition',      '✅ Manageable', '⚠️ Very Intense'],
                ].map(([label, ebay, amz]) => (
                  <div key={label} className="grid grid-cols-3 text-sm px-4 py-3 border-b border-primary-50 last:border-0">
                    <span className="text-navy font-medium text-xs">{label}</span>
                    <span className="text-primary-700 font-semibold text-xs">{ebay}</span>
                    <span className="text-gray-500 text-xs">{amz}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6">
              <Link to="/courses" className="btn-primary text-sm px-6 py-2.5 w-full text-center block">
                Start with eBay Today
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}