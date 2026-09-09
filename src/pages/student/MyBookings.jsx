import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import BookingCard from '../../components/BookingCard'
import { bookingsAPI } from '../../api/bookings'
import toast from 'react-hot-toast'
import { Calendar } from 'lucide-react'

const MyBookings = () => {
  const [bookings, setBookings] = useState([])
  const [joinRequests, setJoinRequests] = useState([])
  const [receivedRequests, setReceivedRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadBookings()
  }, [filter])

  const loadBookings = async () => {
    try {
      const params = filter !== 'all' ? { status: filter.toUpperCase() } : {}
      const [bookingsData, sentRequests, received] = await Promise.all([
        bookingsAPI.getStudentBookings(params),
        bookingsAPI.getJoinRequests(),
        bookingsAPI.getReceivedJoinRequests()
      ])
      
      setBookings(bookingsData.results || bookingsData)
      setJoinRequests(sentRequests.results || sentRequests)
      setReceivedRequests(received.results || received)
    } catch (error) {
      toast.error('Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return

    try {
      await bookingsAPI.cancelBooking(bookingId, 'Cancelled by student')
      toast.success('Booking cancelled')
      loadBookings()
    } catch (error) {
      toast.error('Failed to cancel booking')
    }
  }

  const handleJoinSession = (booking) => {
    const { time_slot_details } = booking
    if (time_slot_details.meeting_type === 'ZOOM' && time_slot_details.zoom_meeting_link) {
      window.open(time_slot_details.zoom_meeting_link, '_blank')
    } else {
      toast('In-app meeting coming soon!', {
        icon: 'ℹ️',
        duration: 3000,
      })
    }
  }

  const handleRespondToRequest = async (requestId, action) => {
    try {
      await bookingsAPI.respondToJoinRequest(requestId, action, '')
      toast.success(`Join request ${action.toLowerCase()}`)
      loadBookings()
    } catch (error) {
      toast.error('Failed to respond to request')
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

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>

        <div className="flex gap-2">
          {['all', 'confirmed', 'pending', 'cancelled', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium capitalize ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {receivedRequests.length > 0 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Join Requests to Approve</h2>
            <div className="space-y-3">
              {receivedRequests.map((request) => (
                <div key={request.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">{request.student_name}</p>
                      <p className="text-sm text-gray-600">{request.course_title}</p>
                      <p className="text-sm text-gray-500 mt-1">{request.request_message}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleRespondToRequest(request.id, 'APPROVE')}
                        className="btn-primary text-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRespondToRequest(request.id, 'REJECT')}
                        className="btn-secondary text-sm"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {bookings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onCancel={handleCancelBooking}
                onJoinSession={handleJoinSession}
                onPaymentComplete={loadBookings}
              />
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No bookings found</p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default MyBookings
