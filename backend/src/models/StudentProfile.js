import mongoose from 'mongoose';

const studentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    grade: {
      type: String,
      enum: [
        'class-1', 'class-2', 'class-3', 'class-4', 'class-5',
        'class-6', 'class-7', 'class-8', 'class-9', 'class-10',
        'class-11', 'class-12', 'bachelor', 'master', 'other'
      ],
    },
    school: {
      type: String,
      maxlength: [100, 'School name cannot be more than 100 characters'],
    },
    subjects: [
      {
        name: String,
        priority: {
          type: String,
          enum: ['high', 'medium', 'low'],
          default: 'medium',
        },
      },
    ],
    preferredMode: {
      type: String,
      enum: ['online', 'in-person', 'both'],
      default: 'both',
    },
    budget: {
      min: {
        type: Number,
        default: 0,
      },
      max: {
        type: Number,
        default: 10000,
      },
    },
    parentInfo: {
      name: String,
      phone: String,
      email: String,
    },
    location: {
      city: String,
      district: String,
      province: String,
      address: String,
    },
  },
  {
    timestamps: true,
  }
);

const StudentProfile = mongoose.model('StudentProfile', studentProfileSchema);

export default StudentProfile;
