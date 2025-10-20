import api from './axios'

export const bookingsAPI = {
  createBooking: async (data) => {
    const response = await api.post('/bookings/create/', data)
    return response.data
  },

  getStudentBookings: async (params) => {
    const response = await api.get('/bookings/my-bookings/', { params })
    return response.data
  },

  getUpcomingBookings: async () => {
    const response = await api.get('/bookings/upcoming/')
    return response.data
  },

  cancelBooking: async (bookingId, cancellation_reason) => {
    const response = await api.post(`/bookings/${bookingId}/cancel/`, { cancellation_reason })
    return response.data
  },

  createJoinRequest: async (data) => {
    const response = await api.post('/bookings/join-request/create/', data)
    return response.data
  },

  getJoinRequests: async () => {
    const response = await api.get('/bookings/join-requests/')
    return response.data
  },

  getReceivedJoinRequests: async () => {
    const response = await api.get('/bookings/join-requests/received/')
    return response.data
  },

  respondToJoinRequest: async (requestId, action, response_message) => {
    const response = await api.post(`/bookings/join-requests/${requestId}/respond/`, {
      action,
      response_message
    })
    return response.data
  },

  getTeacherBookings: async () => {
    const response = await api.get('/bookings/teacher/bookings/')
    return response.data
  },

  getTeacherUpcomingSessions: async () => {
    const response = await api.get('/bookings/teacher/upcoming/')
    return response.data
  },

  getAllBookings: async () => {
    const response = await api.get('/bookings/all/')
    return response.data
  },
}
