import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import { adminAPI } from '../../api/admin'
import { bookingsAPI } from '../../api/bookings'
import { getPendingCourses } from '../../api/courseApproval'
import { paymentsAPI } from '../../api/payments'
import toast from 'react-hot-toast'
import { Users, BookOpen, Calendar, Clock, CreditCard } from 'lucide-react'

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    pendingTeachers: 0,
    totalTeachers: 0,
    totalStudents: 0,
    totalBookings: 0,
    pendingCourses: 0,
    pendingPayments: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const [pending, teachers, students, bookings, pendingCourses, payments] = await Promise.all([
        adminAPI.getPendingTeachers(),
        adminAPI.getAllTeachers(),
        adminAPI.getAllStudents(),
        bookingsAPI.getAllBookings(),
        getPendingCourses(),
        paymentsAPI.getAllPayments()
      ])
      
      const pendingPayments = (payments.results || payments).filter(
        p => p.status === 'PENDING' && p.receipt_file
      )
      
      setStats({
        pendingTeachers: (pending.results || pending).length,
        totalTeachers: (teachers.results || teachers).length,
        totalStudents: (students.results || students).length,
        totalBookings: (bookings.results || bookings).length,
        pendingCourses: Array.isArray(pendingCourses) ? pendingCourses.length : 0,
        pendingPayments: pendingPayments.length,
      })
    } catch (error) {
      toast.error('Failed to load dashboard stats')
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
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage platform users and settings</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link to="/admin/teachers/pending" className="card bg-gradient-to-br from-yellow-500 to-yellow-600 text-white hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm">Pending Teachers</p>
                <p className="text-4xl font-bold mt-2">{stats.pendingTeachers}</p>
              </div>
              <Clock className="h-12 w-12 text-yellow-200" />
            </div>
          </Link>

          <Link to="/admin/manual-payments" className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm">Pending Payments</p>
                <p className="text-4xl font-bold mt-2">{stats.pendingPayments}</p>
              </div>
              <CreditCard className="h-12 w-12 text-orange-200" />
            </div>
          </Link>

          <Link to="/admin/teachers" className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm">Total Teachers</p>
                <p className="text-4xl font-bold mt-2">{stats.totalTeachers}</p>
              </div>
              <BookOpen className="h-12 w-12 text-blue-200" />
            </div>
          </Link>

          <Link to="/admin/students" className="card bg-gradient-to-br from-green-500 to-green-600 text-white hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm">Total Students</p>
                <p className="text-4xl font-bold mt-2">{stats.totalStudents}</p>
              </div>
              <Users className="h-12 w-12 text-green-200" />
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <Link to="/admin/teachers/pending" className="block p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors">
                <p className="font-medium text-gray-900">Review Pending Teachers</p>
                <p className="text-sm text-gray-600">{stats.pendingTeachers} teachers awaiting approval</p>
              </Link>
              <Link to="/admin/manual-payments" className="block p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors">
                <p className="font-medium text-gray-900">Review Manual Payments</p>
                <p className="text-sm text-gray-600">{stats.pendingPayments} manual payments awaiting review</p>
              </Link>
              <Link to="/admin/pending-courses" className="block p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors">
                <p className="font-medium text-gray-900">Review Pending Courses</p>
                <p className="text-sm text-gray-600">{stats.pendingCourses} courses awaiting approval</p>
              </Link>
              <Link to="/admin/payment-settings" className="block p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                <p className="font-medium text-gray-900">Payment Settings</p>
                <p className="text-sm text-gray-600">Configure platform fees and payment rules</p>
              </Link>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">System Overview</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">Approved Teachers</span>
                <span className="font-bold text-gray-900">{stats.totalTeachers - stats.pendingTeachers}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">Active Students</span>
                <span className="font-bold text-gray-900">{stats.totalStudents}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-700">Total Sessions</span>
                <span className="font-bold text-gray-900">{stats.totalBookings}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default AdminDashboard
