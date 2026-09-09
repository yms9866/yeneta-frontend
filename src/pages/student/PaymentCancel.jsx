import React from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Layout from '../../components/Layout'
import { XCircle } from 'lucide-react'

const PaymentCancel = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const bookingId = searchParams.get('booking_id')

  return (
    <Layout>
      <div className="max-w-2xl mx-auto">
        <div className="card text-center">
          <XCircle size={64} className="mx-auto text-red-500 mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Payment Cancelled</h1>
          <p className="text-gray-600 mb-6">
            Your payment was cancelled. Your booking is still pending and awaiting payment.
          </p>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800">
              <strong>Note:</strong> You can complete the payment anytime from your bookings page.
              The time slot will be held for you for a limited time.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => navigate('/student/bookings')}
              className="btn-primary flex-1"
            >
              Go to My Bookings
            </button>
            <button
              onClick={() => navigate('/student/courses')}
              className="btn-secondary flex-1"
            >
              Browse Courses
            </button>
          </div>
        </div>
      </div>
    </Layout>
  )
}

export default PaymentCancel
