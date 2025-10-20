import api from './axios'

export const notificationsAPI = {
  getNotifications: async () => {
    const response = await api.get('/notifications/')
    return response.data
  },

  getUnreadNotifications: async () => {
    const response = await api.get('/notifications/unread/')
    return response.data
  },

  markAsRead: async (notificationId) => {
    const response = await api.post(`/notifications/${notificationId}/read/`)
    return response.data
  },

  markAllAsRead: async () => {
    const response = await api.post('/notifications/read-all/')
    return response.data
  },

  deleteNotification: async (notificationId) => {
    const response = await api.delete(`/notifications/${notificationId}/delete/`)
    return response.data
  },

  getNotificationStats: async () => {
    const response = await api.get('/notifications/stats/')
    return response.data
  },

  getPreferences: async () => {
    const response = await api.get('/notifications/preferences/')
    return response.data
  },

  updatePreferences: async (data) => {
    const response = await api.put('/notifications/preferences/', data)
    return response.data
  },
}
