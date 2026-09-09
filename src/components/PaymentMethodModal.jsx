import React, { useState } from 'react'
import { CreditCard, Upload, X, DollarSign } from 'lucide-react'
import { paymentsAPI } from '../api/payments'
import toast from 'react-hot-toast'

const PaymentMethodModal = ({ booking, onClose, onSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('STRIPE')
  const [receiptFile, setReceiptFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const handleStripePayment = async () => {
    try {
      setUploading(true)
      const response = await paymentsAPI.createPayment({
        booking_id: booking.id,
        payment_method: 'STRIPE'
      })
      
      if (response.payment_url) {
        // Redirect to Stripe checkout
        window.location.href = response.payment_url
      }
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create payment session')
      setUploading(false)
    }
  }

  const handleManualPayment = async () => {
    if (!receiptFile) {
      toast.error('Please select a receipt file')
      return
    }

    try {
      setUploading(true)
      const formData = new FormData()
      formData.append('booking_id', booking.id)
      formData.append('receipt', receiptFile)

      await paymentsAPI.uploadReceipt(formData)
      toast.success('Receipt uploaded successfully! Awaiting admin approval.')
      onSuccess()
      onClose()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to upload receipt')
      setUploading(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
      if (!validTypes.includes(file.type)) {
        toast.error('Please upload a valid image (JPG, PNG) or PDF file')
        return
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB')
        return
      }
      setReceiptFile(file)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Complete Payment</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        <div className="mb-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Course:</span>
              <span className="font-semibold text-gray-900">{booking.course_title}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Amount:</span>
              <span className="text-2xl font-bold text-primary-600 flex items-center">
                <DollarSign size={24} />
                {booking.course_details?.price_per_session}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <h3 className="font-semibold text-gray-900">Select Payment Method</h3>
          
          {/* Stripe Online Payment */}
          <div
            onClick={() => setPaymentMethod('STRIPE')}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
              paymentMethod === 'STRIPE'
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center">
              <CreditCard className={paymentMethod === 'STRIPE' ? 'text-primary-600' : 'text-gray-600'} />
              <div className="ml-3">
                <p className="font-medium text-gray-900">Online Payment (Stripe)</p>
                <p className="text-sm text-gray-600">Pay securely with credit/debit card</p>
              </div>
            </div>
          </div>

          {/* Manual Payment */}
          <div
            onClick={() => setPaymentMethod('MANUAL')}
            className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
              paymentMethod === 'MANUAL'
                ? 'border-primary-600 bg-primary-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center">
              <Upload className={paymentMethod === 'MANUAL' ? 'text-primary-600' : 'text-gray-600'} />
              <div className="ml-3">
                <p className="font-medium text-gray-900">Manual Payment</p>
                <p className="text-sm text-gray-600">Upload payment receipt for admin approval</p>
              </div>
            </div>
          </div>
        </div>

        {/* Manual Payment File Upload */}
        {paymentMethod === 'MANUAL' && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Receipt (JPG, PNG, or PDF - Max 5MB)
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg,application/pdf"
              onChange={handleFileChange}
              className="input-field"
            />
            {receiptFile && (
              <p className="mt-2 text-sm text-green-600">
                Selected: {receiptFile.name}
              </p>
            )}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="btn-secondary flex-1"
            disabled={uploading}
          >
            Cancel
          </button>
          <button
            onClick={paymentMethod === 'STRIPE' ? handleStripePayment : handleManualPayment}
            className="btn-primary flex-1"
            disabled={uploading}
          >
            {uploading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Processing...
              </span>
            ) : paymentMethod === 'STRIPE' ? (
              'Proceed to Payment'
            ) : (
              'Upload Receipt'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default PaymentMethodModal
