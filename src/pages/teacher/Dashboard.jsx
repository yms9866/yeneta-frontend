import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import { bookingsAPI } from '../../api/bookings'
import { coursesAPI } from '../../api/courses'
import toast from 'react-hot-toast'
import { BookOpen, Calendar, Clock, DollarSign } from 'lucide-react'
import { format } from 'date-fns'

const TeacherDashboard = () => {
  const [upcomingSessions, setUpcomingSessions] = useState([])
  const [courses, setCourses] = useState([])
  const [timeSlots, setTimeSlots] = useState([])
  const [stats, setStats] = useState({ total: 0, upcoming: 0, completed: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      const [sessions, coursesData, slotsData, bookingsData] = await Promise.all([
        bookingsAPI.getTeacherUpcomingSessions(),
        coursesAPI.getTeacherCourses(),
        coursesAPI.getTeacherTimeSlots(),
        bookingsAPI.getTeacherBookings()
      ])
      
      setUpcomingSessions(sessions.results || sessions)
      setCourses(coursesData.results || coursesData)
      setTimeSlots(slotsData.results || slotsData)
      
      const allBookings = bookingsData.results || bookingsData
      setStats({
        total: allBookings.length,
        upcoming: allBookings.filter(b => b.status === 'CONFIRMED').length,
        completed: allBookings.filter(b => b.status === 'COMPLETED').length
      })
    } catch (error) {
      toast.error('Failed to load dashboard data')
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

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your courses and sessions</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Courses</p>
                <p className="text-3xl font-bold mt-2">{courses.length}</p>
              </div>
              <BookOpen className="h-12 w-12 text-blue-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Upcoming Sessions</p>
                <p className="text-3xl font-bold mt-2">{stats.upcoming}</p>
              </div>
              <Calendar className="h-12 w-12 text-green-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm">Time Slots</p>
                <p className="text-3xl font-bold mt-2">{timeSlots.length}</p>
              </div>
              <Clock className="h-12 w-12 text-purple-200" />
            </div>
          </div>

          <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Completed</p>
                <p className="text-3xl font-bold mt-2">{stats.completed}</p>
              </div>
              <DollarSign className="h-12 w-12 text-orange-200" />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">Upcoming Sessions</h2>
            <Link to="/teacher/bookings" className="text-primary-600 hover:text-primary-700 font-medium">
              View All
            </Link>
          </div>

          {upcomingSessions.length > 0 ? (
            <div className="space-y-4">
              {upcomingSessions.slice(0, 5).map((booking) => (
                <div key={booking.id} className="card">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900">{booking.course_title}</h3>
                      <p className="text-sm text-gray-600">Student: {booking.student_name}</p>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <span>{format(new Date(booking.time_slot_details.start_datetime), 'PPP')}</span>
                        <span>{format(new Date(booking.time_slot_details.start_datetime), 'p')}</span>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card text-center py-12">
              <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No upcoming sessions</p>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-900">My Courses</h2>
            <Link to="/teacher/courses" className="text-primary-600 hover:text-primary-700 font-medium">
              Manage Courses
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {courses.slice(0, 3).map((course) => (
              <div key={course.id} className="card">
                <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-700 inline-block mb-3">
                  {course.level}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{course.description}</p>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">${course.price_per_session}/session</span>
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    course.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {course.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default TeacherDashboard
