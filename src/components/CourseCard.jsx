import React from 'react'
import { Link } from 'react-router-dom'
import { Clock, Users, Star, DollarSign } from 'lucide-react'

const CourseCard = ({ course }) => {
  return (
    <Link
      to={`/student/courses/${course.id}`}
      className="card hover:shadow-lg transition-shadow duration-200"
    >
      {course.image && (
        <img
          src={course.image}
          alt={course.title}
          className="w-full h-48 object-cover rounded-t-lg mb-4 -mt-6 -mx-6"
        />
      )}
      
      <div className="flex items-center justify-between mb-2">
        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-700">
          {course.level}
        </span>
        {course.average_rating > 0 && (
          <div className="flex items-center text-sm text-gray-600">
            <Star size={16} className="text-gold-500 fill-current mr-1" />
            <span className="font-medium">{course.average_rating}</span>
            <span className="ml-1">({course.total_reviews})</span>
          </div>
        )}
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-2">{course.title}</h3>
      
      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>

      <div className="border-t pt-4 mt-4">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center">
            <Users size={16} className="mr-1" />
            <span>Max {course.max_students_per_session}</span>
          </div>
          <div className="flex items-center">
            <Clock size={16} className="mr-1" />
            <span>{course.duration_minutes} min</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-3">
          <p className="text-sm text-gray-600">by {course.teacher_name}</p>
          <div className="flex items-center text-lg font-bold text-primary-600">
            <DollarSign size={20} />
            <span>{course.price_per_session}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default CourseCard
