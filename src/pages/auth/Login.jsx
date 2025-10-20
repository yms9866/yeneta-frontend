import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import { BookOpen } from 'lucide-react'

const Login = () => {
  const navigate = useNavigate()
  const { login, isAuthenticated, user } = useAuthStore()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      redirectUser()
    }
  }, [isAuthenticated, user])

  const redirectUser = () => {
    switch (user?.role) {
      case 'STUDENT':
        navigate('/student/dashboard')
        break
      case 'TEACHER':
        navigate('/teacher/dashboard')
        break
      case 'ADMIN':
        navigate('/admin/dashboard')
        break
      default:
        navigate('/')
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await login(formData.email, formData.password)
      toast.success('Login successful!')
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-gold-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center">
          <div className="flex justify-center">
            <BookOpen className="h-12 w-12 text-primary-600" />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-gray-900">Yeneta</h2>
          <p className="mt-2 text-sm text-gray-600">
            Ethiopian Orthodox Church Teaching Platform
          </p>
          <h3 className="mt-4 text-xl font-semibold text-gray-900">Sign in to your account</h3>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="input-field mt-1"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="input-field mt-1"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center space-y-2">
          <p className="text-sm text-gray-600">Don't have an account?</p>
          <div className="flex gap-4 justify-center">
            <Link to="/register/student" className="text-sm font-medium text-primary-600 hover:text-primary-500">
              Register as Student
            </Link>
            <span className="text-gray-300">|</span>
            <Link to="/register/teacher" className="text-sm font-medium text-primary-600 hover:text-primary-500">
              Register as Teacher
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
