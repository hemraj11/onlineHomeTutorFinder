import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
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
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating'],
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      maxlength: [100, 'Title cannot be more than 100 characters'],
    },
    comment: {
      type: String,
      required: [true, 'Please provide a comment'],
      maxlength: [500, 'Comment cannot be more than 500 characters'],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate reviews for the same booking
reviewSchema.index({ student: 1, tutor: 1, booking: 1 }, { unique: true });

// Static method to calculate average rating
reviewSchema.statics.calculateAverageRating = async function (tutorId) {
  const stats = await this.aggregate([
    { $match: { tutor: tutorId } },
    {
      $group: {
        _id: '$tutor',
        averageRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    const TutorProfile = mongoose.model('TutorProfile');
    await TutorProfile.findOneAndUpdate(
      { user: tutorId },
      {
        'rating.average': Math.round(stats[0].averageRating * 10) / 10,
        'rating.count': stats[0].count,
      }
    );
  }
};

// Update rating after save
reviewSchema.post('save', function () {
  this.constructor.calculateAverageRating(this.tutor);
});

// Update rating after remove
reviewSchema.post('remove', function () {
  this.constructor.calculateAverageRating(this.tutor);
});

const Review = mongoose.model('Review', reviewSchema);

export default Review;
