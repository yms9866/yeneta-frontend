import { useEffect, useRef, useCallback } from 'react'
import { useAuthStore } from '../store/authStore'
import toast from 'react-hot-toast'

/**
 * Custom hook to handle user inactivity timeout based on role
 * - Students: 60 minutes inactivity timeout
 * - Teachers: 30 minutes inactivity timeout
 * - Admins: 15 minutes inactivity timeout
 */
export const useInactivityTimeout = () => {
  const { user, isAuthenticated, logout } = useAuthStore()
  const timeoutRef = useRef(null)
  const warningTimeoutRef = useRef(null)
  const hasShownWarning = useRef(false)

  // Get timeout duration based on user role (in milliseconds)
  const getTimeoutDuration = useCallback(() => {
    if (!user?.role) return null
    
    switch (user.role) {
      case 'STUDENT':
        return 60 * 60 * 1000 // 60 minutes
      case 'TEACHER':
        return 30 * 60 * 1000 // 30 minutes
      case 'ADMIN':
        return 15 * 60 * 1000 // 15 minutes
      default:
        return 30 * 60 * 1000 // Default 30 minutes
    }
  }, [user])

  // Get warning time (2 minutes before timeout)
  const getWarningTime = useCallback(() => {
    const timeout = getTimeoutDuration()
    return timeout ? timeout - (2 * 60 * 1000) : null
  }, [getTimeoutDuration])

  // Reset all timers
  const resetTimer = useCallback(() => {
    // Clear existing timers
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    if (warningTimeoutRef.current) {
      clearTimeout(warningTimeoutRef.current)
    }

    // Reset warning flag
    hasShownWarning.current = false

    // Only set new timers if user is authenticated
    if (!isAuthenticated) return

    const timeoutDuration = getTimeoutDuration()
    const warningTime = getWarningTime()

    if (!timeoutDuration) return

    // Set warning timer (2 minutes before logout)
    if (warningTime > 0) {
      warningTimeoutRef.current = setTimeout(() => {
        if (!hasShownWarning.current) {
          hasShownWarning.current = true
          toast('You will be logged out due to inactivity in 2 minutes. Move your mouse or press any key to stay logged in.', {
            duration: 10000,
            icon: '⚠️',
            style: {
              background: '#FEF3C7',
              color: '#92400E',
            },
          })
        }
      }, warningTime)
    }

    // Set logout timer
    timeoutRef.current = setTimeout(() => {
      toast.error('You have been logged out due to inactivity.')
      logout()
    }, timeoutDuration)
  }, [isAuthenticated, getTimeoutDuration, getWarningTime, logout])

  // Track user activity
  useEffect(() => {
    if (!isAuthenticated) return

    // Events that indicate user activity
    const events = [
      'mousedown',
      'mousemove',
      'keypress',
      'scroll',
      'touchstart',
      'click',
    ]

    // Reset timer on any user activity
    const handleActivity = () => {
      resetTimer()
    }

    // Add event listeners
    events.forEach(event => {
      document.addEventListener(event, handleActivity)
    })

    // Initialize timer
    resetTimer()

    // Cleanup
    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleActivity)
      })
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
      if (warningTimeoutRef.current) {
        clearTimeout(warningTimeoutRef.current)
      }
    }
  }, [isAuthenticated, resetTimer])

  return null
}
