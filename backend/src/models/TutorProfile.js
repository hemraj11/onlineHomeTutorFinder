import mongoose from 'mongoose';

const tutorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    headline: {
      type: String,
      maxlength: [100, 'Headline cannot be more than 100 characters'],
    },
    bio: {
      type: String,
      maxlength: [500, 'Bio cannot be more than 500 characters'],
    },
    subjects: [
      {
        name: {
          type: String,
          required: true,
        },
        level: {
          type: String,
          enum: ['primary', 'secondary', 'higher-secondary', 'bachelor', 'master'],
        },
      },
    ],
    qualifications: [
      {
        degree: String,
        institution: String,
        year: Number,
        document: String, // URL to uploaded document
      },
    ],
    experience: {
      type: Number,
      default: 0,
      min: 0,
    },
    hourlyRate: {
      type: Number,
      required: [true, 'Please provide hourly rate'],
      min: [0, 'Hourly rate cannot be negative'],
    },
    availability: {
      days: [
        {
          type: String,
          enum: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
        },
      ],
      timeSlots: [
        {
          start: String,
          end: String,
        },
      ],
    },
    teachingMode: {
      type: [String],
      enum: ['online', 'physical', 'both'],
      default: ['both'],
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
    },
    languages: [String],
    location: {
      city: String,
      district: String,
      province: String,
      address: String,
    },
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5,
      },
      count: {
        type: Number,
        default: 0,
      },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    verificationNote: String,
    totalStudents: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for search optimization
tutorProfileSchema.index({ 'subjects.name': 1, 'location.city': 1, hourlyRate: 1 });
tutorProfileSchema.index({ 'rating.average': -1 });

const TutorProfile = mongoose.model('TutorProfile', tutorProfileSchema);

export default TutorProfile;
