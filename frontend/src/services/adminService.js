import api from './api';

export const adminService = {
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  // User management
  getAllUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  getUser: async (id) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  updateUserStatus: async (id, isActive) => {
    const response = await api.put(`/admin/users/${id}/status`, { isActive });
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  // Tutor verification
  getPendingTutors: async (params = {}) => {
    const response = await api.get('/admin/tutors/pending', { params });
    return response.data;
  },

  verifyTutor: async (id, status, note = '') => {
    const response = await api.put(`/admin/tutors/${id}/verify`, { status, note });
    return response.data;
  },

  // Bookings
  getAllBookings: async (params = {}) => {
    const response = await api.get('/admin/bookings', { params });
    return response.data;
  },

  // Reports & Logs
  getReports: async () => {
    const response = await api.get('/admin/reports');
    return response.data;
  },

  getLogs: async (params = {}) => {
    const response = await api.get('/admin/logs', { params });
    return response.data;
  },
};

export default adminService;
