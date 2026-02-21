import User from '../models/User.js';
import TutorProfile from '../models/TutorProfile.js';
import StudentProfile from '../models/StudentProfile.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import AdminLog from '../models/AdminLog.js';

// Helper to create admin log
const createLog = async (admin, action, targetType, targetId, description, req) => {
  await AdminLog.create({
    admin,
    action,
    targetType,
    targetId,
    description,
    ipAddress: req.ip,
    userAgent: req.get('User-Agent'),
  });
};

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTutors = await User.countDocuments({ role: 'tutor' });
    const verifiedTutors = await TutorProfile.countDocuments({ isVerified: true });
    const pendingVerifications = await TutorProfile.countDocuments({
      verificationStatus: 'pending',
    });
    const totalBookings = await Booking.countDocuments();
    const activeBookings = await Booking.countDocuments({ status: 'accepted' });
    const totalReviews = await Review.countDocuments();

    // Recent registrations
    const recentUsers = await User.find()
      .select('name email role createdAt')
      .sort('-createdAt')
      .limit(5);

    // Recent bookings
    const recentBookings = await Booking.find()
      .populate('student', 'name')
      .populate('tutor', 'name')
      .sort('-createdAt')
      .limit(5);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers,
          totalStudents,
          totalTutors,
          verifiedTutors,
          pendingVerifications,
          totalBookings,
          activeBookings,
          totalReviews,
        },
        recentUsers,
        recentBookings,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
export const getAllUsers = async (req, res) => {
  try {
    const { role, status, search, page = 1, limit = 10 } = req.query;

    const query = {};

    if (role) query.role = role;
    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);

    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      data: users,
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

// @desc    Get single user
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
export const getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    let profile = null;
    if (user.role === 'tutor') {
      profile = await TutorProfile.findOne({ user: user._id });
    } else if (user.role === 'student') {
      profile = await StudentProfile.findOne({ user: user._id });
    }

    res.json({
      success: true,
      data: { user, profile },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update user status (activate/deactivate)
// @route   PUT /api/admin/users/:id/status
// @access  Private (Admin only)
export const updateUserStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Prevent deactivating admin accounts
    if (user.role === 'admin' && !isActive) {
      return res.status(400).json({
        success: false,
        message: 'Cannot deactivate admin accounts',
      });
    }

    user.isActive = isActive;
    await user.save();

    await createLog(
      req.user._id,
      isActive ? 'user_unbanned' : 'user_banned',
      'user',
      user._id,
      `User ${user.name} was ${isActive ? 'activated' : 'deactivated'}`,
      req
    );

    res.json({
      success: true,
      data: user,
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin only)
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Prevent deleting admin accounts
    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin accounts',
      });
    }

    // Delete related profiles
    if (user.role === 'tutor') {
      await TutorProfile.deleteOne({ user: user._id });
    } else if (user.role === 'student') {
      await StudentProfile.deleteOne({ user: user._id });
    }

    // Delete related bookings and reviews
    await Booking.deleteMany({
      $or: [{ student: user._id }, { tutor: user._id }],
    });
    await Review.deleteMany({
      $or: [{ student: user._id }, { tutor: user._id }],
    });

    await user.deleteOne();

    await createLog(
      req.user._id,
      'user_deleted',
      'user',
      req.params.id,
      `User ${user.name} (${user.email}) was deleted`,
      req
    );

    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get pending tutor verifications
// @route   GET /api/admin/tutors/pending
// @access  Private (Admin only)
export const getPendingTutors = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const tutors = await TutorProfile.find({ verificationStatus: 'pending' })
      .populate('user', 'name email phone createdAt')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await TutorProfile.countDocuments({ verificationStatus: 'pending' });

    res.json({
      success: true,
      data: tutors,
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

// @desc    Verify tutor
// @route   PUT /api/admin/tutors/:id/verify
// @access  Private (Admin only)
export const verifyTutor = async (req, res) => {
  try {
    const { status, note } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either approved or rejected',
      });
    }

    const tutor = await TutorProfile.findById(req.params.id).populate('user', 'name email');

    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor profile not found',
      });
    }

    tutor.verificationStatus = status;
    tutor.isVerified = status === 'approved';
    tutor.verificationNote = note || '';
    await tutor.save();

    // Update user verification status
    await User.findByIdAndUpdate(tutor.user._id, {
      isVerified: status === 'approved',
    });

    await createLog(
      req.user._id,
      status === 'approved' ? 'tutor_verified' : 'tutor_rejected',
      'tutor',
      tutor._id,
      `Tutor ${tutor.user.name} was ${status}`,
      req
    );

    res.json({
      success: true,
      data: tutor,
      message: `Tutor ${status} successfully`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get admin logs
// @route   GET /api/admin/logs
// @access  Private (Admin only)
export const getAdminLogs = async (req, res) => {
  try {
    const { action, page = 1, limit = 20 } = req.query;

    const query = {};
    if (action) query.action = action;

    const skip = (Number(page) - 1) * Number(limit);

    const logs = await AdminLog.find(query)
      .populate('admin', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    const total = await AdminLog.countDocuments(query);

    res.json({
      success: true,
      data: logs,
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

// @desc    Get all bookings (admin view)
// @route   GET /api/admin/bookings
// @access  Private (Admin only)
export const getAllBookings = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const query = {};
    if (status) query.status = status;

    const skip = (Number(page) - 1) * Number(limit);

    const bookings = await Booking.find(query)
      .populate('student', 'name email')
      .populate('tutor', 'name email')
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

// @desc    Get reports/analytics
// @route   GET /api/admin/reports
// @access  Private (Admin only)
export const getReports = async (req, res) => {
  try {
    // Monthly user registrations
    const usersByMonth = await User.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': -1, '_id.month': -1 } },
      { $limit: 12 },
    ]);

    // Bookings by status
    const bookingsByStatus = await Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Top rated tutors
    const topTutors = await TutorProfile.find({ isVerified: true })
      .populate('user', 'name avatar')
      .sort('-rating.average -rating.count')
      .limit(5);

    // Subjects in demand
    const subjectDemand = await Booking.aggregate([
      {
        $group: {
          _id: '$subject',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      data: {
        usersByMonth,
        bookingsByStatus,
        topTutors,
        subjectDemand,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
