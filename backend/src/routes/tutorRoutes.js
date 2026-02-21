import express from 'express';
import {
  getTutors,
  getTutor,
  getTutorByUserId,
  updateTutorProfile,
  getMyTutorProfile,
  getFeaturedTutors,
  getDashboardStats,
  uploadTutorImage,
  getEarningsStats,
  getEarningsHistory,
} from '../controllers/tutorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { uploadSingle } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getTutors);
router.get('/featured', getFeaturedTutors);
router.get('/user/:userId', getTutorByUserId);
router.get('/:id', getTutor);

// Private routes (Tutor only)
router.get('/dashboard', protect, authorize('tutor'), getDashboardStats);
router.get('/profile/me', protect, authorize('tutor'), getMyTutorProfile);
router.put('/profile', protect, authorize('tutor'), updateTutorProfile);
router.put('/profile/image', protect, authorize('tutor'), uploadSingle('profileImage'), uploadTutorImage);
router.get('/earnings/stats', protect, authorize('tutor'), getEarningsStats);
router.get('/earnings/history', protect, authorize('tutor'), getEarningsHistory);

export default router;
