import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { paymentsAPI } from '../../api/payments'
import toast from 'react-hot-toast'
import { CheckCircle, XCircle, FileText, DollarSign, Eye } from 'lucide-react'
import { format } from 'date-fns'

const ManualPayments = () => {
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('PENDING')
  const [viewingReceipt, setViewingReceipt] = useState(null)

  useEffect(() => {
    loadPayments()
  }, [])

  const loadPayments = async () => {
    try {
      const data = await paymentsAPI.getAllPayments()
      setPayments(data.results || data)
    } catch (error) {
      toast.error('Failed to load payments')
    } finally {
      setLoading(false)
    }
  }

  const handleReview = async (paymentId, action) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${action.toLowerCase()} this payment?`
    )
    if (!confirmed) return

    try {
      await paymentsAPI.reviewPayment(paymentId, action)
      toast.success(`Payment ${action.toLowerCase()}d successfully`)
      loadPayments()
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to review payment')
    }
  }

  const filteredPayments = payments.filter(p => {
    if (filter === 'MANUAL') {
      return p.payment_method !== 'STRIPE' && p.receipt_file
    }
    return p.status === filter
  })

  const getStatusColor = (status) => {
    switch (status) {
      case 'COMPLETED': return 'bg-green-100 text-green-800'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'FAILED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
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
          <h1 className="text-3xl font-bold text-gray-900">Manual Payments Review</h1>
          <p className="text-gray-600 mt-2">Review and approve manual payment receipts</p>
        </div>

        <div className="flex gap-2">
          {['MANUAL', 'PENDING', 'COMPLETED', 'FAILED'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg font-medium capitalize ${
                filter === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {status === 'MANUAL' ? 'All Manual' : status}
            </button>
          ))}
        </div>

        {filteredPayments.length > 0 ? (
          <div className="space-y-4">
            {filteredPayments.map((payment) => (
              <div key={payment.id} className="card">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">
                      Payment #{payment.id}
                    </h3>
                    <p className="text-sm text-gray-600">
                      Student: {payment.student_name}
                    </p>
                    <p className="text-sm text-gray-600">
                      Course: {payment.course_title}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(payment.status)}`}>
                    {payment.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className="text-lg font-bold text-primary-600 flex items-center">
                      <DollarSign size={20} />
                      {payment.amount}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Method</p>
                    <p className="font-medium">{payment.payment_method}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-medium">
                      {format(new Date(payment.created_at), 'PPP')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Teacher</p>
                    <p className="font-medium">{payment.teacher_name}</p>
                  </div>
                </div>

                {payment.receipt_file && (
                  <div className="mb-4">
                    <button
                      onClick={() => setViewingReceipt(payment)}
                      className="flex items-center text-primary-600 hover:text-primary-700"
                    >
                      <Eye size={18} className="mr-2" />
                      View Receipt
                    </button>
                  </div>
                )}

                {payment.status === 'PENDING' && payment.receipt_file && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleReview(payment.id, 'APPROVE')}
                      className="btn-primary flex items-center"
                    >
                      <CheckCircle size={18} className="mr-2" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleReview(payment.id, 'REJECT')}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center"
                    >
                      <XCircle size={18} className="mr-2" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No {filter.toLowerCase()} payments found</p>
          </div>
        )}
      </div>

      {viewingReceipt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Payment Receipt</h2>
              <button
                onClick={() => setViewingReceipt(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <img
              src={`http://localhost:8000${viewingReceipt.receipt_file}`}
              alt="Receipt"
              className="w-full rounded-lg"
              onError={(e) => {
                e.target.onerror = null
                e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><text x="50%" y="50%" text-anchor="middle">Receipt not available</text></svg>'
              }}
            />
          </div>
        </div>
      )}
    </Layout>
  )
}

export default ManualPayments
