import React, { useEffect, useState } from 'react'
import Layout from '../../components/Layout'
import { adminAPI } from '../../api/admin'
import toast from 'react-hot-toast'
import { CheckCircle, XCircle } from 'lucide-react'

const PendingTeachers = () => {
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTeachers()
  }, [])

  const loadTeachers = async () => {
    try {
      const data = await adminAPI.getPendingTeachers()
      setTeachers(data.results || data)
    } catch (error) {
      toast.error('Failed to load teachers')
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (teacherId) => {
    try {
      await adminAPI.approveTeacher(teacherId, { approval_status: 'APPROVED' })
      toast.success('Teacher approved')
      loadTeachers()
    } catch (error) {
      toast.error('Failed to approve')
    }
  }

  const handleReject = async (teacherId) => {
    const reason = prompt('Enter rejection reason:')
    if (!reason) return

    try {
      await adminAPI.approveTeacher(teacherId, {
        approval_status: 'REJECTED',
        rejection_reason: reason
      })
      toast.success('Teacher rejected')
      loadTeachers()
    } catch (error) {
      toast.error('Failed to reject')
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Pending Teachers</h1>

        {teachers.length > 0 ? (
          <div className="space-y-4">
            {teachers.map((teacher) => (
              <div key={teacher.id} className="card">
                <h3 className="text-xl font-bold mb-2">{teacher.user.full_name}</h3>
                <p className="text-gray-600 mb-2">{teacher.user.email}</p>
                <p className="text-sm text-gray-600 mb-3">{teacher.bio}</p>
                <div className="text-sm space-y-1 mb-4">
                  <p><strong>Experience:</strong> {teacher.years_of_experience} years</p>
                  <p><strong>Specializations:</strong> {teacher.specializations}</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => handleApprove(teacher.id)} className="btn-primary flex items-center">
                    <CheckCircle size={18} className="mr-2" />
                    Approve
                  </button>
                  <button onClick={() => handleReject(teacher.id)} className="btn-secondary flex items-center">
                    <XCircle size={18} className="mr-2" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <p className="text-gray-600">No pending applications</p>
          </div>
        )}
      </div>
    </Layout>
  )
}

export default PendingTeachers
