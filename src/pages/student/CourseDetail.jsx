import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Layout from '../../components/Layout'
import { coursesAPI } from '../../api/courses'
import { bookingsAPI } from '../../api/bookings'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { Clock, Users, DollarSign, Calendar, Star, Video } from 'lucide-react'
import CustomTimeSlotRequestForm from '../../components/CustomTimeSlotRequestForm'
import PaymentMethodModal from '../../components/PaymentMethodModal'

const CourseDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [timeSlots, setTimeSlots] = useState([])
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [bookingNotes, setBookingNotes] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [pendingBooking, setPendingBooking] = useState(null)

  useEffect(() => {
    loadCourseData()
  }, [id])

  const loadCourseData = async () => {
    try {
      const [courseData, slotsData, reviewsData] = await Promise.all([
        coursesAPI.getCourseById(id),
        coursesAPI.getCourseTimeSlots(id),
        coursesAPI.getCourseReviews(id)
      ])
      
      setCourse(courseData)
      setTimeSlots(slotsData.results || slotsData)
      setReviews(reviewsData.results || reviewsData)
    } catch (error) {
      toast.error('Failed to load course details')
    } finally {
      setLoading(false)
    }
  }

  const handleBooking = async () => {
    if (!selectedSlot) {
      toast.error('Please select a time slot')
      return
    }

    try {
      const response = await bookingsAPI.createBooking({
        time_slot_id: selectedSlot.id,
        notes: bookingNotes
      })
      
      // Store the booking and show payment modal
      setPendingBooking(response.booking)
      setShowPaymentModal(true)
      toast.success('Booking created! Please complete payment to confirm.')
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to create booking'
      toast.error(errorMsg)
    }
  }

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false)
    navigate('/student/bookings')
  }

  const handleJoinRequest = async () => {
    if (!selectedSlot) {
      toast.error('Please select a time slot')
      return
    }

    try {
      await bookingsAPI.createJoinRequest({
        time_slot_id: selectedSlot.id,
        request_message: bookingNotes
      })
      toast.success('Join request sent!')
      navigate('/student/bookings')
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to send join request')
    }
  }

  if (loading || !course) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="card">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{course.title}</h1>
          <p className="text-gray-600 mb-4">{course.description}</p>
          
          <div className="flex items-center gap-6 text-sm text-gray-600 mb-4">
            <div className="flex items-center">
              <Users size={18} className="mr-2" />
              <span>Max {course.max_students_per_session}</span>
            </div>
            <div className="flex items-center">
              <Clock size={18} className="mr-2" />
              <span>{course.duration_minutes} min</span>
            </div>
            <div className="flex items-center text-2xl font-bold text-primary-600">
              <DollarSign size={24} />
              <span>{course.price_per_session}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Available Time Slots</h2>
          
          {timeSlots.length > 0 ? (
            <div className="space-y-3 mb-6">
              {timeSlots.map((slot) => (
                <div
                  key={slot.id}
                  onClick={() => setSelectedSlot(slot)}
                  className={`p-4 border-2 rounded-lg cursor-pointer ${
                    selectedSlot?.id === slot.id ? 'border-primary-600 bg-primary-50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex justify-between">
                    <div>
                      <p className="font-medium">{format(new Date(slot.start_datetime), 'PPP p')}</p>
                      <p className="text-sm text-gray-600">{slot.available_slots} slots available</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-600 mb-6">No available time slots</p>
          )}
          
            <CustomTimeSlotRequestForm course={course} onSuccess={() => navigate('/student/custom-requests')}/>
          

          {selectedSlot && (
            <div>
              <textarea
                placeholder="Add notes (optional)"
                value={bookingNotes}
                onChange={(e) => setBookingNotes(e.target.value)}
                className="input-field mb-4"
                rows={3}
              />
              <div className="flex gap-3">
                <button onClick={handleBooking} className="btn-primary">Book Now</button>
                {selectedSlot.status === 'PARTIALLY_BOOKED' && (
                  <button onClick={handleJoinRequest} className="btn-secondary">Request to Join</button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {showPaymentModal && pendingBooking && (
        <PaymentMethodModal
          booking={pendingBooking}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </Layout>
  )
}

export default CourseDetail
