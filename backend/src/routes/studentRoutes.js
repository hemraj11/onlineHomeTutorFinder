import express from 'express';
import {
  getMyStudentProfile,
  updateStudentProfile,
  getStudentDashboard,
  uploadStudentImage,
} from '../controllers/studentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { uploadSingle } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All routes require student role
router.use(protect, authorize('student'));

router.get('/me', getMyStudentProfile);
router.put('/profile', updateStudentProfile);
router.put('/profile/image', uploadSingle('profileImage'), uploadStudentImage);
router.get('/dashboard', getStudentDashboard);

export default router;
