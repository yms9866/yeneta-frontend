import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { coursesAPI } from '../../api/courses'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { Plus, Trash2, Clock } from 'lucide-react'

const MyTimeSlots = () => {
  const [timeSlots, setTimeSlots] = useState([])
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    course: '',
    start_datetime: '',
    end_datetime: '',
    meeting_type: 'ZOOM',
    notes: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [slotsData, coursesData] = await Promise.all([
        coursesAPI.getTeacherTimeSlots(),
        coursesAPI.getTeacherCourses()
      ])
      setTimeSlots(slotsData.results || slotsData)
      setCourses(coursesData.results || coursesData)
    } catch (error) {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await coursesAPI.createTimeSlot(formData)
      toast.success('Time slot created')
      setShowModal(false)
      resetForm()
      loadData()
    } catch (error) {
      const errors = error.response?.data
      if (errors) {
        Object.values(errors).forEach(err => toast.error(err))
      } else {
        toast.error('Failed to create time slot')
      }
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this time slot?')) return
    try {
      await coursesAPI.deleteTimeSlot(id)
      toast.success('Time slot deleted')
      loadData()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete')
    }
  }

  const resetForm = () => {
    setFormData({
      course: '',
      start_datetime: '',
      end_datetime: '',
      meeting_type: 'ZOOM',
      notes: '',
    })
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'AVAILABLE': return 'bg-green-100 text-green-800'
      case 'PARTIALLY_BOOKED': return 'bg-yellow-100 text-yellow-800'
      case 'FULLY_BOOKED': return 'bg-red-100 text-red-800'
      case 'EXPIRED': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">My Time Slots</h1>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center">
            <Plus size={20} className="mr-2" />
            Add Time Slot
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : timeSlots.length > 0 ? (
          <div className="space-y-4">
            {timeSlots.map((slot) => (
              <div key={slot.id} className="card">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 mb-2">{slot.course_title}</h3>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p>📅 {format(new Date(slot.start_datetime), 'PPP')}</p>
                      <p>🕐 {format(new Date(slot.start_datetime), 'p')} - {format(new Date(slot.end_datetime), 'p')}</p>
                      <p>📹 {slot.meeting_type === 'ZOOM' ? 'Zoom Meeting' : 'In-App Meeting'}</p>
                      <p>👥 {slot.available_slots} of {slot.max_students} slots available</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(slot.status)}`}>
                      {slot.status.replace('_', ' ')}
                    </span>
                    <button onClick={() => handleDelete(slot.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <Clock className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">No time slots yet</p>
            <button onClick={() => setShowModal(true)} className="btn-primary">Create Your First Time Slot</button>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-lg w-full p-6">
              <h2 className="text-2xl font-bold mb-4">Create Time Slot</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
                  <select
                    required
                    value={formData.course}
                    onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                    className="input-field"
                  >
                    <option value="">Select a course</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>{course.title}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.start_datetime}
                    onChange={(e) => setFormData({ ...formData, start_datetime: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.end_datetime}
                    onChange={(e) => setFormData({ ...formData, end_datetime: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Type</label>
                  <select
                    value={formData.meeting_type}
                    onChange={(e) => setFormData({ ...formData, meeting_type: e.target.value })}
                    className="input-field"
                  >
                    <option value="ZOOM">Zoom Meeting</option>
                    <option value="IN_APP">In-App Meeting</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button type="submit" className="btn-primary">Create</button>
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

export default MyTimeSlots
