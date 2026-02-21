import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import TutorProfile from '../models/TutorProfile.js';

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private (Student only)
export const createReview = async (req, res) => {
  try {
    const { tutorId, tutor, bookingId, booking: bookingIdFromReq, rating, title, comment } = req.body;

    // Normalize IDs
    const finalTutorId = tutorId || tutor;
    const finalBookingId = bookingId || bookingIdFromReq;

    // Check if booking exists and is completed
    if (finalBookingId) {
      const booking = await Booking.findById(finalBookingId);
      if (!booking) {
        return res.status(404).json({
          success: false,
          message: 'Booking not found',
        });
      }

      if (booking.student.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to review this booking',
        });
      }

      if (booking.status !== 'completed') {
        return res.status(400).json({
          success: false,
          message: 'Can only review completed bookings',
        });
      }
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({
      student: req.user._id,
      tutor: finalTutorId,
      booking: finalBookingId,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this tutor for this booking',
      });
    }

    const review = await Review.create({
      student: req.user._id,
      tutor: finalTutorId,
      booking: finalBookingId,
      rating,
      title,
      comment,
      isVerified: !!finalBookingId, // Verified if linked to a booking
    });

    await review.populate('student', 'name avatar');

    res.status(201).json({
      success: true,
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get reviews for a tutor
// @route   GET /api/reviews/tutor/:tutorId
// @access  Public
export const getTutorReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const reviews = await Review.find({ tutor: req.params.tutorId })
      .populate('student', 'name avatar')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    const total = await Review.countDocuments({ tutor: req.params.tutorId });

    // Calculate rating distribution
    const ratingStats = await Review.aggregate([
      { $match: { tutor: reviews[0]?.tutor } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    res.json({
      success: true,
      data: reviews,
      ratingStats,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get my reviews (as student)
// @route   GET /api/reviews/my-reviews
// @access  Private (Student only)
export const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ student: req.user._id })
      .populate('tutor', 'name avatar')
      .populate('booking', 'subject')
      .sort('-createdAt');

    res.json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get reviews about me (as tutor)
// @route   GET /api/reviews/about-me
// @access  Private (Tutor only)
export const getReviewsAboutMe = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const reviews = await Review.find({ tutor: req.user._id })
      .populate('student', 'name avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await Review.countDocuments({ tutor: req.user._id });

    // Get my profile rating
    const tutorProfile = await TutorProfile.findOne({ user: req.user._id });

    res.json({
      success: true,
      data: reviews,
      rating: tutorProfile?.rating || { average: 0, count: 0 },
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update a review
// @route   PUT /api/reviews/:id
// @access  Private (Review owner only)
export const updateReview = async (req, res) => {
  try {
    const { rating, title, comment } = req.body;

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    if (review.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this review',
      });
    }

    if (rating) review.rating = rating;
    if (title) review.title = title;
    if (comment) review.comment = comment;

    await review.save();

    res.json({
      success: true,
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private (Review owner or Admin)
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    const isOwner = review.student.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review',
      });
    }

    await review.deleteOne();

    res.json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Respond to a review
// @route   PUT /api/reviews/:id/respond
// @access  Private (Tutor only)
export const respondToReview = async (req, res) => {
  try {
    const { response } = req.body;

    if (!response) {
      return res.status(400).json({
        success: false,
        message: 'Response text is required',
      });
    }

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found',
      });
    }

    // Check if review belongs to this tutor
    if (review.tutor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to respond to this review',
      });
    }

    review.tutorResponse = response;
    await review.save();

    res.json({
      success: true,
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get review stats for current tutor
// @route   GET /api/reviews/stats/me
// @access  Private (Tutor only)
export const getReviewStats = async (req, res) => {
  try {
    const tutorId = req.user._id;

    // Total and Average from Tutor Profile
    const profile = await TutorProfile.findOne({ user: tutorId });

    // Rating distribution
    const distribution = await Review.aggregate([
      { $match: { tutor: tutorId } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    const ratingDistribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    distribution.forEach(d => {
      ratingDistribution[d._id] = d.count;
    });

    res.json({
      success: true,
      averageRating: profile?.rating?.average || 0,
      totalReviews: profile?.rating?.count || 0,
      ratingDistribution
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
