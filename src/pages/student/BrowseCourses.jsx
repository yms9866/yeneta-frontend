import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import CourseCard from '../../components/CourseCard'
import { coursesAPI } from '../../api/courses'
import toast from 'react-hot-toast'
import { Search, Filter } from 'lucide-react'

const BrowseCourses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    search: '',
    level: '',
    category: '',
  })

  useEffect(() => {
    loadCourses()
  }, [filters])

  const loadCourses = async () => {
    try {
      const params = {}
      if (filters.search) params.search = filters.search
      if (filters.level) params.level = filters.level
      if (filters.category) params.category = filters.category

      const data = await coursesAPI.getAllCourses(params)
      setCourses(data.results || data)
    } catch (error) {
      toast.error('Failed to load courses')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters({ ...filters, [key]: value })
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Browse Courses</h1>
          <p className="text-gray-600 mt-2">Discover courses from qualified Orthodox teachers</p>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search courses..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <select
                value={filters.level}
                onChange={(e) => handleFilterChange('level', e.target.value)}
                className="input-field"
              >
                <option value="">All Levels</option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>

            <div>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="input-field"
              >
                <option value="">All Categories</option>
                <option value="Bible Study">Bible Study</option>
                <option value="Ge'ez Language">Ge'ez Language</option>
                <option value="Church History">Church History</option>
                <option value="Liturgy">Liturgy</option>
                <option value="Theology">Theology</option>
              </select>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <Filter className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No courses found matching your criteria</p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default BrowseCourses
