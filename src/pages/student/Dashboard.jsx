import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import BookingCard from '../../components/BookingCard'
import CategoryCard from '../../components/CategoryCard'
import { bookingsAPI } from '../../api/bookings'
import { coursesAPI } from '../../api/courses'
import toast from 'react-hot-toast'
import { BookOpen, Calendar, Clock, TrendingUp } from 'lucide-react'

const StudentDashboard = () => {
  const [upcomingBookings, setUpcomingBookings] = useState([])
  const [categories, setCategories] = useState([])
  const [featuredCourses, setFeaturedCourses] = useState([])
  const [joinRequests, setJoinRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [bookings, categoriesData, courses, requests] = await Promise.all([
        bookingsAPI.getUpcomingBookings(),
        coursesAPI.getCategories(),
        coursesAPI.getAllCourses({ ordering: '-created_at' }),
        bookingsAPI.getJoinRequests()
      ])
      
      console.log('Categories API Response:', categoriesData);
      
      // Handle different response formats
      const categoriesList = Array.isArray(categoriesData) 
        ? categoriesData 
        : (categoriesData?.results || categoriesData?.data || []);
      
      setUpcomingBookings(bookings.results || bookings)
      setCategories(categoriesList)
      setFeaturedCourses((courses.results || courses).slice(0, 3))
      setJoinRequests(requests.results || requests)
    } catch (error) {
      console.error('Dashboard data error:', error);
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleCancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return

    try {
      await bookingsAPI.cancelBooking(bookingId, 'Cancelled by student')
      toast.success('Booking cancelled successfully')
      loadDashboardData()
    } catch (error) {
      toast.error('Failed to cancel booking')
    }
  }

  const handleJoinSession = (booking) => {
    const { time_slot_details } = booking
    if (time_slot_details.meeting_type === 'ZOOM' && time_slot_details.zoom_meeting_link) {
      window.open(time_slot_details.zoom_meeting_link, '_blank')
    } else {
      toast('In-app meeting feature coming soon!', {
        icon: 'ℹ️',
        duration: 3000,
      })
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's your learning overview.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Upcoming Sessions</p>
                <p className="text-3xl font-bold mt-2">{upcomingBookings.length}</p>
              </div>
              <Calendar className="h-12 w-12 text-blue-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Join Requests</p>
                <p className="text-3xl font-bold mt-2">
                  {joinRequests.filter(r => r.status === 'PENDING').length}
                </p>
              </div>
              <Clock className="h-12 w-12 text-green-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Available Courses</p>
                <p className="text-3xl font-bold mt-2">{featuredCourses.length}+</p>
              </div>
              <BookOpen className="h-12 w-12 text-purple-200" />
            </div>
          </div>
        </div>

        {/* Upcoming Sessions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Upcoming Sessions</h2>
            
          </div>

          {upcomingBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingBookings.slice(0, 3).map((booking) => (
                <BookingCard
                  key={booking.id}
                  booking={booking}
                  onCancel={handleCancelBooking}
                  onJoinSession={handleJoinSession}
                />
              ))}
            </div>
          ) : (
            <div className="card text-center py-12">
              <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No upcoming sessions</p>
              <Link to="/student/courses" className="btn-primary">
                Browse Courses
              </Link>
            </div>
          )}
        </div>

        {/* Categories */}
        <div>
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Explore by Category</h2>
            <p className="text-gray-600 mt-1">Discover courses organized by traditional Ethiopian Orthodox teachings</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Array.isArray(categories) && categories.length > 0 ? (
              categories.map((category) => (
                <CategoryCard key={category.code} category={category} />
              ))
            ) : (
              <p className="text-gray-500 col-span-3 text-center py-4">
                {loading ? 'Loading categories...' : 'No categories available'}
              </p>
            )}
          </div>
        </div>

        {/* Featured Courses */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Featured Courses</h2>
            
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <Link
                key={course.id}
                to={`/student/courses/${course.id}`}
                className="card hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-700">
                    {course.level}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.description}</p>
                <p className="text-sm text-gray-500">by {course.teacher_name}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Pending Join Requests */}
        {joinRequests.filter(r => r.status === 'PENDING').length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Pending Join Requests</h2>
            <div className="card">
              <div className="space-y-4">
                {joinRequests
                  .filter(r => r.status === 'PENDING')
                  .slice(0, 3)
                  .map((request) => (
                    <div key={request.id} className="flex items-center justify-between border-b pb-4 last:border-b-0">
                      <div>
                        <p className="font-medium text-gray-900">{request.course_title}</p>
                        <p className="text-sm text-gray-600">
                          Waiting for approval from {request.primary_student_name}
                        </p>
                      </div>
                      <span className="px-3 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                        Pending
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default StudentDashboard
