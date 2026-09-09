import { create } from 'zustand'
import { authAPI } from '../api/auth'

export const useAuthStore = create((set) => ({
  user: null,
  profile: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (email, password) => {
    const data = await authAPI.login(email, password)
    localStorage.setItem('access_token', data.access)
    localStorage.setItem('refresh_token', data.refresh)
    
    // Fetch full user profile after login
    const userData = await authAPI.getCurrentUser()
    set({
      user: userData.user,
      profile: userData.profile,
      isAuthenticated: true,
    })
  },

  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({
      user: null,
      profile: null,
      isAuthenticated: false,
    })
  },

  loadUser: async () => {
    try {
      const token = localStorage.getItem('access_token')
      if (token) {
        const userData = await authAPI.getCurrentUser()
        set({
          user: userData.user,
          profile: userData.profile,
          isAuthenticated: true,
          isLoading: false,
        })
      } else {
        set({ isLoading: false })
      }
    } catch (error) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      set({
        user: null,
        profile: null,
        isAuthenticated: false,
        isLoading: false,
      })
    }
  },

  updateProfile: async (data) => {
    const response = await authAPI.updateProfile(data)
    set({
      user: response.user,
      profile: response.profile,
    })
  },
}))
