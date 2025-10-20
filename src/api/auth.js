import api from './axios'

export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/accounts/login/', { email, password })
    return response.data
  },

  registerStudent: async (data) => {
    const response = await api.post('/accounts/register/student/', data)
    return response.data
  },

  registerTeacher: async (data) => {
    const formData = new FormData()
    Object.keys(data).forEach(key => {
      formData.append(key, data[key])
    })
    const response = await api.post('/accounts/register/teacher/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },

  getCurrentUser: async () => {
    const response = await api.get('/accounts/me/')
    return response.data
  },

  updateProfile: async (data) => {
    const response = await api.put('/accounts/profile/update/', data)
    return response.data
  },

  changePassword: async (data) => {
    const response = await api.post('/accounts/password/change/', data)
    return response.data
  },
}
