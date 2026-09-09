import React from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, Music, Book, Guitar } from 'lucide-react'

const CategoryCard = ({ category }) => {
  const navigate = useNavigate()

  const getCategoryIcon = (iconName) => {
    const Icon = iconName === 'Music' ? Music 
      : iconName === 'Book' ? Book 
      : iconName === 'Guitar' ? Guitar 
      : BookOpen
    return <Icon className="h-12 w-12" />
  }

  const getCategoryGradient = (code) => {
    const gradients = [
      'from-blue-500 to-blue-600',
      'from-green-500 to-green-600',
      'from-purple-500 to-purple-600',
      'from-orange-500 to-orange-600',
      'from-pink-500 to-pink-600',
      'from-indigo-500 to-indigo-600',
    ]
    // Use code hash to consistently pick a gradient
    const index = (code?.charCodeAt(0) || 0) % gradients.length
    return gradients[index]
  }

  const handleClick = () => {
    navigate(`/student/categories/${category.code?.toLowerCase() || category.id}`)
  }

  return (
    <div
      onClick={handleClick}
      className="card cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
    >
      <div className={`bg-gradient-to-br ${getCategoryGradient(category.code)} text-white p-6 rounded-t-lg -mx-6 -mt-6 mb-4`}>
        <div className="flex items-center justify-center mb-2">
          {getCategoryIcon(category.icon)}
        </div>
        <h3 className="text-xl font-bold text-center">{category.name}</h3>
      </div>
      
      <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[40px]">
        {category.description}
      </p>
      
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <span className="text-sm text-gray-500">
          {category.course_count} {category.course_count === 1 ? 'Course' : 'Courses'}
        </span>
        <span className="text-primary-600 font-medium text-sm hover:text-primary-700">
          Explore →
        </span>
      </div>
    </div>
  )
}

export default CategoryCard
