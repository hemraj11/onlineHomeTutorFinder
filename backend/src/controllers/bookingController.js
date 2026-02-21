import Booking from '../models/Booking.js';
import TutorProfile from '../models/TutorProfile.js';

// @desc    Create a new booking request
// @route   POST /api/bookings
// @access  Private (Student only)
export const createBooking = async (req, res) => {
  try {
    const { tutorId, subject, message, preferredSchedule, mode, startDate } = req.body;

    // Check if tutor exists
    const tutorProfile = await TutorProfile.findOne({ user: tutorId });
    if (!tutorProfile) {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found',
      });
    }

    // Check if there's already a pending booking
    const existingBooking = await Booking.findOne({
      student: req.user._id,
      tutor: tutorId,
      status: 'pending',
    });

    if (existingBooking) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request with this tutor',
      });
    }

    const booking = await Booking.create({
      student: req.user._id,
      tutor: tutorId,
      subject,
      message,
      preferredSchedule,
      mode,
      startDate,
      agreedRate: tutorProfile.hourlyRate,
    });

    await booking.populate([
      { path: 'student', select: 'name email avatar' },
      { path: 'tutor', select: 'name email avatar' },
    ]);

    res.status(201).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get student's bookings
// @route   GET /api/bookings/student
// @access  Private (Student only)
export const getStudentBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { student: req.user._id };
    if (status) {
      query.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const bookings = await Booking.find(query)
      .populate('tutor', 'name email avatar phone')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      data: bookings,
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

// @desc    Get tutor's booking requests
// @route   GET /api/bookings/tutor
// @access  Private (Tutor only)
export const getTutorBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = { tutor: req.user._id };
    if (status) {
      query.status = status;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const bookings = await Booking.find(query)
      .populate('student', 'name email avatar phone')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await Booking.countDocuments(query);

    res.json({
      success: true,
      data: bookings,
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

// @desc    Update booking status (accept/reject)
// @route   PUT /api/bookings/:id/status
// @access  Private (Tutor only)
export const updateBookingStatus = async (req, res) => {
  try {
    const { status, message } = req.body;

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user is the tutor for this booking
    if (booking.tutor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking',
      });
    }

    // Only pending bookings can be accepted/rejected
    if (booking.status !== 'pending' && ['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Can only accept or reject pending bookings',
      });
    }

    booking.status = status;
    booking.tutorResponse = {
      message: message || '',
      respondedAt: new Date(),
    };

    // If accepted, increment tutor's student count
    if (status === 'accepted') {
      await TutorProfile.findOneAndUpdate(
        { user: req.user._id },
        { $inc: { totalStudents: 1 } }
      );
    }

    await booking.save();

    await booking.populate([
      { path: 'student', select: 'name email avatar' },
      { path: 'tutor', select: 'name email avatar' },
    ]);

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Cancel booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user is part of this booking
    const isStudent = booking.student.toString() === req.user._id.toString();
    const isTutor = booking.tutor.toString() === req.user._id.toString();

    if (!isStudent && !isTutor && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this booking',
      });
    }

    // Only pending or accepted bookings can be cancelled
    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: 'This booking cannot be cancelled',
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.json({
      success: true,
      data: booking,
      message: 'Booking cancelled successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mark booking as completed
// @route   PUT /api/bookings/:id/complete
// @access  Private (Tutor only)
export const completeBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if user is the tutor for this booking
    if (booking.tutor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this booking',
      });
    }

    if (booking.status !== 'accepted') {
      return res.status(400).json({
        success: false,
        message: 'Only accepted bookings can be marked as completed',
      });
    }

    booking.status = 'completed';
    booking.endDate = new Date();
    await booking.save();

    res.json({
      success: true,
      data: booking,
      message: 'Booking marked as completed',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('student', 'name email avatar phone')
      .populate('tutor', 'name email avatar phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check authorization
    const isStudent = booking.student._id.toString() === req.user._id.toString();
    const isTutor = booking.tutor._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isStudent && !isTutor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this booking',
      });
    }

    res.json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
