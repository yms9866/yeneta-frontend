import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Clock, Calendar, MessageSquare, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

function MyCustomRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await api.get('/bookings/custom-timeslot-requests/');
      const data = Array.isArray(response.data) ? response.data : (response.data.results || []);
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const cancelRequest = async (requestId) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) return;

    try {
      await api.post(`/bookings/custom-timeslot-requests/${requestId}/cancel/`);
      toast.success('Request cancelled successfully');
      fetchRequests();
    } catch (error) {
      toast.error('Failed to cancel request');
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: AlertCircle },
      APPROVED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
      DECLINED: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
      CANCELLED: { bg: 'bg-gray-100', text: 'text-gray-800', icon: XCircle }
    };
    const style = styles[status] || styles.PENDING;
    const Icon = style.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${style.bg} ${style.text}`}>
        <Icon className="w-4 h-4" />
        {status}
      </span>
    );
  };

  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Custom Time Slot Requests</h1>
          <p className="text-gray-600 mt-2">
            Track your custom time slot requests and see teacher responses
          </p>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Custom Requests Yet</h3>
            <p className="text-gray-600 mb-4">
              When you browse courses, you can request custom time slots that work better for your schedule
            </p>
            <a
              href="/student/courses"
              className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Courses
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map(request => (
              <div key={request.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{request.course_title}</h3>
                      <p className="text-gray-600">Teacher: {request.teacher_name}</p>
                    </div>
                    {getStatusBadge(request.status)}
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Requested Time:</p>
                        <p className="font-medium text-gray-900">
                          {formatDateTime(request.requested_start_datetime)}
                        </p>
                        <p className="text-sm text-gray-600">
                          to {new Date(request.requested_end_datetime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-600">Meeting Type:</p>
                        <p className="font-medium text-gray-900">{request.meeting_type}</p>
                      </div>
                    </div>
                  </div>

                  {request.student_message && (
                    <div className="mb-4 bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-start gap-2">
                        <MessageSquare className="w-5 h-5 text-gray-600 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-sm text-gray-600 font-medium mb-1">Your Message:</p>
                          <p className="text-gray-800">{request.student_message}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {request.teacher_response && (
                    <div className={`mb-4 p-4 rounded-lg ${
                      request.status === 'APPROVED' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                    }`}>
                      <div className="flex items-start gap-2">
                        <MessageSquare className={`w-5 h-5 mt-0.5 ${
                          request.status === 'APPROVED' ? 'text-green-600' : 'text-red-600'
                        }`} />
                        <div className="flex-1">
                          <p className={`text-sm font-medium mb-1 ${
                            request.status === 'APPROVED' ? 'text-green-800' : 'text-red-800'
                          }`}>
                            Teacher's Response:
                          </p>
                          <p className={request.status === 'APPROVED' ? 'text-green-900' : 'text-red-900'}>
                            {request.teacher_response}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {request.status === 'APPROVED' && (
                    <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <p className="text-green-800 font-medium">
                          ✓ Request Approved! Your time slot has been created and you're automatically booked.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-4 border-t">
                    <p className="text-sm text-gray-500">
                      Requested {new Date(request.requested_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </p>
                    
                    {request.status === 'PENDING' && (
                      <button
                        onClick={() => cancelRequest(request.id)}
                        className="text-red-600 hover:text-red-800 font-medium text-sm"
                      >
                        Cancel Request
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default MyCustomRequests;
