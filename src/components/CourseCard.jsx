import { useState } from 'react'
import EnrollModal from './EnrollModal.jsx'

const levelCls = {
  Beginner:     'bg-blue-50 text-blue-700 border-blue-100',
  Intermediate: 'bg-primary-50 text-primary-700 border-primary-100',
  Advanced:     'bg-navy/5 text-navy border-navy/10',
}

export default function CourseCard({ course }) {
  const [showModal, setShowModal] = useState(false)

  return (
    <>
      {showModal && <EnrollModal course={course} onClose={() => setShowModal(false)} />}

      <div className="card flex flex-col group overflow-hidden">
        <div className="relative h-44 overflow-hidden">
          <img
            src={course.image_url || `https://picsum.photos/seed/${course.id}/600/400`}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent"/>
          <span className={`absolute top-3 right-3 badge border ${levelCls[course.level] || levelCls.Beginner}`}>
            {course.level}
          </span>
          <span className="absolute bottom-3 left-3 badge bg-primary-600 text-white">
            {course.category}
          </span>
        </div>

        <div className="p-5 flex flex-col flex-1">
          <h3 className="font-bold text-navy text-lg mb-2 line-clamp-2 leading-snug">{course.title}</h3>
          <p className="text-gray-500 text-sm leading-relaxed mb-4 flex-1 line-clamp-3">{course.description}</p>

          <div className="flex items-center gap-4 text-sm text-gray-400 mb-4 border-t border-gray-100 pt-3">
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              {course.duration}
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-4 h-4 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
              {course.level}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-primary-600">
              PKR {Number(course.price).toLocaleString()}
            </span>
            <button
              onClick={() => setShowModal(true)}
              className="btn-primary text-sm px-5 py-2.5"
            >
              Enroll Now
            </button>
          </div>
        </div>
      </div>
    </>
  )
}