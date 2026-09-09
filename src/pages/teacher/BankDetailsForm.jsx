import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import axios from '../../api/axios'
import toast from 'react-hot-toast'
import { Building2, CreditCard, User, MapPin, CheckCircle } from 'lucide-react'

const BankDetailsForm = () => {
  const { profile, loadUser } = useAuthStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    bank_name: '',
    account_number: '',
    account_holder_name: '',
    bank_branch: '',
    swift_code: ''
  })

  useEffect(() => {
    // If not approved, redirect to waiting page
    if (profile?.approval_status !== 'APPROVED') {
      navigate('/teacher/waiting-approval', { replace: true })
      return
    }
    
    // If bank details already complete, redirect to registration fee
    if (profile?.bank_details_complete) {
      navigate('/teacher/registration-fee', { replace: true })
    }
  }, [profile, navigate])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.bank_name || !formData.account_number || !formData.account_holder_name) {
      toast.error('Please fill in all required fields')
      return
    }

    setLoading(true)

    try {
      const response = await axios.post('/payments/bank-details/', formData)
      
      toast.success(response.data.message || 'Bank details saved successfully!')
      
      // Reload user data to get updated profile
      await loadUser()
      
      // Redirect to registration fee page after a short delay to ensure profile is updated
      setTimeout(() => {
        navigate('/teacher/registration-fee', { replace: true })
      }, 500)
      
    } catch (error) {
      console.error('Error saving bank details:', error)
      toast.error(error.response?.data?.error || 'Failed to save bank details')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Building2 className="w-9 h-9 text-green-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Bank Account Details
          </h1>
          
          <p className="text-gray-600">
            Please provide your bank account information to receive payments for your teaching sessions.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <CheckCircle className="w-5 h-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-900 mb-1">
                Your application has been approved!
              </p>
              <p className="text-sm text-blue-700">
                Complete these steps to start teaching:
              </p>
              <ol className="text-sm text-blue-700 mt-2 ml-4 list-decimal">
                <li><strong>Bank Details</strong> (Current Step)</li>
                <li>Pay Registration Fee</li>
                <li>Create Courses</li>
              </ol>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Bank Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Building2 className="w-4 h-4 inline mr-1" />
              Bank Name *
            </label>
            <input
              type="text"
              name="bank_name"
              value={formData.bank_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Commercial Bank of Ethiopia"
            />
          </div>

          {/* Account Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <CreditCard className="w-4 h-4 inline mr-1" />
              Account Number *
            </label>
            <input
              type="text"
              name="account_number"
              value={formData.account_number}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter your bank account number"
            />
          </div>

          {/* Account Holder Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Account Holder Name *
            </label>
            <input
              type="text"
              name="account_holder_name"
              value={formData.account_holder_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Full name as it appears on your account"
            />
          </div>

          {/* Bank Branch */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              Bank Branch
            </label>
            <input
              type="text"
              name="bank_branch"
              value={formData.bank_branch}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Addis Ababa Main Branch"
            />
          </div>

          {/* SWIFT Code */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              SWIFT Code
            </label>
            <input
              type="text"
              name="swift_code"
              value={formData.swift_code}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Optional - For international transfers"
            />
            <p className="text-xs text-gray-500 mt-1">
              SWIFT code is only needed for international bank transfers
            </p>
          </div>

          {/* Security Note */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <p className="text-xs text-gray-600">
              🔒 Your bank details are encrypted and stored securely. This information will be used to transfer your earnings from teaching sessions (70% of each booking payment).
            </p>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full px-6 py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : 'Save Bank Details & Continue'}
          </button>
        </form>

        <p className="text-xs text-center text-gray-500 mt-4">
          * Required fields
        </p>
      </div>
    </div>
  )
}

export default BankDetailsForm
