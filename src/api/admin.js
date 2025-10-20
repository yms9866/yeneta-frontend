import api from './axios'

export const adminAPI = {
  getPendingTeachers: async () => {
    const response = await api.get('/accounts/teachers/pending/')
    return response.data
  },

  approveTeacher: async (teacherId, data) => {
    const response = await api.post(`/accounts/teachers/${teacherId}/approve/`, data)
    return response.data
  },

  getAllTeachers: async () => {
    const response = await api.get('/accounts/teachers/all/')
    return response.data
  },

  getAllStudents: async () => {
    const response = await api.get('/accounts/students/all/')
    return response.data
  },

  getPaymentSettings: async () => {
    const response = await api.get('/payments/settings/')
    return response.data
  },

  updatePaymentSettings: async (data) => {
    const response = await api.put('/payments/settings/', data)
    return response.data
  },

  getAllPayments: async () => {
    const response = await api.get('/payments/all/')
    return response.data
  },
}
