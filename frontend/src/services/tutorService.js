import api from './api';

export const tutorService = {
  // Public
  getTutors: async (params = {}) => {
    const response = await api.get('/tutors', { params });
    return response.data;
  },

  getTutor: async (id) => {
    const response = await api.get(`/tutors/${id}`);
    return response.data;
  },

  // Alias for getTutor to support TutorDetails usage
  getTutorById: async (id) => {
    const response = await api.get(`/tutors/${id}`);
    return response.data;
  },

  getTutorByUserId: async (userId) => {
    const response = await api.get(`/tutors/user/${userId}`);
    return response.data;
  },

  getFeaturedTutors: async () => {
    const response = await api.get('/tutors/featured');
    return response.data;
  },

  getTutorReviews: async (tutorId) => {
    const response = await api.get(`/reviews/tutor/${tutorId}`);
    return response.data;
  },

  // Private (Tutor)
  getMyProfile: async () => {
    const response = await api.get('/tutors/profile/me');
    return response.data;
  },

  // Alias for getMyProfile to support Availability usage
  getProfile: async () => {
    const response = await api.get('/tutors/profile/me');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/tutors/profile', data);
    return response.data;
  },

  updateAvailability: async (availability) => {
    // Send availability wrapped in an object if backend expects req.body.availability
    // The controller destructures availability from req.body
    const response = await api.put('/tutors/profile', { availability });
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await api.get('/tutors/dashboard');
    return response.data;
  },

  getMyBookings: async (params = {}) => {
    const response = await api.get('/bookings/tutor', { params });
    return response.data;
  },

  getMyReviews: async (params = {}) => {
    const response = await api.get('/reviews/about-me', { params });
    return response.data;
  },

  updateBookingStatus: async (id, data) => {
    const response = await api.put(`/bookings/${id}/status`, data);
    return response.data;
  },

  uploadProfileImage: async (formData) => {
    const response = await api.put('/tutors/profile/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getReviewStats: async () => {
    const response = await api.get('/reviews/stats/me');
    return response.data;
  },

  respondToReview: async (reviewId, data) => {
    const response = await api.put(`/reviews/${reviewId}/respond`, data);
    return response.data;
  },

  getEarningsStats: async () => {
    const response = await api.get('/tutors/earnings/stats');
    return response.data;
  },

  getEarningsHistory: async (params = {}) => {
    const response = await api.get('/tutors/earnings/history', { params });
    return response.data;
  },
};

export default tutorService;
