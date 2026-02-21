import mongoose from 'mongoose';

const adminLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'user_created',
        'user_updated',
        'user_deleted',
        'user_banned',
        'user_unbanned',
        'tutor_verified',
        'tutor_rejected',
        'review_deleted',
        'booking_cancelled',
        'system_setting_changed',
        'other',
      ],
    },
    targetType: {
      type: String,
      enum: ['user', 'tutor', 'student', 'booking', 'review', 'system'],
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
    },
    description: {
      type: String,
      required: true,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
    },
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
adminLogSchema.index({ admin: 1, createdAt: -1 });
adminLogSchema.index({ action: 1, createdAt: -1 });

const AdminLog = mongoose.model('AdminLog', adminLogSchema);

export default AdminLog;
