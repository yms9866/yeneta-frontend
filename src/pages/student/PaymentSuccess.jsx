import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import { CheckCircle, Clock } from 'lucide-react'
import { bookingsAPI } from '../../api/bookings'

const PaymentSuccess = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const bookingId = searchParams.get('booking_id')
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (bookingId) {
      // Poll for booking confirmation
      const checkBookingStatus = async () => {
        try {
          const response = await bookingsAPI.getStudentBookings()
          const foundBooking = response.results?.find(b => b.id === parseInt(bookingId)) || 
                              response.find(b => b.id === parseInt(bookingId))
          setBooking(foundBooking)
          setLoading(false)
        } catch (error) {
          console.error('Failed to fetch booking', error)
          setLoading(false)
        }
      }

      checkBookingStatus()
      
      // Poll every 2 seconds for up to 10 seconds to wait for webhook
      const interval = setInterval(checkBookingStatus, 2000)
      setTimeout(() => clearInterval(interval), 10000)
      
      return () => clearInterval(interval)
    }
  }, [bookingId])

  if (loading) {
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
      <div className="max-w-2xl mx-auto">
        <div className="card text-center">
          {booking?.status === 'CONFIRMED' ? (
            <>
              <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
              <p className="text-gray-600 mb-6">
                Your booking has been confirmed. You'll receive a confirmation email shortly.
              </p>
            </>
          ) : (
            <>
              <Clock size={64} className="mx-auto text-yellow-500 mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Processing</h1>
              <p className="text-gray-600 mb-6">
                Your payment is being processed. Your booking will be confirmed shortly.
              </p>
            </>
          )}

          {booking && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
              <h2 className="font-semibold text-gray-900 mb-3">Booking Details</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Course:</span>
                  <span className="font-medium">{booking.course_title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Teacher:</span>
                  <span className="font-medium">{booking.teacher_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`font-medium ${
                    booking.status === 'CONFIRMED' ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {booking.status}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/student/bookings')}
              className="btn-primary flex-1"
            >
              View My Bookings
            </button>
            <button
              onClick={() => navigate('/student/courses')}
              className="btn-secondary flex-1"
            >
              Browse More Courses
            </button>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default PaymentSuccess
