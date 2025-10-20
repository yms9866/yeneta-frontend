/**
 * Course Approval API Functions
 * For admin dashboard to approve/decline courses
 */
import api from './axios';

/**
 * Get all pending courses (Admin only)
 * @returns {Promise} Array of pending courses
 */
export const getPendingCourses = async () => {
  try {
    const response = await api.get('/courses/pending/');
    // Ensure we always return an array
    const data = response.data;
    return Array.isArray(data) ? data : (data.results || []);
  } catch (error) {
    console.error('Error fetching pending courses:', error);
    console.error('Error details:', error.response?.data);
    throw error;
  }
};

/**
 * Approve a course (Admin only)
 * @param {number} courseId - The ID of the course to approve
 * @returns {Promise} Approved course data
 */
export const approveCourse = async (courseId) => {
  try {
    const response = await api.post(`/courses/${courseId}/approve/`);
    return response.data;
  } catch (error) {
    console.error('Error approving course:', error);
    throw error;
  }
};

/**
 * Decline a course (Admin only)
 * @param {number} courseId - The ID of the course to decline
 * @param {string} rejectionReason - Reason for declining
 * @returns {Promise} Declined course data
 */
export const declineCourse = async (courseId, rejectionReason) => {
  try {
    const response = await api.post(`/courses/${courseId}/decline/`, {
      rejection_reason: rejectionReason
    });
    return response.data;
  } catch (error) {
    console.error('Error declining course:', error);
    throw error;
  }
};

/**
 * Get course approval statistics (for dashboard widgets)
 * @returns {Promise} Object with counts
 */
export const getCourseStats = async () => {
  try {
    // Get all courses (admin sees all)
    const allCoursesResponse = await api.get('/courses/');
    const allCourses = allCoursesResponse.data;
    
    // Get pending courses
    const pendingCoursesResponse = await api.get('/courses/pending/');
    const pendingCourses = pendingCoursesResponse.data;
    
    return {
      total: allCourses.length,
      approved: allCourses.filter(c => c.is_approved).length,
      pending: pendingCourses.length,
      declined: allCourses.filter(c => !c.is_approved && c.rejection_reason).length
    };
  } catch (error) {
    console.error('Error fetching course stats:', error);
    throw error;
  }
};

export default {
  getPendingCourses,
  approveCourse,
  declineCourse,
  getCourseStats
};
