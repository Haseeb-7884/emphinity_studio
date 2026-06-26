import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

function Item({ faq, open, onToggle }) {
  return (
    <div className="border border-primary-100 rounded-xl overflow-hidden">
      <button onClick={onToggle}
        className="w-full flex items-center justify-between px-6 py-4 text-left bg-white hover:bg-primary-50 transition-colors duration-150">
        <span className="font-semibold text-navy pr-4">{faq.question}</span>
        <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${open ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-600'}`}>
          <svg className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7"/>
          </svg>
        </span>
      </button>
      <div className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-6 py-4 bg-primary-50 text-gray-600 text-sm leading-relaxed border-t border-primary-100">
          {faq.answer}
        </div>
      </div>
    </div>
  )
}

export default function FaqSection() {
  const { faqs } = useSiteData()
  const [open, setOpen] = useState(0)
  return (
    <section className="py-20 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Got Questions?</p>
        <h2 className="section-title">Frequently Asked Questions</h2>
        <p className="text-center text-gray-500 mb-12">
          Everything you need to know before starting your eCommerce journey with Infinity Studio.
        </p>
        <div className="space-y-3 mb-10">
          {faqs.map((faq, i) => (
            <Item key={faq.id} faq={faq} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)}/>
          ))}
        </div>
        <div className="text-center">
          <p className="text-gray-500 mb-4">Still have questions? We'd love to help!</p>
          <Link to="/contact" className="btn-primary px-8 py-3.5">Ask More Questions</Link>
        </div>
      </div>
    </section>
  )
}
