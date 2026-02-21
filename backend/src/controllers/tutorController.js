import Booking from '../models/Booking.js';
import TutorProfile from '../models/TutorProfile.js';
import User from '../models/User.js';
import Review from '../models/Review.js';

// @desc    Get all tutors with filtering and pagination
// @route   GET /api/tutors
// @access  Public
export const getTutors = async (req, res) => {
  try {
    const {
      subject,
      city,
      district,
      minRate,
      maxRate,
      minPrice,
      maxPrice,
      minRating,
      gender,
      mode,
      teachingMode,
      search,
      verified,
      page = 1,
      limit = 12,
      sort = '-rating.average',
    } = req.query;

    const query = { verificationStatus: 'approved' };

    if (subject) query['subjects.name'] = { $regex: subject, $options: 'i' };
    if (city) query['location.city'] = { $regex: city, $options: 'i' };
    if (district) query['location.district'] = { $regex: district, $options: 'i' };

    const finalMinRate = minRate || minPrice;
    const finalMaxRate = maxRate || maxPrice;

    // Only apply maxPrice if it's not the "No Limit" threshold (e.g., 5000)
    if (finalMinRate || (finalMaxRate && Number(finalMaxRate) < 5000)) {
      query.hourlyRate = {};
      if (finalMinRate) query.hourlyRate.$gte = Number(finalMinRate);
      if (finalMaxRate && Number(finalMaxRate) < 5000) query.hourlyRate.$lte = Number(finalMaxRate);
    }

    if (minRating) query['rating.average'] = { $gte: Number(minRating) };
    if (gender) query.gender = gender;

    const finalMode = mode || teachingMode;
    if (finalMode && finalMode !== 'all' && finalMode !== 'Omni' && finalMode !== '') {
      const modeToSearch = finalMode === 'physical' || finalMode === 'in-person'
        ? ['physical', 'in-person']
        : [finalMode];

      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { teachingMode: { $in: modeToSearch } },
          { teachingMode: 'both' }
        ]
      });
    }

    if (verified === 'true') query.isVerified = true;

    // Aggregation for name search
    const skip = (Number(page) - 1) * Number(limit);

    let pipeline = [
      { $match: query },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      { $unwind: '$userDetails' }
    ];

    if (search) {
      pipeline.push({
        $match: {
          $or: [
            { 'userDetails.name': { $regex: search, $options: 'i' } },
            { bio: { $regex: search, $options: 'i' } },
            { 'subjects.name': { $regex: search, $options: 'i' } }
          ]
        }
      });
    }

    // Sort mapping
    let sortObj = {};
    if (sort.startsWith('-')) {
      sortObj[sort.substring(1)] = -1;
    } else {
      sortObj[sort] = 1;
    }

    const tutors = await TutorProfile.aggregate([
      ...pipeline,
      { $sort: sortObj },
      { $skip: skip },
      { $limit: Number(limit) },
      {
        $project: {
          'userDetails.password': 0,
          'userDetails.resetPasswordToken': 0,
          'userDetails.resetPasswordExpire': 0
        }
      }
    ]);

    // Format for frontend (user field instead of userDetails)
    const formattedTutors = tutors.map(t => ({
      ...t,
      user: t.userDetails
    }));

    const totalResults = await TutorProfile.aggregate([
      ...pipeline,
      { $count: 'total' }
    ]);
    const total = totalResults.length > 0 ? totalResults[0].total : 0;

    res.json({
      success: true,
      data: formattedTutors,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single tutor by ID
// @route   GET /api/tutors/:id
// @access  Public
export const getTutor = async (req, res) => {
  try {
    const tutor = await TutorProfile.findById(req.params.id).populate(
      'user',
      'name email phone avatar address'
    );

    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor not found',
      });
    }

    // Get reviews for this tutor
    const reviews = await Review.find({ tutor: tutor.user._id })
      .populate('student', 'name avatar')
      .sort('-createdAt')
      .limit(5);

    res.json({
      success: true,
      data: {
        tutor,
        reviews,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get tutor by user ID
// @route   GET /api/tutors/user/:userId
// @access  Public
export const getTutorByUserId = async (req, res) => {
  try {
    const tutor = await TutorProfile.findOne({ user: req.params.userId }).populate(
      'user',
      'name email phone avatar address'
    );

    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor profile not found',
      });
    }

    res.json({
      success: true,
      data: tutor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update tutor profile
// @route   PUT /api/tutors/profile
// @access  Private (Tutor only)
export const updateTutorProfile = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      address, // User fields
      tutorProfile: nestedProfile, // Frontend sends nested data here
      // Top level fields (fallback)
      headline,
      bio,
      subjects,
      qualifications,
      experience,
      hourlyRate,
      availability,
      teachingMode,
      gender,
      languages,
      location,
      education, // Frontend sends 'education' but model has 'qualifications'
    } = req.body;

    // 1. Update User details
    const userFields = {};
    if (firstName && lastName) userFields.name = `${firstName} ${lastName}`.trim();
    else if (firstName) userFields.name = firstName;

    if (phone) userFields.phone = phone;

    // Address updates on User
    if (address) {
      userFields.address = {
        city: address.city,
        district: address.district
      };
    }

    if (Object.keys(userFields).length > 0) {
      await User.findByIdAndUpdate(req.user._id, userFields, { runValidators: true });
    }

    // 2. Update Tutor Profile
    let tutor = await TutorProfile.findOne({ user: req.user._id });

    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor profile not found',
      });
    }

    // Determine source of tutor data (nested or top-level)
    const profileData = nestedProfile || {
      headline,
      bio,
      subjects,
      qualifications,
      experience,
      hourlyRate,
      availability,
      teachingMode,
      gender,
      languages,
      location,
      education
    };

    // Update fields
    if (profileData.headline !== undefined) tutor.headline = profileData.headline;
    if (profileData.bio !== undefined) tutor.bio = profileData.bio;

    // Handle subjects (ensure they are objects with name)
    if (profileData.subjects !== undefined) {
      tutor.subjects = profileData.subjects.map(s =>
        typeof s === 'string' ? { name: s } : s
      );
    }

    // Handle education -> qualifications mapping
    if (profileData.education !== undefined) {
      tutor.qualifications = profileData.education;
    } else if (profileData.qualifications !== undefined) {
      tutor.qualifications = profileData.qualifications;
    }

    if (profileData.experience !== undefined) tutor.experience = profileData.experience;
    if (profileData.hourlyRate !== undefined) tutor.hourlyRate = profileData.hourlyRate;

    // Handle Availability
    if (profileData.availability !== undefined) {
      // Ensure days are lowercase
      if (profileData.availability.days) {
        profileData.availability.days = profileData.availability.days.map(d => d.toLowerCase());
      }
      tutor.availability = profileData.availability;
    }

    if (profileData.teachingMode !== undefined) tutor.teachingMode = profileData.teachingMode;
    if (profileData.gender !== undefined) tutor.gender = profileData.gender;
    if (profileData.languages !== undefined) tutor.languages = profileData.languages;

    // Update location from User address or explicit location field
    // TutorProfile has a 'location' field structure: { city, district, province, address }
    // User puts address in { street, city, district }
    if (address) {
      if (!tutor.location) tutor.location = {};

      tutor.location.city = address.city || tutor.location.city;
      tutor.location.district = address.district || tutor.location.district;
      tutor.location.address = address.street || tutor.location.address;
    } else if (profileData.location !== undefined) {
      tutor.location = profileData.location;
    }

    await tutor.save();

    // Return combined data (User + Tutor) to keep frontend state consistent
    const updatedUser = await User.findById(req.user._id);
    const updatedTutor = await TutorProfile.findOne({ user: req.user._id });

    // We can restructure response to match what login/me returns if needed, 
    // but the service expects the updated data. 
    // TutorProfile.jsx calls updateUser(updated).
    // Let's check what updateUser expects. It expects { user: ... } or just merged?
    // AuthContext: updateUser = (userData) => setUser(prev => ({ ...prev, ...userData }))
    // So we should return the User object fields mainly?
    // No, TutorProfile.jsx expects:
    // const updated = await tutorService.updateProfile(...)
    // updateUser(updated)
    // tutorService.updateProfile returns response.data.

    // Let's return a structure that helps frontend update its local state if needed.
    // However, TutorProfile.jsx fetches profile again on mount.
    // Ideally we return the standard structure.

    res.json({
      success: true,
      data: {
        user: updatedUser,
        profile: updatedTutor // This might be redundant if we just want to update user context, but useful.
      },
      // Flattened for easier consumption if needed, or just standard wrapping
      ...updatedUser.toObject(), // Spread user fields for immediate context update compatibility
      tutorProfile: updatedTutor // Attach profile
    });

  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get my tutor profile
// @route   GET /api/tutors/me
// @access  Private (Tutor only)
export const getMyTutorProfile = async (req, res) => {
  try {
    const tutor = await TutorProfile.findOne({ user: req.user._id }).populate(
      'user',
      'name email phone avatar address'
    );

    if (!tutor) {
      return res.status(404).json({
        success: false,
        message: 'Tutor profile not found',
      });
    }

    res.json({
      success: true,
      data: tutor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get featured tutors
// @route   GET /api/tutors/featured
// @access  Public
export const getFeaturedTutors = async (req, res) => {
  try {
    const tutors = await TutorProfile.find({
      isVerified: true,
      verificationStatus: 'approved',
      'rating.average': { $gte: 4 },
    })
      .populate('user', 'name email avatar')
      .sort('-rating.average -rating.count')
      .limit(6);

    res.json({
      success: true,
      data: tutors,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get tutor dashboard stats
// @route   GET /api/tutors/dashboard
// @access  Private (Tutor only)
export const getDashboardStats = async (req, res) => {
  try {
    const totalBookings = await Booking.countDocuments({ tutor: req.user._id });
    const pendingBookings = await Booking.countDocuments({
      tutor: req.user._id,
      status: 'pending',
    });
    const completedSessions = await Booking.countDocuments({
      tutor: req.user._id,
      status: 'completed',
    });

    const tutor = await TutorProfile.findOne({ user: req.user._id });

    // Calculate total earnings from completed bookings
    const bookings = await Booking.find({
      tutor: req.user._id,
      status: 'completed'
    });

    // Placeholder earnings
    const totalEarnings = 0;

    res.json({
      totalBookings,
      pendingBookings,
      completedSessions,
      totalEarnings,
      averageRating: tutor?.rating?.average || 0,
      totalStudents: tutor?.totalStudents || 0,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// @desc    Upload tutor profile image
// @route   PUT /api/tutors/profile/image
// @access  Private (Tutor only)
export const uploadTutorImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file',
      });
    }

    // File path for database
    const profileImagePath = `/uploads/${req.file.filename}`;

    // Update User model
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: profileImagePath },
      { new: true }
    );

    // Get tutor profile for context update
    const profile = await TutorProfile.findOne({ user: req.user._id });

    res.json({
      success: true,
      data: {
        user,
        profile,
      },
      // Compatible with legacy field names if any
      avatar: profileImagePath,
      profileImage: profileImagePath,
      ...user.toObject(),
      tutorProfile: profile
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get tutor earnings stats
// @route   GET /api/tutors/earnings/stats
// @access  Private (Tutor only)
export const getEarningsStats = async (req, res) => {
  try {
    const tutorId = req.user._id;

    const bookings = await Booking.find({ tutor: tutorId, status: 'completed' });

    const totalEarnings = bookings.reduce((sum, b) => sum + (b.agreedRate || 0), 0);

    // This month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const thisMonthBookings = bookings.filter(b => new Date(b.updatedAt) >= startOfMonth);
    const thisMonthEarnings = thisMonthBookings.reduce((sum, b) => sum + (b.agreedRate || 0), 0);

    // Pending (accepted but not completed)
    const pendingBookings = await Booking.find({ tutor: tutorId, status: 'accepted' });
    const pendingEarnings = pendingBookings.reduce((sum, b) => sum + (b.agreedRate || 0), 0);

    res.json({
      totalEarnings,
      thisMonthEarnings,
      pendingEarnings,
      completedSessions: bookings.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get tutor earnings history
// @route   GET /api/tutors/earnings/history
// @access  Private (Tutor only)
export const getEarningsHistory = async (req, res) => {
  try {
    const { filter = 'all' } = req.query;
    const tutorId = req.user._id;

    let dateFilter = {};
    const now = new Date();

    if (filter === 'this_week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      dateFilter = { updatedAt: { $gte: weekAgo } };
    } else if (filter === 'this_month') {
      const monthAgo = new Date(now.getFullYear(), now.getMonth(), 1);
      dateFilter = { updatedAt: { $gte: monthAgo } };
    }

    const transactions = await Booking.find({
      tutor: tutorId,
      status: 'completed',
      ...dateFilter
    })
      .populate('student', 'name avatar')
      .sort('-updatedAt');

    res.json({
      success: true,
      transactions: transactions.map(t => ({
        _id: t._id,
        sessionDate: t.startDate || t.createdAt,
        student: t.student,
        subject: t.subject,
        duration: 1, // Placeholder
        paymentStatus: 'completed',
        totalAmount: t.agreedRate
      }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

