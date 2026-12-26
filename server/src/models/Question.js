const mongoose = require('mongoose');
const { RATINGS, MAX_BOX } = require('../services/scheduler');

const reviewSchema = new mongoose.Schema(
  {
    rating: { type: String, enum: RATINGS, required: true },
    reviewedAt: { type: Date, required: true },
    // How sure the user felt before seeing the answer (optional).
    confidence: { type: String, enum: ['low', 'medium', 'high'] },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    prompt: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
      maxlength: [500, 'Question cannot exceed 500 characters'],
    },
    answer: {
      type: String,
      trim: true,
      default: '',
      maxlength: [5000, 'Answer cannot exceed 5000 characters'],
    },
    topic: {
      type: String,
      required: [true, 'Topic is required'],
      trim: true,
      maxlength: [50, 'Topic cannot exceed 50 characters'],
    },
    box: { type: Number, default: 1, min: 1, max: MAX_BOX },
    // New questions are due immediately.
    nextReviewAt: { type: Date, default: Date.now, index: true },
    reviews: [reviewSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
