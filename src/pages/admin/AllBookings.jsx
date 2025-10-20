import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { bookingsAPI } from '../../api/bookings'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const AllBookings = () => {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadBookings()
  }, [])

  const loadBookings = async () => {
    try {
      const data = await bookingsAPI.getAllBookings()
      setBookings(data.results || data)
    } catch (error) {
      toast.error('Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'CONFIRMED': return 'bg-green-100 text-green-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'CANCELLED': return 'bg-red-100 text-red-800'
      case 'COMPLETED': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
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
        <h1 className="text-3xl font-bold">All Bookings</h1>

        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">{booking.course_title}</h3>
                  <p className="text-sm text-gray-600">Student: {booking.student_name}</p>
                  <p className="text-sm text-gray-600">Teacher: {booking.teacher_name}</p>
                  <p className="text-sm text-gray-600 mt-2">
                    {format(new Date(booking.time_slot_details.start_datetime), 'PPP p')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(booking.status)}`}>
                  {booking.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}

export default AllBookings
