import { useSiteData } from '../contexts/SiteDataContext.jsx'

const OUTLETS = ['ARY News','Geo TV','Express Tribune','Dawn Media','Dunya News','Samaa TV','Business Recorder','The News']

export default function AsSeenOn() {
  const { sectionVisibility } = useSiteData()
  if (sectionVisibility.as_seen_on === false) return null
  return (
    <section className="py-14 bg-lightblue border-y border-primary-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-center text-xs font-semibold text-gray-400 uppercase tracking-widest mb-8">As Seen On</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
          {OUTLETS.map(o => (
            <div key={o} className="bg-white border border-primary-100 rounded-xl h-14 flex items-center justify-center px-2 hover:border-primary-300 hover:shadow-sm transition-all duration-150">
              <span className="text-gray-400 font-semibold text-xs text-center leading-tight">{o}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
