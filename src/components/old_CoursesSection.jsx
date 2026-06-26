import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../contexts/SiteDataContext.jsx'
import CourseCard from './CourseCard.jsx'

export default function CoursesSection() {
  const { courses } = useSiteData()
  const [tab, setTab] = useState('upcoming')

  return (
    <section className="py-20 bg-lightblue" id="trainings">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p className="section-subtitle">Live Virtual Classroom</p>
        <h2 className="section-title">Online Zoom-Based Trainings</h2>
        <p className="text-center text-gray-500 mb-8 max-w-xl mx-auto">
          Learn from Pakistan's best eCommerce trainers via interactive live Zoom sessions. All classes are recorded for reference.
        </p>

        {/* Tab */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex bg-white rounded-full p-1 shadow-sm border border-primary-100">
            {['upcoming', 'past'].map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-6 py-2.5 rounded-full text-sm font-semibold capitalize transition-all duration-200 ${
                  tab === t ? 'bg-gradient-blue text-white shadow' : 'text-gray-500 hover:text-primary-600'
                }`}>
                {t === 'upcoming' ? 'Upcoming' : 'Past'} Courses
              </button>
            ))}
          </div>
        </div>

        {courses.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.slice(0, 6).map(c => <CourseCard key={c.id} course={c}/>)}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">📚</div>
            <p>No courses available yet. Check back soon!</p>
          </div>
        )}

        <div className="text-center mt-10">
          <Link to="/courses" className="btn-primary px-10 py-4">View All Courses</Link>
        </div>
      </div>
    </section>
  )
}
