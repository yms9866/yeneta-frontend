import React, { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { coursesAPI } from '../../api/courses'
import toast from 'react-hot-toast'
import { ArrowLeft, BookOpen, Star, Clock, DollarSign } from 'lucide-react'

const CategoryDetail = () => {
  const { category } = useParams()
  const navigate = useNavigate()
  const [courses, setCourses] = useState([])
  const [categoryInfo, setCategoryInfo] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCategoryData()
  }, [category])

  const loadCategoryData = async () => {
    try {
      setLoading(true)
      
      // Get all categories to find the current one
      const categories = await coursesAPI.getCategories()
      const currentCategory = categories.results.find(
        c => c.code.toLowerCase() === category.toLowerCase()
      )
      
      if (!currentCategory) {
        toast.error('Category not found')
        navigate('/student/dashboard')
        return
      }
      
      setCategoryInfo(currentCategory)
      
      // Get courses in this category
      const coursesData = await coursesAPI.getCoursesByCategory(category)
      setCourses(coursesData.results || coursesData)
    } catch (error) {
      toast.error('Failed to load category data')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  if (!categoryInfo) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600">Category not found</p>
          <Link to="/student/dashboard" className="btn-primary mt-4 inline-block">
            Back to Dashboard
          </Link>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <button
            onClick={() => navigate('/student/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Dashboard
          </button>
          
          <div className="bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-lg p-8">
            <h1 className="text-4xl font-bold mb-3">{categoryInfo.name}</h1>
            <p className="text-primary-100 text-lg">{categoryInfo.description}</p>
            <div className="mt-4">
              <span className="bg-white/20 px-4 py-2 rounded-full text-sm font-medium">
                {categoryInfo.course_count} {categoryInfo.course_count === 1 ? 'Course' : 'Courses'} Available
              </span>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        {courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Link
                key={course.id}
                to={`/student/courses/${course.id}`}
                className="card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                {/* Course Image */}
                {course.image ? (
                  <div className="relative -mx-6 -mt-6 mb-4 h-48 overflow-hidden rounded-t-lg">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-white/90 text-gray-800">
                        {course.level}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative -mx-6 -mt-6 mb-4 h-48 bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-lg flex items-center justify-center">
                    <BookOpen className="h-16 w-16 text-gray-400" />
                    <div className="absolute top-3 right-3">
                      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-white text-gray-800">
                        {course.level}
                      </span>
                    </div>
                  </div>
                )}

                {/* Course Info */}
                <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                  {course.title}
                </h3>
                
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {course.description}
                </p>

                {/* Course Meta */}
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center">
                    <BookOpen className="h-4 w-4 mr-2" />
                    <span>by {course.teacher_name}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    <span>{course.duration_minutes} minutes</span>
                  </div>
                  {course.average_rating > 0 && (
                    <div className="flex items-center">
                      <Star className="h-4 w-4 mr-2 fill-yellow-400 text-yellow-400" />
                      <span>{course.average_rating} ({course.total_reviews} reviews)</span>
                    </div>
                  )}
                </div>

                {/* Price */}
                <div className="pt-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="flex items-center text-primary-600 font-bold">
                    <DollarSign className="h-5 w-5" />
                    <span className="text-xl">{course.price_per_session}</span>
                    <span className="text-sm text-gray-500 ml-1">/session</span>
                  </div>
                  <span className="text-sm text-primary-600 font-medium hover:text-primary-700">
                    View Details →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Courses Available</h3>
            <p className="text-gray-600 mb-4">
              There are currently no courses in this category.
            </p>
            <Link to="/student/dashboard" className="btn-primary inline-block">
              Explore Other Categories
            </Link>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default CategoryDetail
