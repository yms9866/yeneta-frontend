import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../../api/auth'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import { BookOpen, Upload } from 'lucide-react'

const TeacherRegister = () => {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    phone: '',
    bio: '',
    qualifications: '',
    qualification_document: null,
    years_of_experience: 0,
    specializations: '',
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    if (e.target.name === 'qualification_document') {
      setFormData({ ...formData, qualification_document: e.target.files[0] })
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.password !== formData.password_confirm) {
      toast.error('Passwords do not match')
      return
    }

    if (!formData.qualification_document) {
      toast.error('Please upload your qualification document')
      return
    }

    setLoading(true)

    try {
      // Register the teacher
      await authAPI.registerTeacher(formData)
      
      // Automatically log in the teacher
      await login(formData.email, formData.password)
      
      toast.success('Registration submitted! Please wait for admin approval.')
      
      // Redirect to waiting approval page
      navigate('/teacher/waiting-approval', { replace: true })
      
    } catch (error) {
      const errors = error.response?.data
      if (errors) {
        Object.keys(errors).forEach(key => {
          toast.error(`${key}: ${errors[key]}`)
        })
      } else {
        toast.error('Registration failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-gold-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-xl">
        <div className="text-center mb-8">
          <div className="flex justify-center">
            <BookOpen className="h-12 w-12 text-primary-600" />
          </div>
          <h2 className="mt-4 text-3xl font-bold text-gray-900">Teacher Registration</h2>
          <p className="mt-2 text-sm text-gray-600">
            Share your knowledge with students seeking Orthodox teachings
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">First Name</label>
              <input
                name="first_name"
                type="text"
                required
                value={formData.first_name}
                onChange={handleChange}
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Last Name</label>
              <input
                name="last_name"
                type="text"
                required
                value={formData.last_name}
                onChange={handleChange}
                className="input-field mt-1"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email Address</label>
            <input
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="input-field mt-1"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Password</label>
              <input
                name="password"
                type="password"
                required
                minLength={8}
                value={formData.password}
                onChange={handleChange}
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
              <input
                name="password_confirm"
                type="password"
                required
                minLength={8}
                value={formData.password_confirm}
                onChange={handleChange}
                className="input-field mt-1"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Phone Number</label>
            <input
              name="phone"
              type="tel"
              required
              value={formData.phone}
              onChange={handleChange}
              className="input-field mt-1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Biography</label>
            <textarea
              name="bio"
              required
              rows={3}
              value={formData.bio}
              onChange={handleChange}
              className="input-field mt-1"
              placeholder="Tell us about yourself and your teaching experience..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Qualifications</label>
            <textarea
              name="qualifications"
              required
              rows={3}
              value={formData.qualifications}
              onChange={handleChange}
              className="input-field mt-1"
              placeholder="List your educational background and certifications..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Years of Experience</label>
            <input
              name="years_of_experience"
              type="number"
              required
              min="0"
              value={formData.years_of_experience}
              onChange={handleChange}
              className="input-field mt-1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Specializations</label>
            <input
              name="specializations"
              type="text"
              required
              value={formData.specializations}
              onChange={handleChange}
              className="input-field mt-1"
              placeholder="e.g., Bible Study, Ge'ez Language, Church History (comma-separated)"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Qualification Document</label>
            <div className="mt-1 flex items-center">
              <label className="cursor-pointer btn-secondary flex items-center">
                <Upload size={18} className="mr-2" />
                {formData.qualification_document ? 'Change File' : 'Upload File'}
                <input
                  name="qualification_document"
                  type="file"
                  required
                  onChange={handleChange}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                />
              </label>
              {formData.qualification_document && (
                <span className="ml-3 text-sm text-gray-600">
                  {formData.qualification_document.name}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Upload your certificate, degree, or proof of qualification
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>

        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default TeacherRegister
