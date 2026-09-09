import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, Bell, LogOut, User, BookOpen, Calendar, Settings, Clock } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { notificationsAPI } from '../api/notifications'

const Layout = ({ children }) => {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    loadNotificationStats()
  }, [])

  const loadNotificationStats = async () => {
    try {
      const stats = await notificationsAPI.getNotificationStats()
      setUnreadCount(stats.unread_count)
    } catch (error) {
      console.error('Failed to load notification stats:', error)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getNavLinks = () => {
    switch (user?.role) {
      case 'STUDENT':
        return [
          { name: 'Dashboard', path: '/student/dashboard', icon: BookOpen },
          { name: 'Browse Courses', path: '/student/courses', icon: BookOpen },
          { name: 'My Bookings', path: '/student/bookings', icon: Calendar },
          { name: 'Custom Requests', path: '/student/custom-requests', icon: Clock },
          { name: 'Profile', path: '/student/profile', icon: User },
        ]
      case 'TEACHER':
        return [
          { name: 'Dashboard', path: '/teacher/dashboard', icon: BookOpen },
          { name: 'My Courses', path: '/teacher/courses', icon: BookOpen },
          { name: 'Time Slots', path: '/teacher/timeslots', icon: Calendar },
          { name: 'Bookings', path: '/teacher/bookings', icon: Calendar },
          { name: 'Custom Requests', path: '/teacher/custom-requests', icon: Clock },
          { name: 'Profile', path: '/teacher/profile', icon: User },
        ]
      case 'ADMIN':
        return [
          { name: 'Dashboard', path: '/admin/dashboard', icon: BookOpen },
          { name: 'Pending Teachers', path: '/admin/teachers/pending', icon: User },
          { name: 'Pending Courses', path: '/admin/pending-courses', icon: BookOpen },
          { name: 'Manual Payments', path: '/admin/manual-payments', icon: Calendar },
          { name: 'All Teachers', path: '/admin/teachers', icon: User },
          { name: 'All Students', path: '/admin/students', icon: User },
          { name: 'All Bookings', path: '/admin/bookings', icon: Calendar },
          { name: 'Payment Settings', path: '/admin/payment-settings', icon: Settings },
        ]
      default:
        return []
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-white shadow-md fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <Link to="/" className="flex items-center ml-2">
                <span className="text-2xl font-bold text-primary-600">Yeneta</span>
                <span className="ml-2 text-sm text-gray-600 hidden sm:block">
                  Ethiopian Orthodox Teaching
                </span>
              </Link>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                to="/notifications"
                className="relative p-2 rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              >
                <Bell size={24} />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-primary-600 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </Link>

              <div className="flex items-center space-x-2">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{user?.full_name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role?.toLowerCase()}</p>
                </div>
                {user?.profile_picture && (
                  <img
                    src={user.profile_picture}
                    alt="Profile"
                    className="h-10 w-10 rounded-full object-cover"
                  />
                )}
              </div>

              <button
                onClick={handleLogout}
                className="p-2 rounded-full text-gray-600 hover:text-red-600 hover:bg-red-50"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation */}
      <div className="flex pt-16">
        <aside
          className={`fixed inset-y-0 left-0 pt-16 bg-white shadow-lg transform transition-transform duration-200 ease-in-out z-40 w-64 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } md:translate-x-0`}
        >
          <nav className="mt-5 px-2 space-y-1">
            {getNavLinks().map((link) => {
              const Icon = link.icon
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className="group flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-700 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {link.name}
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 md:ml-64 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}

export default Layout
