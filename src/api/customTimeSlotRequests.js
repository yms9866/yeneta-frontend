/**
 * Custom Time Slot Request API Functions
 */
import api from './axios';

/**
 * Student creates a custom time slot request
 * @param {Object} data - Request data
 * @param {number} data.course_id - Course ID
 * @param {string} data.requested_start_datetime - ISO datetime string
 * @param {string} data.requested_end_datetime - ISO datetime string
 * @param {string} data.meeting_type - 'ZOOM' or 'IN_APP'
 * @param {string} data.student_message - Optional message
 * @returns {Promise}
 */
export const createCustomTimeSlotRequest = async (data) => {
  try {
    const response = await api.post('/bookings/custom-timeslot-request/create/', data);
    return response.data;
  } catch (error) {
    console.error('Error creating custom time slot request:', error);
    throw error;
  }
};

/**
 * Get student's custom time slot requests
 * @returns {Promise}
 */
export const getMyCustomTimeSlotRequests = async () => {
  try {
    const response = await api.get('/bookings/custom-timeslot-requests/');
    return response.data;
  } catch (error) {
    console.error('Error fetching custom time slot requests:', error);
    throw error;
  }
};

/**
 * Get teacher's received custom time slot requests
 * @param {string} status - Optional status filter: 'PENDING', 'APPROVED', 'DECLINED'
 * @returns {Promise}
 */
export const getTeacherCustomTimeSlotRequests = async (status = 'PENDING') => {
  try {
    const response = await api.get(`/bookings/custom-timeslot-requests/teacher/?status=${status}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching teacher custom time slot requests:', error);
    throw error;
  }
};

/**
 * Teacher responds to a custom time slot request
 * @param {number} requestId - Request ID
 * @param {string} action - 'APPROVE' or 'DECLINE'
 * @param {string} teacherResponse - Optional response message
 * @returns {Promise}
 */
export const respondToCustomTimeSlotRequest = async (requestId, action, teacherResponse = '') => {
  try {
    const response = await api.post(`/bookings/custom-timeslot-requests/${requestId}/respond/`, {
      action,
      teacher_response: teacherResponse
    });
    return response.data;
  } catch (error) {
    console.error('Error responding to custom time slot request:', error);
    throw error;
  }
};

/**
 * Student cancels their pending custom time slot request
 * @param {number} requestId - Request ID
 * @returns {Promise}
 */
export const cancelCustomTimeSlotRequest = async (requestId) => {
  try {
    const response = await api.post(`/bookings/custom-timeslot-requests/${requestId}/cancel/`);
    return response.data;
  } catch (error) {
    console.error('Error cancelling custom time slot request:', error);
    throw error;
  }
};

export default {
  createCustomTimeSlotRequest,
  getMyCustomTimeSlotRequests,
  getTeacherCustomTimeSlotRequests,
  respondToCustomTimeSlotRequest,
  cancelCustomTimeSlotRequest
};
