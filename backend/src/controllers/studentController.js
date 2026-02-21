import StudentProfile from '../models/StudentProfile.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

// @desc    Get my student profile
// @route   GET /api/students/me
// @access  Private (Student only)
export const getMyStudentProfile = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email phone avatar address'
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update student profile
// @route   PUT /api/students/profile
// @access  Private (Student only)
export const updateStudentProfile = async (req, res) => {
  try {
    const {
      grade,
      school,
      subjects,
      preferredMode,
      budget,
      parentInfo,
      location,
    } = req.body;

    let student = await StudentProfile.findOne({ user: req.user._id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    // Update fields
    if (grade !== undefined) student.grade = grade;
    if (school !== undefined) student.school = school;
    if (subjects !== undefined) student.subjects = subjects;
    if (preferredMode !== undefined) student.preferredMode = preferredMode;
    if (budget !== undefined) student.budget = budget;
    if (parentInfo !== undefined) student.parentInfo = parentInfo;
    if (location !== undefined) student.location = location;

    await student.save();

    res.json({
      success: true,
      data: student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get student dashboard stats
// @route   GET /api/students/dashboard
// @access  Private (Student only)
export const getStudentDashboard = async (req, res) => {
  try {
    const student = await StudentProfile.findOne({ user: req.user._id });

    // Get booking statistics
    const totalBookings = await Booking.countDocuments({ student: req.user._id });
    const pendingBookings = await Booking.countDocuments({
      student: req.user._id,
      status: 'pending',
    });
    const acceptedBookings = await Booking.countDocuments({
      student: req.user._id,
      status: 'accepted',
    });
    const completedBookings = await Booking.countDocuments({
      student: req.user._id,
      status: 'completed',
    });

    // Get recent bookings
    const recentBookings = await Booking.find({ student: req.user._id })
      .populate({
        path: 'tutor',
        select: 'name avatar',
      })
      .sort('-createdAt')
      .limit(5);

    res.json({
      success: true,
      data: {
        profile: student,
        stats: {
          totalBookings,
          pendingBookings,
          acceptedBookings,
          completedBookings,
        },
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
// @desc    Upload student profile image
// @route   PUT /api/students/profile/image
// @access  Private (Student only)
export const uploadStudentImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }

    const profileImagePath = `/uploads/${req.file.filename}`;

    // Update User model
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: profileImagePath },
      { new: true }
    );

    // Get student profile
    const profile = await StudentProfile.findOne({ user: req.user._id });

    res.json({
      success: true,
      data: {
        user,
        profile,
      },
      avatar: profileImagePath,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
