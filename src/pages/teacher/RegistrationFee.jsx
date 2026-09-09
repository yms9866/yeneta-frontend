import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import axios from '../../api/axios'
import toast from 'react-hot-toast'
import { DollarSign, CheckCircle, Clock, CreditCard, Banknote, Building2 } from 'lucide-react'

const RegistrationFee = () => {
  const { profile, loadUser } = useAuthStore()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [status, setStatus] = useState(null)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null)

  useEffect(() => {
    fetchStatus()
  }, [])

  const fetchStatus = async () => {
    try {
      const response = await axios.get('/payments/registration-fee/status/')
      setStatus(response.data)
      
      // If already paid, reload profile and redirect to dashboard
      if (response.data.can_create_courses) {
        // Reload user profile to get updated can_create_courses field
        await loadUser()
        toast.success('Registration complete! You can now create courses.')
        navigate('/teacher/dashboard', { replace: true })
      }
      
      setLoading(false)
    } catch (error) {
      console.error('Error fetching status:', error)
      toast.error('Failed to load registration status')
      setLoading(false)
    }
  }

  const handlePaymentMethodSelect = (method) => {
    setSelectedPaymentMethod(method)
  }

  const handlePayment = async () => {
    if (!selectedPaymentMethod) {
      toast.error('Please select a payment method')
      return
    }

    setCreating(true)

    try {
      const response = await axios.post('/payments/registration-fee/create/', {
        payment_method: selectedPaymentMethod
      })
      
      toast.success(response.data.message || 'Registration fee created successfully!')
      
      // Reset selection and refresh status
      setSelectedPaymentMethod(null)
      await fetchStatus()
      
    } catch (error) {
      console.error('Error creating registration fee:', error)
      toast.error(error.response?.data?.error || 'Failed to create registration fee')
    } finally {
      setCreating(false)
    }
  }

  const handleBackToMethods = () => {
    setSelectedPaymentMethod(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Check prerequisites
  if (status) {
    // If not approved, redirect to waiting
    if (!status.is_approved) {
      navigate('/teacher/waiting-approval', { replace: true })
      return null
    }
    
    // If bank details not complete, redirect to bank-details
    if (!status.bank_details_complete) {
      navigate('/teacher/bank-details', { replace: true })
      return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-9 h-9 text-purple-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Registration Fee
          </h1>
          
          <p className="text-gray-600">
            Complete your registration by paying the one-time registration fee.
          </p>
        </div>

        {/* Progress Checklist */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-sm font-medium text-green-900 mb-3">Registration Progress</p>
          <div className="space-y-2">
            <div className="flex items-center text-sm text-green-700">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span>Admin Approval - Complete</span>
            </div>
            <div className="flex items-center text-sm text-green-700">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span>Bank Details - Complete</span>
            </div>
            <div className="flex items-center text-sm text-purple-700 font-medium">
              <Clock className="w-4 h-4 mr-2" />
              <span>Registration Fee - Current Step</span>
            </div>
            <div className="flex items-center text-sm text-gray-400">
              <div className="w-4 h-4 mr-2 border-2 border-gray-300 rounded-full"></div>
              <span>Create Courses - Next</span>
            </div>
          </div>
        </div>

        {/* Registration Fee Info */}
        {status?.registration_fee === null ? (
          <div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-blue-900 mb-2">Registration Fee: 500 ETB</h3>
              <p className="text-sm text-blue-700 mb-3">
                This one-time fee covers platform access and teacher verification. After payment, you'll be able to create unlimited courses.
              </p>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>✓ Create unlimited courses</li>
                <li>✓ Set your own pricing</li>
                <li>✓ Receive 70% of each booking payment</li>
                <li>✓ Access to teacher dashboard and tools</li>
              </ul>
            </div>

            {/* If no payment method selected, show options */}
            {!selectedPaymentMethod ? (
              <>
                <h3 className="font-semibold text-gray-900 mb-4">Choose Payment Method</h3>
                
                <div className="space-y-3">
                  {/* Stripe Payment */}
                  <button
                    onClick={() => handlePaymentMethodSelect('STRIPE')}
                    className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition text-left"
                  >
                    <div className="flex items-center">
                      <CreditCard className="w-6 h-6 text-blue-600 mr-3" />
                      <div>
                        <p className="font-medium text-gray-900">Credit/Debit Card (Stripe)</p>
                        <p className="text-sm text-gray-500">Instant verification</p>
                      </div>
                    </div>
                  </button>

                  {/* Bank Transfer */}
                  <button
                    onClick={() => handlePaymentMethodSelect('BANK_TRANSFER')}
                    className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition text-left"
                  >
                    <div className="flex items-center">
                      <Building2 className="w-6 h-6 text-green-600 mr-3" />
                      <div>
                        <p className="font-medium text-gray-900">Bank Transfer</p>
                        <p className="text-sm text-gray-500">Admin will verify payment</p>
                      </div>
                    </div>
                  </button>

                  {/* Cash Payment */}
                  <button
                    onClick={() => handlePaymentMethodSelect('CASH')}
                    className="w-full p-4 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition text-left"
                  >
                    <div className="flex items-center">
                      <Banknote className="w-6 h-6 text-orange-600 mr-3" />
                      <div>
                        <p className="font-medium text-gray-900">Cash Payment</p>
                        <p className="text-sm text-gray-500">Pay at office - Admin verification required</p>
                      </div>
                    </div>
                  </button>
                </div>
              </>
            ) : (
              /* Payment Confirmation Screen */
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Confirm Payment</h3>
                
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
                  <div className="flex items-center mb-4">
                    {selectedPaymentMethod === 'STRIPE' && <CreditCard className="w-8 h-8 text-blue-600 mr-3" />}
                    {selectedPaymentMethod === 'BANK_TRANSFER' && <Building2 className="w-8 h-8 text-green-600 mr-3" />}
                    {selectedPaymentMethod === 'CASH' && <Banknote className="w-8 h-8 text-orange-600 mr-3" />}
                    <div>
                      <p className="font-medium text-gray-900">
                        {selectedPaymentMethod === 'STRIPE' && 'Credit/Debit Card (Stripe)'}
                        {selectedPaymentMethod === 'BANK_TRANSFER' && 'Bank Transfer'}
                        {selectedPaymentMethod === 'CASH' && 'Cash Payment'}
                      </p>
                      <p className="text-sm text-gray-500">Selected payment method</p>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-600">Registration Fee</span>
                      <span className="font-semibold">500 ETB</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total Amount</span>
                      <span className="text-purple-600">500 ETB</span>
                    </div>
                  </div>
                </div>

                {/* Payment Instructions */}
                {selectedPaymentMethod === 'BANK_TRANSFER' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <p className="text-sm font-medium text-blue-900 mb-2">Bank Transfer Instructions:</p>
                    <p className="text-sm text-blue-700">
                      After clicking "Pay", your payment will be marked as pending. Please transfer 500 ETB to the platform account and contact admin for verification.
                    </p>
                  </div>
                )}

                {selectedPaymentMethod === 'CASH' && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6">
                    <p className="text-sm font-medium text-orange-900 mb-2">Cash Payment Instructions:</p>
                    <p className="text-sm text-orange-700">
                      After clicking "Pay", your payment will be marked as pending. Please visit our office to pay 500 ETB in cash. Admin will verify your payment.
                    </p>
                  </div>
                )}

                {selectedPaymentMethod === 'STRIPE' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                    <p className="text-sm font-medium text-green-900 mb-2">Card Payment:</p>
                    <p className="text-sm text-green-700">
                      After clicking "Pay", you'll be able to enter your card details securely. Payment will be processed instantly.
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={handleBackToMethods}
                    disabled={creating}
                    className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Change Method
                  </button>
                  <button
                    onClick={handlePayment}
                    disabled={creating}
                    className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {creating ? 'Processing...' : 'Pay 500 ETB'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            {/* Payment Pending */}
            {status.registration_fee.status === 'PENDING' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                <Clock className="w-12 h-12 text-yellow-600 mx-auto mb-4" />
                <h3 className="font-semibold text-yellow-900 mb-2">Payment Pending</h3>
                <p className="text-sm text-yellow-700 mb-4">
                  Your registration fee payment is being processed. 
                  {status.registration_fee.payment_method === 'STRIPE' 
                    ? ' Please complete the payment process.' 
                    : ' Admin will verify your payment soon.'}
                </p>
                <div className="bg-white rounded p-4 mb-4">
                  <p className="text-xs text-gray-600 mb-1">Payment Method</p>
                  <p className="font-medium">{status.registration_fee.payment_method}</p>
                  <p className="text-xs text-gray-600 mt-2 mb-1">Amount</p>
                  <p className="font-medium">{status.registration_fee.amount} {status.registration_fee.currency}</p>
                </div>
                <button
                  onClick={async () => {
                    await loadUser()
                    await fetchStatus()
                  }}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
                >
                  Refresh Status
                </button>
              </div>
            )}

            {/* Payment Completed */}
            {status.registration_fee.status === 'COMPLETED' && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
                <h3 className="font-semibold text-green-900 mb-2">Payment Complete!</h3>
                <p className="text-sm text-green-700 mb-4">
                  Your registration is complete. You can now create courses and start teaching!
                </p>
                
                {/* Debug info */}
                <div className="bg-white rounded p-3 mb-4 text-left text-xs">
                  <p className="text-gray-600">
                    <strong>Status:</strong> {status.registration_fee_paid ? '✅' : '❌'} Fee Paid | 
                    {' '}{status.can_create_courses ? '✅' : '❌'} Can Create Courses
                  </p>
                </div>
                
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={async () => {
                      try {
                        // Reload user profile to ensure can_create_courses is updated
                        await loadUser()
                        
                        // Add small delay to ensure state is updated
                        await new Promise(resolve => setTimeout(resolve, 500))
                        
                        // Check if profile is updated
                        const currentProfile = useAuthStore.getState().profile
                        console.log('Profile after reload:', currentProfile)
                        console.log('can_create_courses:', currentProfile?.can_create_courses)
                        
                        if (!currentProfile?.can_create_courses) {
                          toast.error('Profile not updated yet. Please click "Refresh Page" button.')
                          return
                        }
                        
                        toast.success('Registration complete!')
                        navigate('/teacher/dashboard', { replace: true })
                      } catch (error) {
                        console.error('Error navigating:', error)
                        toast.error('Failed to navigate. Please try "Refresh Page".')
                      }
                    }}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Go to Dashboard
                  </button>
                  
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    Refresh Page
                  </button>
                </div>
                
                <p className="text-xs text-gray-500 mt-4">
                  If "Go to Dashboard" doesn't work, click "Refresh Page" first, then try again.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Help Text */}
        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Having trouble? Contact support for assistance.
          </p>
        </div>
      </div>
    </div>
  )
}

export default RegistrationFee
