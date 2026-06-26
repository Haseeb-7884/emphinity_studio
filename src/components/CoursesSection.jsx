import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'

function CourseCard({ course }) {
  const levelColor = {
    Beginner:     'bg-green-50 text-green-700 border-green-200',
    Intermediate: 'bg-amber-50 text-amber-700 border-amber-200',
    Advanced:     'bg-red-50 text-red-700 border-red-200',
  }[course.level] || 'bg-primary-50 text-primary-700 border-primary-200'

  return (
    <div className="bg-white rounded-2xl border border-primary-100 overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col group">
      <div className="relative h-44 overflow-hidden">
        <img
          src={course.image_url || `https://picsum.photos/seed/${course.id}course/600/300`}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-900/50 to-transparent" />
        <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full border ${levelColor} bg-white`}>
          {course.level || 'All Levels'}
        </span>
      </div>
      <div className="p-5 flex flex-col flex-1">
        <span className="text-xs font-semibold text-primary-500 uppercase tracking-wider mb-1.5">
          {course.category || 'eBay Training'}
        </span>
        <h3 className="font-bold text-navy text-base mb-2 leading-snug flex-1">{course.title}</h3>
        <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">{course.description}</p>
        <div className="flex items-center justify-between text-xs text-gray-400 mb-4 pt-3 border-t border-primary-50">
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {course.duration || '8 Weeks'}
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Live Zoom
          </span>
          <span className="font-bold text-primary-600 text-sm">
            PKR {Number(course.price || 0).toLocaleString()}
          </span>
        </div>
        <Link to="/courses" className="btn-primary text-xs py-2.5 w-full text-center">Enroll Now</Link>
      </div>
    </div>
  )
}

const DEMO_COURSES = [
  { id: 'ebc',  title: 'eBay Business Course (EBC)',      description: 'Complete A–Z guide to building a profitable eBay business from Pakistan. Learn product research, listing optimization & more.',     category: 'eBay Training',  level: 'Beginner',     duration: '8 Weeks',  price: 25000 },
  { id: 'etp',  title: 'Etsy Training Program (ETP)',     description: 'Master selling handmade and digital products on Etsy. Covers shop setup, SEO, pricing strategies and scaling.',                   category: 'Etsy Training',  level: 'Beginner',     duration: '6 Weeks',  price: 20000 },
  { id: 'eabc', title: 'eBay Australia Boot Camp',        description: 'Specialized training for the Australian eBay market. High demand, low competition — perfect for Pakistani sellers.',               category: 'eBay Training',  level: 'Intermediate', duration: '4 Weeks',  price: 18000 },
  { id: 'afba', title: 'Amazon FBA Masterclass',          description: 'Step-by-step Amazon FBA guide for Pakistani sellers. Product sourcing, PPC advertising, and account management covered.',          category: 'Amazon',         level: 'Intermediate', duration: '10 Weeks', price: 35000 },
  { id: 'eas',  title: 'Etsy Advanced Sellers Program',   description: 'Take your Etsy shop to 6 figures. Advanced SEO tactics, paid ads, wholesale strategies and automation systems.',                   category: 'Etsy Training',  level: 'Advanced',     duration: '5 Weeks',  price: 22000 },
  { id: 'drop', title: 'Dropshipping Masterclass',        description: 'Build a dropshipping business without holding inventory. Learn product selection, supplier management and order fulfillment.',      category: 'Dropshipping',   level: 'Beginner',     duration: '7 Weeks',  price: 15000 },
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
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-7 py-2.5 rounded-full text-sm font-semibold capitalize transition-all duration-200 ${
                  tab === t
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-gray-500 hover:text-primary-600'
                }`}
              >
                {t === 'upcoming' ? 'Upcoming' : 'Past'} Courses
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayCourses.map(c => <CourseCard key={c.id} course={c} />)}
        </div>

        <div className="text-center mt-10">
          <Link to="/courses" className="btn-primary px-10 py-3.5">View All Courses</Link>
        </div>
      </div>
    </section>
  )
}