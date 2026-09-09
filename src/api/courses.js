import api from './axios'

export const coursesAPI = {
  getAllCourses: async (params) => {
    const response = await api.get('/courses/', { params })
    return response.data
  },

  getCourseById: async (id) => {
    const response = await api.get(`/courses/${id}/`)
    return response.data
  },

  getTeacherCourses: async () => {
    const response = await api.get('/courses/my-courses/')
    return response.data
  },

  createCourse: async (data) => {
    const formData = new FormData()
    Object.keys(data).forEach(key => {
      formData.append(key, data[key])
    })
    const response = await api.post('/courses/create/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },

  updateCourse: async (id, data) => {
    const response = await api.put(`/courses/${id}/update/`, data)
    return response.data
  },

  deleteCourse: async (id) => {
    const response = await api.delete(`/courses/${id}/delete/`)
    return response.data
  },

  getCourseTimeSlots: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/timeslots/`)
    return response.data
  },

  getAvailableTimeSlots: async (params) => {
    const response = await api.get('/courses/timeslots/available/', { params })
    return response.data
  },

  getTeacherTimeSlots: async () => {
    const response = await api.get('/courses/timeslots/my-slots/')
    return response.data
  },

  createTimeSlot: async (data) => {
    const response = await api.post('/courses/timeslots/create/', data)
    return response.data
  },

  updateTimeSlot: async (id, data) => {
    const response = await api.put(`/courses/timeslots/${id}/update/`, data)
    return response.data
  },

  deleteTimeSlot: async (id) => {
    const response = await api.delete(`/courses/timeslots/${id}/delete/`)
    return response.data
  },

  getCourseReviews: async (courseId) => {
    const response = await api.get(`/courses/${courseId}/reviews/`)
    return response.data
  },

  createReview: async (courseId, data) => {
    const response = await api.post(`/courses/${courseId}/reviews/create/`, data)
    return response.data
  },

  getCategories: async () => {
    const response = await api.get('/courses/categories/')
    return response.data
  },

  createCategory: async (data) => {
    const response = await api.post('/courses/categories/create/', data)
    return response.data
  },

  getCoursesByCategory: async (category, params) => {
    const response = await api.get(`/courses/categories/${category}/`, { params })
    return response.data
  },
}
