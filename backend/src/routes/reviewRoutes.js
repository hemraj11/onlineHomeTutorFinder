import express from 'express';
import {
  createReview,
  getTutorReviews,
  getMyReviews,
  getReviewsAboutMe,
  updateReview,
  deleteReview,
  respondToReview,
  getReviewStats,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Public routes
router.get('/tutor/:tutorId', getTutorReviews);

// Protected routes
router.use(protect);

// Student routes
router.post('/', authorize('student'), createReview);
router.get('/my-reviews', authorize('student'), getMyReviews);
router.put('/:id', authorize('student'), updateReview);

// Tutor routes
router.get('/about-me', authorize('tutor'), getReviewsAboutMe);
router.get('/stats/me', authorize('tutor'), getReviewStats);
router.put('/:id/respond', authorize('tutor'), respondToReview);

// Shared delete (student owner or admin)
router.delete('/:id', deleteReview);

export default router;
