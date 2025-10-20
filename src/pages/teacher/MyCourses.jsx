import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { coursesAPI } from '../../api/courses'
import toast from 'react-hot-toast'
import { Plus, Edit, Trash2, BookOpen } from 'lucide-react'

const MyCourses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    level: 'BEGINNER',
    category: '',
    duration_minutes: 60,
    price_per_session: '',
    max_students_per_session: 1,
  })

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      const data = await coursesAPI.getTeacherCourses()
      setCourses(data.results || data)
    } catch (error) {
      toast.error('Failed to load courses')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingCourse) {
        await coursesAPI.updateCourse(editingCourse.id, formData)
        toast.success('Course updated')
      } else {
        await coursesAPI.createCourse(formData)
        toast.success('Course created')
      }
      setShowModal(false)
      resetForm()
      loadCourses()
    } catch (error) {
      toast.error('Failed to save course')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this course?')) return
    try {
      await coursesAPI.deleteCourse(id)
      toast.success('Course deleted')
      loadCourses()
    } catch (error) {
      toast.error('Failed to delete course')
    }
  }

  const openModal = (course = null) => {
    if (course) {
      setEditingCourse(course)
      setFormData({
        title: course.title,
        description: course.description,
        level: course.level,
        category: course.category,
        duration_minutes: course.duration_minutes,
        price_per_session: course.price_per_session,
        max_students_per_session: course.max_students_per_session,
      })
    }
    setShowModal(true)
  }

  const resetForm = () => {
    setEditingCourse(null)
    setFormData({
      title: '',
      description: '',
      level: 'BEGINNER',
      category: '',
      duration_minutes: 60,
      price_per_session: '',
      max_students_per_session: 1,
    })
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
          <button onClick={() => openModal()} className="btn-primary flex items-center">
            <Plus size={20} className="mr-2" />
            Add Course
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="card">
                <div className="flex justify-between items-start mb-3">
                  <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-700">
                    {course.level}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => openModal(course)} className="text-blue-600 hover:text-blue-800">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDelete(course.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.description}</p>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Duration: {course.duration_minutes} min</p>
                  <p>Price: ${course.price_per_session}</p>
                  <p>Max Students: {course.max_students_per_session}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No courses yet</p>
            <button onClick={() => openModal()} className="btn-primary">Create Your First Course</button>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">{editingCourse ? 'Edit' : 'Create'} Course</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Level</label>
                    <select
                      value={formData.level}
                      onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      className="input-field"
                    >
                      <option value="BEGINNER">Beginner</option>
                      <option value="INTERMEDIATE">Intermediate</option>
                      <option value="ADVANCED">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <input
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                    <input
                      type="number"
                      required
                      min="15"
                      value={formData.duration_minutes}
                      onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={formData.price_per_session}
                      onChange={(e) => setFormData({ ...formData, price_per_session: e.target.value })}
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Students</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={formData.max_students_per_session}
                      onChange={(e) => setFormData({ ...formData, max_students_per_session: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary">Save</button>
                  <button
                    type="button"
                    onClick={() => { setShowModal(false); resetForm(); }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default MyCourses
