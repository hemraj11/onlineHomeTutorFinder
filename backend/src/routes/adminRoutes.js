import express from 'express';
import {
  getDashboardStats,
  getAllUsers,
  getUser,
  updateUserStatus,
  deleteUser,
  getPendingTutors,
  verifyTutor,
  getAdminLogs,
  getAllBookings,
  getReports,
} from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// All routes require admin role
router.use(protect, authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getAllUsers);
router.get('/users/:id', getUser);
router.put('/users/:id/status', updateUserStatus);
router.delete('/users/:id', deleteUser);

// Tutor verification
router.get('/tutors/pending', getPendingTutors);
router.put('/tutors/:id/verify', verifyTutor);

// Bookings
router.get('/bookings', getAllBookings);

// Reports & Logs
router.get('/reports', getReports);
router.get('/logs', getAdminLogs);

export default router;
