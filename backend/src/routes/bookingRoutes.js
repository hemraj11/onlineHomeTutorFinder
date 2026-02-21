import express from 'express';
import {
  createBooking,
  getStudentBookings,
  getTutorBookings,
  updateBookingStatus,
  cancelBooking,
  completeBooking,
  getBooking,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Protected routes
router.use(protect);

// Student routes
router.post('/', authorize('student'), createBooking);
router.get('/student', authorize('student'), getStudentBookings);

// Tutor routes
router.get('/tutor', authorize('tutor'), getTutorBookings);
router.put('/:id/status', authorize('tutor'), updateBookingStatus);
router.put('/:id/complete', authorize('tutor'), completeBooking);

// Shared routes
router.get('/:id', getBooking);
router.put('/:id/cancel', cancelBooking);

export default router;
