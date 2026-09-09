import React, { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Clock, Calendar, MessageSquare, User, Mail, CheckCircle, XCircle } from 'lucide-react';

function CustomTimeSlotRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('PENDING');
  const [respondingTo, setRespondingTo] = useState(null);
  const [response, setResponse] = useState('');
  const [responding, setResponding] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/bookings/custom-timeslot-requests/teacher/?status=${filter}`);
      const data = Array.isArray(res.data) ? res.data : (res.data.results || []);
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (requestId, action) => {
    const actionText = action === 'APPROVE' ? 'approve' : 'decline';
    if (!window.confirm(`Are you sure you want to ${actionText} this request?`)) return;

    setResponding(true);
    try {
      await api.post(`/bookings/custom-timeslot-requests/${requestId}/respond/`, {
        action,
        teacher_response: response
      });
      
      toast.success(action === 'APPROVE' ? 'Request approved and time slot created!' : 'Request declined');
      setRespondingTo(null);
      setResponse('');
      fetchRequests();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to respond to request';
      toast.error(errorMsg);
    } finally {
      setResponding(false);
    }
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

  const calculateDuration = (start, end) => {
    const diff = new Date(end) - new Date(start);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Custom Time Slot Requests</h1>
            <p className="text-gray-600 mt-2">
              Review and respond to custom time slot requests from students
            </p>
          </div>
          
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-xs"
          >
            <option value="PENDING">Pending Requests</option>
            <option value="APPROVED">Approved</option>
            <option value="DECLINED">Declined</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No {filter.toLowerCase()} requests
            </h3>
            <p className="text-gray-600">
              {filter === 'PENDING' 
                ? "You'll see custom time slot requests from students here"
                : `No ${filter.toLowerCase()} requests to display`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map(request => (
              <div key={request.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
                <div className="p-6">
                  {/* Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{request.course_title}</h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {request.student_name}
                        </div>
                        <div className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {request.student_email}
                        </div>
                      </div>
                    </div>
                    {request.status !== 'PENDING' && (
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        request.status === 'APPROVED' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {request.status}
                      </span>
                    )}
                  </div>

                  {/* Requested Time */}
                  <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg mb-4">
                    {/* Conflict Warning */}
                    {request.conflict_info?.has_conflicts && (
                      <div className="bg-amber-50 border-l-4 border-amber-400 p-4 mb-4 rounded">
                        <div className="flex">
                          <div className="flex-shrink-0">
                            <svg className="h-5 w-5 text-amber-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div className="ml-3">
                            <p className="text-sm text-amber-700">
                              {request.conflict_info.message}
                              {request.conflict_info.conflicts?.conflicts?.length > 0 && (
                                <ul className="list-disc pl-5 mt-1">
                                  {request.conflict_info.conflicts.conflicts.map((conflict, idx) => (
                                    <li key={idx} className="text-amber-700 text-sm">{conflict}</li>
                                  ))}
                                </ul>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <p className="font-semibold text-blue-900 mb-3 text-lg">📅 Requested Time:</p>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="flex items-start gap-2">
                        <Calendar className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-sm text-blue-700">Date & Time</p>
                          <p className="font-medium text-blue-900">
                            {formatDateTime(request.requested_start_datetime)}
                          </p>
                          <p className="text-sm text-blue-700">
                            to {new Date(request.requested_end_datetime).toLocaleTimeString('en-US', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-sm text-blue-700">Duration</p>
                          <p className="font-medium text-blue-900">
                            {calculateDuration(request.requested_start_datetime, request.requested_end_datetime)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <MessageSquare className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-sm text-blue-700">Meeting Type</p>
                          <p className="font-medium text-blue-900">{request.meeting_type}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Student Message */}
                  {request.student_message && (
                    <div className="mb-4 bg-gray-50 border border-gray-200 p-4 rounded-lg">
                      <p className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                        <MessageSquare className="w-5 h-5" />
                        Student's Message:
                      </p>
                      <p className="text-gray-800 leading-relaxed">{request.student_message}</p>
                    </div>
                  )}

                  {/* Response Section for Pending Requests */}
                  {request.status === 'PENDING' && (
                    <div className="space-y-3 pt-4 border-t">
                      <label className="block text-sm font-medium text-gray-700">
                        Your Response (Optional)
                      </label>
                      <textarea
                        placeholder="Add a message to the student (e.g., 'Happy to accommodate!' or 'Sorry, I have another commitment...')"
                        value={respondingTo === request.id ? response : ''}
                        onFocus={() => setRespondingTo(request.id)}
                        onChange={(e) => setResponse(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows="2"
                      />
                      
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleRespond(request.id, 'APPROVE')}
                          disabled={responding}
                          className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                        >
                          <CheckCircle className="w-5 h-5" />
                          {responding ? 'Processing...' : 'Approve & Create Time Slot'}
                        </button>
                        <button
                          onClick={() => handleRespond(request.id, 'DECLINE')}
                          disabled={responding}
                          className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-3 px-4 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
                        >
                          <XCircle className="w-5 h-5" />
                          {responding ? 'Processing...' : 'Decline Request'}
                        </button>
                      </div>

                      <p className="text-xs text-gray-500 text-center">
                        💡 When you approve, a time slot will be automatically created and the student will be booked
                      </p>
                    </div>
                  )}

                  {/* Teacher Response (for approved/declined) */}
                  {request.teacher_response && request.status !== 'PENDING' && (
                    <div className={`mt-4 p-4 rounded-lg border ${
                      request.status === 'APPROVED' 
                        ? 'bg-green-50 border-green-200' 
                        : 'bg-red-50 border-red-200'
                    }`}>
                      <p className={`font-semibold mb-2 flex items-center gap-2 ${
                        request.status === 'APPROVED' ? 'text-green-900' : 'text-red-900'
                      }`}>
                        <MessageSquare className="w-5 h-5" />
                        Your Response:
                      </p>
                      <p className={request.status === 'APPROVED' ? 'text-green-800' : 'text-red-800'}>
                        {request.teacher_response}
                      </p>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex justify-between items-center pt-4 border-t mt-4">
                    <p className="text-sm text-gray-500">
                      Requested on {new Date(request.requested_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                    {request.responded_at && (
                      <p className="text-sm text-gray-500">
                        Responded on {new Date(request.responded_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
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

export default CustomTimeSlotRequests;
