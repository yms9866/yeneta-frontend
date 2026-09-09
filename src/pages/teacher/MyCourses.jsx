import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { coursesAPI } from '../../api/courses'
import toast from 'react-hot-toast'
import { Plus, Edit, Trash2, BookOpen, Clock } from 'lucide-react'

const MyCourses = () => {
  const [courses, setCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [showTimeSlotModal, setShowTimeSlotModal] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [selectedCourseForTimeSlot, setSelectedCourseForTimeSlot] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    level: 'BEGINNER',
    category: '',
    duration_minutes: 60,
    price_per_session: '',
    max_students_per_session: 1,
  })
  const [imageFile, setImageFile] = useState(null)
  const [categoryFormData, setCategoryFormData] = useState({
    name: '',
    code: '',
    description: '',
    icon: 'BookOpen',
  })
  const [timeSlotFormData, setTimeSlotFormData] = useState({
    course: selectedCourseForTimeSlot,
    start_datetime: '',
    end_datetime: '',
    meeting_type: 'ZOOM',
    notes: '',
  })

  useEffect(() => {
    loadCourses()
    loadCategories()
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

  const loadCategories = async () => {
    try {
      const data = await coursesAPI.getCategories()
      setCategories(data.results || data)
      // Set default category if available
      if ((data.results || data).length > 0 && !formData.category) {
        setFormData(prev => ({ ...prev, category: (data.results || data)[0].id }))
      }
    } catch (error) {
      toast.error('Failed to load categories')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate image for new courses
    if (!editingCourse && !imageFile) {
      toast.error('Please upload a course image')
      return
    }
    
    try {
      const submitData = { ...formData }
      if (imageFile) {
        submitData.image = imageFile
      }
      
      if (editingCourse) {
        await coursesAPI.updateCourse(editingCourse.id, submitData)
        toast.success('Course updated')
      } else {
        await coursesAPI.createCourse(submitData)
        toast.success('Course created - Pending admin approval')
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
    setImageFile(null)
    const defaultCategory = categories.length > 0 ? categories[0].id : ''
    setFormData({
      title: '',
      description: '',
      level: 'BEGINNER',
      category: defaultCategory,
      duration_minutes: 60,
      price_per_session: '',
      max_students_per_session: 1,
    })
  }

  const handleCreateCategory = async (e) => {
    e.preventDefault()
    try {
      await coursesAPI.createCategory(categoryFormData)
      toast.success('Category created successfully')
      setShowCategoryModal(false)
      setCategoryFormData({ name: '', code: '', description: '', icon: 'BookOpen' })
      await loadCategories()
    } catch (error) {
      toast.error(error.response?.data?.name?.[0] || error.response?.data?.code?.[0] || 'Failed to create category')
    }
  }

  const openTimeSlotModal = (course) => {
    if (!course.is_approved) {
      toast.error('Cannot add time slots to unapproved courses')
      return
    }
    setSelectedCourseForTimeSlot(course)
    setShowTimeSlotModal(true)
  }

  const handleCreateTimeSlot = async (e) => {
    e.preventDefault()
    try {
      const submitData = {
        ...timeSlotFormData,
        course: selectedCourseForTimeSlot.id,
      }
      await coursesAPI.createTimeSlot(submitData)
      toast.success('Time slot created successfully')
      setShowTimeSlotModal(false)
      setSelectedCourseForTimeSlot(null)
      setTimeSlotFormData({
        course: '',
        start_datetime: '',
        end_datetime: '',
        meeting_type: 'ZOOM',
        notes: '',
      })
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create time slot')
    }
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
                  <div className="flex gap-2 flex-wrap">
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-700">
                      {course.level}
                    </span>
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">
                      {course.category_name || course.category}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => openTimeSlotModal(course)} 
                      className="text-green-600 hover:text-green-800"
                      title="Add Time Slot"
                    >
                      <Clock size={18} />
                    </button>
                    <button 
                      onClick={() => openModal(course)} 
                      className="text-blue-600 hover:text-blue-800"
                      title="Edit Course"
                    >
                      <Edit size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(course.id)} 
                      className="text-red-600 hover:text-red-800"
                      title="Delete Course"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                
                {course.image && (
                  <div className="mb-3 -mx-6 -mt-6 pt-6">
                    <img 
                      src={course.image} 
                      alt={course.title}
                      className="w-full h-32 object-cover rounded"
                    />
                  </div>
                )}
                
                <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.description}</p>
                <div className="text-sm text-gray-600 space-y-1 mb-3">
                  <p>Duration: {course.duration_minutes} min</p>
                  <p>Price: ${course.price_per_session}</p>
                  <p>Max Students: {course.max_students_per_session}</p>
                </div>
                
                <div className="pt-3 border-t border-gray-200">
                  {course.is_approved ? (
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">
                      ✓ Approved
                    </span>
                  ) : (
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-700">
                      ⏳ Pending Approval
                    </span>
                  )}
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
                    <div className="flex gap-2">
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="input-field flex-1"
                        required
                      >
                        <option value="">Select Category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setShowCategoryModal(true)}
                        className="btn-secondary whitespace-nowrap"
                      >
                        <Plus size={16} className="inline mr-1" />
                        New
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Course Image {!editingCourse && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImageFile(e.target.files[0])}
                    className="input-field"
                    required={!editingCourse}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Upload an image that represents this course
                  </p>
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

        {/* Category Creation Modal */}
        {showCategoryModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-2xl font-bold mb-4">Create New Category</h2>
              <form onSubmit={handleCreateCategory} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={categoryFormData.name}
                    onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                    className="input-field"
                    placeholder="e.g., Zema, Nban, Kirar"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    A unique name for this category
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    required
                    value={categoryFormData.code}
                    onChange={(e) => setCategoryFormData({ ...categoryFormData, code: e.target.value })}
                    className="input-field"
                    placeholder="e.g., ZEMA, NBN, KIRAR"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    A unique code for this category
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={categoryFormData.description}
                    onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                    className="input-field"
                    placeholder="Brief description of this category"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Icon</label>
                  <select
                    value={categoryFormData.icon}
                    onChange={(e) => setCategoryFormData({ ...categoryFormData, icon: e.target.value })}
                    className="input-field"
                  >
                    <option value="BookOpen">Book Open</option>
                    <option value="Music">Music</option>
                    <option value="Book">Book</option>
                    <option value="Guitar">Guitar</option>
                    <option value="Mic">Microphone</option>
                    <option value="Heart">Heart</option>
                    <option value="Star">Star</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Icon to represent this category
                  </p>
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary">Create Category</button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCategoryModal(false)
                      setCategoryFormData({ name: '', description: '', icon: 'BookOpen' })
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Time Slot Creation Modal */}
        {showTimeSlotModal && selectedCourseForTimeSlot && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h2 className="text-2xl font-bold mb-2">Add Time Slot</h2>
              <p className="text-gray-600 mb-4">
                Course: <span className="font-semibold">{selectedCourseForTimeSlot.title}</span>
              </p>
              <form onSubmit={handleCreateTimeSlot} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={timeSlotFormData.start_datetime}
                    onChange={(e) => setTimeSlotFormData({ ...timeSlotFormData, start_datetime: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={timeSlotFormData.end_datetime}
                    onChange={(e) => setTimeSlotFormData({ ...timeSlotFormData, end_datetime: e.target.value })}
                    className="input-field"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Duration: {selectedCourseForTimeSlot.duration_minutes} minutes (recommended)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Type</label>
                  <select
                    value={timeSlotFormData.meeting_type}
                    onChange={(e) => setTimeSlotFormData({ ...timeSlotFormData, meeting_type: e.target.value })}
                    className="input-field"
                  >
                    <option value="ZOOM">Zoom Meeting</option>
                    <option value="IN_APP">In-App Meeting</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    {timeSlotFormData.meeting_type === 'ZOOM' 
                      ? 'Zoom meeting will be created automatically'
                      : 'Students will join via in-app video call'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                  <textarea
                    rows={3}
                    value={timeSlotFormData.notes}
                    onChange={(e) => setTimeSlotFormData({ ...timeSlotFormData, notes: e.target.value })}
                    className="input-field"
                    placeholder="Any special instructions or requirements for this session"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary">Create Time Slot</button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowTimeSlotModal(false)
                      setSelectedCourseForTimeSlot(null)
                      setTimeSlotFormData({
                        course: '',
                        start_datetime: '',
                        end_datetime: '',
                        meeting_type: 'ZOOM',
                        notes: '',
                      })
                    }}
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
