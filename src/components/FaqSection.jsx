import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

const DEMO_FAQS = [
  { id: 'f1', question: 'Is eBay profitable in Pakistan?',                        answer: 'Absolutely. Thousands of Pakistanis are earning between $500–$10,000/month on eBay by selling to UK, US, and Australian buyers. With Payoneer, you can receive payments directly to your Pakistani bank account.' },
  { id: 'f2', question: 'Can I sell from Pakistan to the UK and US?',              answer: 'Yes! eBay allows Pakistani sellers to list products and ship internationally. Many of our students use dropshipping models, meaning they never hold inventory and items ship directly from suppliers to buyers.' },
  { id: 'f3', question: 'What courses does Infinity Studio offer?',                answer: 'We offer eBay Business Course (EBC), Etsy Training Program (ETP), eBay Australia Boot Camp, Amazon FBA Masterclass, Etsy Advanced Sellers, and Dropshipping Masterclass. All courses are live Zoom-based with recorded replays.' },
  { id: 'f4', question: 'How are classes conducted?',                              answer: 'All training sessions are conducted live via Zoom video conferencing. Classes are interactive — you can ask questions in real-time. Every session is recorded and uploaded to a private portal so you can review at your own pace.' },
  { id: 'f5', question: 'Is eBay selling risky for Pakistanis?',                  answer: 'Like any business, there are risks, but our training specifically prepares you to avoid common mistakes. We teach risk management, account health maintenance, and safe selling practices so you can build a sustainable long-term business.' },
  { id: 'f6', question: 'What support is provided after the course?',              answer: 'You get lifetime access to our private WhatsApp and Facebook community, weekly Q&A sessions, ongoing mentorship from top sellers, and priority support whenever you encounter issues with your store.' },
]

function Item({ faq, open, onToggle }) {
  return (
    <div className="border border-primary-100 rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-6 py-4 text-left bg-white hover:bg-primary-50 transition-colors duration-150"
      >
        <span className="font-semibold text-navy text-sm pr-4">{faq.question}</span>
        <span className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${open ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-600'}`}>
          <svg className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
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
  const displayFaqs = faqs.length > 0 ? faqs : DEMO_FAQS

  return (
    <section className="py-20 bg-lightblue">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Got Questions?</p>
        <h2 className="section-title">Frequently Asked Questions</h2>
        <p className="text-center text-gray-500 mb-12 text-sm leading-relaxed">
          Everything you need to know before starting your eCommerce journey with Infinity Studio.
        </p>
        <div className="space-y-3 mb-10">
          {displayFaqs.map((faq, i) => (
            <Item key={faq.id} faq={faq} open={open === i} onToggle={() => setOpen(open === i ? -1 : i)} />
          ))}
        </div>
        <div className="text-center">
          <p className="text-gray-500 mb-4 text-sm">Still have questions? We'd love to help!</p>
          <Link to="/contact" className="btn-primary px-8 py-3">Ask More Questions</Link>
        </div>
      </div>
    </section>
  )
}