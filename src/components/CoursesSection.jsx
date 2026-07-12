import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'
import CourseCard from './CourseCard.jsx'

const DEMO_COURSES = [
  { id: 'ebc',  title: 'eBay Business Course (EBC)',     description: 'Complete A–Z guide to building a profitable eBay business from Pakistan. Learn product research, listing optimization & more.',  category: 'eBay Training',  level: 'Beginner',     duration: '8 Weeks',  price: 25000 },
  { id: 'etp',  title: 'Etsy Training Program (ETP)',    description: 'Master selling handmade and digital products on Etsy. Covers shop setup, SEO, pricing strategies and scaling.',                  category: 'Etsy Training',  level: 'Beginner',     duration: '6 Weeks',  price: 20000 },
  { id: 'eabc', title: 'eBay Australia Boot Camp',       description: 'Specialized training for the Australian eBay market. High demand, low competition — perfect for Pakistani sellers.',              category: 'eBay Training',  level: 'Intermediate', duration: '4 Weeks',  price: 18000 },
  { id: 'afba', title: 'Amazon FBA Masterclass',         description: 'Step-by-step Amazon FBA guide for Pakistani sellers. Product sourcing, PPC advertising, and account management covered.',         category: 'Amazon',         level: 'Intermediate', duration: '10 Weeks', price: 35000 },
  { id: 'eas',  title: 'Etsy Advanced Sellers Program',  description: 'Take your Etsy shop to 6 figures. Advanced SEO tactics, paid ads, wholesale strategies and automation systems.',                  category: 'Etsy Training',  level: 'Advanced',     duration: '5 Weeks',  price: 22000 },
  { id: 'drop', title: 'Dropshipping Masterclass',       description: 'Build a dropshipping business without holding inventory. Learn product selection, supplier management and order fulfillment.',     category: 'Dropshipping',   level: 'Beginner',     duration: '7 Weeks',  price: 15000 },
]

export default function CoursesSection() {
  const { courses } = useSiteData()
  const [tab, setTab] = useState('upcoming')
  const displayCourses = courses.length > 0 ? courses.slice(0, 6) : DEMO_COURSES

  return (
    <section className="py-20 bg-lightblue" id="trainings">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Live Virtual Classroom</p>
        <h2 className="section-title">Online Zoom-Based Trainings</h2>
        <p className="text-center text-gray-500 mb-8 max-w-xl mx-auto text-sm leading-relaxed">
          Learn from Pakistan's best eCommerce trainers via interactive live Zoom sessions. All classes are recorded for reference.
        </p>

        {/* Tab switcher */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex bg-white rounded-full p-1 shadow-sm border border-primary-100">
            {['upcoming', 'past'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-7 py-2.5 rounded-full text-sm font-semibold capitalize transition-all duration-200 ${
                  tab === t ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-500 hover:text-primary-600'
                }`}>
                {t === 'upcoming' ? 'Upcoming' : 'Past'} Courses
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayCourses.map(c => <CourseCard key={c.id} course={c}/>)}
        </div>

        <div className="text-center mt-10">
          <Link to="/courses" className="btn-primary px-10 py-3.5">View All Courses</Link>
        </div>
      </div>
    </section>
  )
}