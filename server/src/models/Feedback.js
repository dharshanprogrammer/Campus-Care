import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
    },
    ticketId: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: true,
    },
    originalPrediction: {
      category: String,
      urgency: String,
      department: String,
      confidence: Number,
      modelUsed: String,
    },
    correctedLabels: {
      category: { type: String, required: true },
      urgency: { type: String, required: true },
      department: { type: String, required: true },
    },
    correctedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    usedInRetraining: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const Feedback = mongoose.model('Feedback', feedbackSchema);
