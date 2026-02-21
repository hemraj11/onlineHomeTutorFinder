import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tutor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subject: {
      type: String,
      required: [true, 'Please specify the subject'],
    },
    message: {
      type: String,
      maxlength: [500, 'Message cannot be more than 500 characters'],
    },
    preferredSchedule: {
      days: [String],
      timeSlot: {
        start: String,
        end: String,
      },
    },
    mode: {
      type: String,
      enum: ['online', 'physical'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    tutorResponse: {
      message: String,
      respondedAt: Date,
    },
    startDate: Date,
    endDate: Date,
    totalSessions: {
      type: Number,
      default: 0,
    },
    agreedRate: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
bookingSchema.index({ student: 1, status: 1 });
bookingSchema.index({ tutor: 1, status: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
