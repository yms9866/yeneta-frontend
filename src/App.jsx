import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import { useInactivityTimeout } from './hooks/useInactivityTimeout'

// Auth Pages
import Login from './pages/auth/Login'
import StudentRegister from './pages/auth/StudentRegister'
import TeacherRegister from './pages/auth/TeacherRegister'

// Student Pages
import StudentDashboard from './pages/student/Dashboard'
import BrowseCourses from './pages/student/BrowseCourses'
import CourseDetail from './pages/student/CourseDetail'
import CategoryDetail from './pages/student/CategoryDetail'
import MyBookings from './pages/student/MyBookings'
import StudentProfile from './pages/student/Profile'
import MyCustomRequests from './pages/student/MyCustomRequests'
import PaymentSuccess from './pages/student/PaymentSuccess'
import PaymentCancel from './pages/student/PaymentCancel'

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard'
import MyCourses from './pages/teacher/MyCourses'
import MyTimeSlots from './pages/teacher/MyTimeSlots'
import TeacherBookings from './pages/teacher/Bookings'
import TeacherProfile from './pages/teacher/Profile'
import CustomTimeSlotRequests from './pages/teacher/CustomTimeSlotRequests'
import WaitingApproval from './pages/teacher/WaitingApproval'
import BankDetailsForm from './pages/teacher/BankDetailsForm'
import RegistrationFee from './pages/teacher/RegistrationFee'

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard'
import PendingTeachers from './pages/admin/PendingTeachers'
import AllTeachers from './pages/admin/AllTeachers'
import AllStudents from './pages/admin/AllStudents'
import AllBookings from './pages/admin/AllBookings'
import PaymentSettings from './pages/admin/PaymentSettings'
import PendingCourses from './pages/admin/PendingCourses'
import ManualPayments from './pages/admin/ManualPayments'

// Shared Pages
import Notifications from './pages/shared/Notifications'
import NotFound from './pages/NotFound'

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuthStore()
  
  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />
  }
  
  return children
}

// Teacher Protected Route - Checks teacher status and redirects accordingly
const TeacherProtectedRoute = ({ children, requireBankDetails = true, requireRegistrationFee = true }) => {
  const { user, profile, isAuthenticated, isLoading } = useAuthStore()
  
  // Show loading state
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }
  
  // Check authentication
  if (!isAuthenticated || user?.role !== 'TEACHER') {
    return <Navigate to="/login" replace />
  }
  
  // Check approval status
  if (profile?.approval_status === 'PENDING') {
    return <Navigate to="/teacher/waiting-approval" replace />
  }
  
  if (profile?.approval_status === 'REJECTED') {
    return <Navigate to="/teacher/waiting-approval" replace />
  }
  
  // Check bank details (if required)
  if (requireBankDetails && !profile?.bank_details_complete) {
    return <Navigate to="/teacher/bank-details" replace />
  }
  
  // Check registration fee (if required)
  if (requireRegistrationFee && !profile?.can_create_courses) {
    return <Navigate to="/teacher/registration-fee" replace />
  }
  
  return children
}

// Role-based redirect
const RoleBasedRedirect = () => {
  const { user, isLoading } = useAuthStore()
  
  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }
  
  if (!user) return <Navigate to="/login" replace />
  
  switch (user.role) {
    case 'STUDENT':
      return <Navigate to="/student/dashboard" replace />
    case 'TEACHER': {
      // Check teacher status and redirect accordingly
      const { profile } = useAuthStore.getState()
      
      if (profile?.approval_status === 'PENDING' || profile?.approval_status === 'REJECTED') {
        return <Navigate to="/teacher/waiting-approval" replace />
      }
      
      if (!profile?.bank_details_complete) {
        return <Navigate to="/teacher/bank-details" replace />
      }
      
      if (!profile?.can_create_courses) {
        return <Navigate to="/teacher/registration-fee" replace />
      }
      
      return <Navigate to="/teacher/dashboard" replace />
    }
    case 'ADMIN':
      return <Navigate to="/admin/dashboard" replace />
    default:
      return <Navigate to="/login" replace />
  }
}

function App() {
  const loadUser = useAuthStore((state) => state.loadUser)
  
  // Load user from localStorage on app initialization
  useEffect(() => {
    loadUser()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  
  // Track user inactivity and auto-logout based on role
  useInactivityTimeout()
  
  return (
    <Router>
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register/student" element={<StudentRegister />} />
        <Route path="/register/teacher" element={<TeacherRegister />} />
        
        {/* Role-based Home */}
        <Route path="/" element={<RoleBasedRedirect />} />
        
        {/* Student Routes */}
        <Route
          path="/student/dashboard"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/courses"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <BrowseCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/courses/:id"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <CourseDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/categories/:category"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <CategoryDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/bookings"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <MyBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <StudentProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/custom-requests"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <MyCustomRequests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments/success"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <PaymentSuccess />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments/cancel"
          element={
            <ProtectedRoute allowedRoles={['STUDENT']}>
              <PaymentCancel />
            </ProtectedRoute>
          }
        />
        
        {/* Teacher Routes */}
        
        {/* Teacher Onboarding Routes (No additional checks) */}
        <Route
          path="/teacher/waiting-approval"
          element={
            <ProtectedRoute allowedRoles={['TEACHER']}>
              <WaitingApproval />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacher/bank-details"
          element={
            <TeacherProtectedRoute requireBankDetails={false} requireRegistrationFee={false}>
              <BankDetailsForm />
            </TeacherProtectedRoute>
          }
        />
        <Route
          path="/teacher/registration-fee"
          element={
            <TeacherProtectedRoute requireRegistrationFee={false}>
              <RegistrationFee />
            </TeacherProtectedRoute>
          }
        />
        
        {/* Teacher Main Routes (Require full registration) */}
        <Route
          path="/teacher/dashboard"
          element={
            <TeacherProtectedRoute>
              <TeacherDashboard />
            </TeacherProtectedRoute>
          }
        />
        <Route
          path="/teacher/courses"
          element={
            <TeacherProtectedRoute>
              <MyCourses />
            </TeacherProtectedRoute>
          }
        />
        <Route
          path="/teacher/timeslots"
          element={
            <TeacherProtectedRoute>
              <MyTimeSlots />
            </TeacherProtectedRoute>
          }
        />
        <Route
          path="/teacher/bookings"
          element={
            <TeacherProtectedRoute>
              <TeacherBookings />
            </TeacherProtectedRoute>
          }
        />
        <Route
          path="/teacher/profile"
          element={
            <TeacherProtectedRoute>
              <TeacherProfile />
            </TeacherProtectedRoute>
          }
        />
        <Route
          path="/teacher/custom-requests"
          element={
            <TeacherProtectedRoute>
              <CustomTimeSlotRequests />
            </TeacherProtectedRoute>
          }
        />
        
        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/teachers/pending"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <PendingTeachers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/teachers"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AllTeachers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/students"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AllStudents />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AllBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payment-settings"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <PaymentSettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/pending-courses"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <PendingCourses />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/manual-payments"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <ManualPayments />
            </ProtectedRoute>
          }
        />
        
        {/* Shared Routes */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />
        
        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  )
}

export default App
