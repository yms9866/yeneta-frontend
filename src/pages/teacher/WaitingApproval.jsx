import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { Clock, CheckCircle, XCircle, RefreshCw } from 'lucide-react'

const WaitingApproval = () => {
  const { user, profile, logout } = useAuthStore()
  const navigate = useNavigate()
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    // If teacher is already approved, redirect to bank details
    if (profile?.approval_status === 'APPROVED') {
      navigate('/teacher/bank-details', { replace: true })
    } else if (profile?.approval_status === 'REJECTED') {
      // Stay on this page to show rejection message
    }
  }, [profile, navigate])

  const handleCheckStatus = async () => {
    setChecking(true)
    try {
      // Reload user data to get latest approval status
      await useAuthStore.getState().loadUser()
    } catch (error) {
      console.error('Error checking status:', error)
    } finally {
      setChecking(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (profile?.approval_status === 'REJECTED') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
          <div className="text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <XCircle className="w-12 h-12 text-red-600" />
            </div>
            
            <h1 className="text-2xl font-bold text-gray-900 mb-3">
              Application Rejected
            </h1>
            
            <p className="text-gray-600 mb-6">
              Unfortunately, your teacher application has been rejected by the admin.
            </p>
            
            {profile.rejection_reason && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left">
                <p className="text-sm font-medium text-red-900 mb-1">Reason:</p>
                <p className="text-sm text-red-700">{profile.rejection_reason}</p>
              </div>
            )}
            
            <p className="text-sm text-gray-500 mb-6">
              Please contact support if you believe this was a mistake or if you'd like to reapply with updated qualifications.
            </p>
            
            <button
              onClick={handleLogout}
              className="w-full px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-pulse">
            <Clock className="w-12 h-12 text-blue-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            Application Under Review
          </h1>
          
          <p className="text-gray-600 mb-6">
            Thank you for registering as a teacher on Yeneta! Your application is currently being reviewed by our admin team.
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm font-medium text-blue-900 mb-2">What happens next?</p>
            <ul className="text-sm text-blue-700 space-y-2">
              <li className="flex items-start">
                <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                <span>Admin reviews your qualifications and documents</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                <span>You'll receive approval notification (usually within 24-48 hours)</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                <span>Complete bank details and registration fee</span>
              </li>
              <li className="flex items-start">
                <CheckCircle className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                <span>Start creating courses and teaching!</span>
              </li>
            </ul>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600">
              <strong>Email:</strong> {user?.email}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              <strong>Status:</strong> 
              <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                Pending Approval
              </span>
            </p>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={handleCheckStatus}
              disabled={checking}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {checking ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <RefreshCw className="w-5 h-5 mr-2" />
                  Check Status
                </>
              )}
            </button>
            
            <button
              onClick={handleLogout}
              className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
            >
              Logout
            </button>
          </div>
          
          <p className="text-xs text-gray-500 mt-6">
            You will be automatically redirected once your application is approved.
          </p>
        </div>
      </div>
    </div>
  )
}

export default WaitingApproval
