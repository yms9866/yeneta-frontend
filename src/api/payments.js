import api from './axios'

export const paymentsAPI = {
  createPayment: async (data) => {
    const response = await api.post('/payments/create/', data)
    return response.data
  },

  uploadReceipt: async (formData) => {
    const response = await api.post('/payments/manual/upload-receipt/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },

  getStudentPayments: async () => {
    const response = await api.get('/payments/student/')
    return response.data
  },

  getPaymentDetails: async (id) => {
    const response = await api.get(`/payments/${id}/`)
    return response.data
  },

  // Admin functions
  getAllPayments: async () => {
    const response = await api.get('/payments/all/')
    return response.data
  },

  reviewPayment: async (paymentId, action) => {
    const response = await api.post('/payments/admin/review-payment/', {
      payment_id: paymentId,
      action: action // 'APPROVE' or 'REJECT'
    })
    return response.data
  },
}
