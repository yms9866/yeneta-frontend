import React, { useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

function CustomTimeSlotRequestForm({ course, onSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    requestedDate: '',
    requestedStartTime: '',
    requestedEndTime: '',
    meetingType: 'ZOOM',
    studentMessage: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Combine date and time
      const startDateTime = `${formData.requestedDate}T${formData.requestedStartTime}:00`;
      const endDateTime = `${formData.requestedDate}T${formData.requestedEndTime}:00`;

      const response = await api.post('/bookings/custom-timeslot-request/create/', {
        course_id: course.id,
        requested_start_datetime: startDateTime,
        requested_end_datetime: endDateTime,
        meeting_type: formData.meetingType,
        student_message: formData.studentMessage
      });

      toast.success('Time slot request submitted successfully!');
      if (onSuccess) onSuccess(response.data.request);
    } catch (error) {
      const errorMsg = error.response?.data?.requested_start_datetime?.[0] 
        || error.response?.data?.requested_end_datetime?.[0]
        || error.response?.data?.error 
        || error.response?.data?.non_field_errors?.[0]
        || 'Failed to submit request';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-gray-900">Request Custom Time Slot</h3>
        {onCancel && (
          <button
            onClick={onCancel}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <p className="text-gray-600 mb-4">
        Don't see a time that works for you? Request a custom time and <strong>{course.teacher_name}</strong> will review it.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            required
            min={new Date().toISOString().split('T')[0]}
            value={formData.requestedDate}
            onChange={(e) => setFormData({...formData, requestedDate: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              required
              value={formData.requestedStartTime}
              onChange={(e) => setFormData({...formData, requestedStartTime: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              required
              value={formData.requestedEndTime}
              onChange={(e) => setFormData({...formData, requestedEndTime: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Meeting Type
          </label>
          <select
            value={formData.meetingType}
            onChange={(e) => setFormData({...formData, meetingType: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ZOOM">Zoom Meeting</option>
            <option value="IN_APP">In-App Video Call</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Message to Teacher (Optional)
          </label>
          <textarea
            rows="3"
            placeholder="Explain why you need this specific time (e.g., work schedule, other commitments)..."
            value={formData.studentMessage}
            onChange={(e) => setFormData({...formData, studentMessage: e.target.value})}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Adding a message helps the teacher understand your situation
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium transition-colors"
          >
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default CustomTimeSlotRequestForm;
