import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: ['submitted', 'assigned', 'in_progress', 'resolved', 'closed', 'needs_review'],
    },
    by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    note: {
      type: String,
      trim: true,
    },
    at: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const remarkSchema = new mongoose.Schema(
  {
    by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['student', 'staff', 'admin'],
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const complaintSchema = new mongoose.Schema(
  {
    ticketId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: 5,
      maxlength: 200,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    location: {
      type: String,
      trim: true,
    },
    attachmentUrl: {
      type: String,
      trim: true,
    },
    prediction: {
      category: { type: String, default: 'Infrastructure' },
      urgency: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
      department: { type: String, default: 'Estate & Campus Maintenance' },
      confidence: { type: Number, default: 0.5 },
      modelUsed: { type: String, default: 'svm' },
      probabilities: { type: Map, of: Number, default: {} },
      urgencyProbabilities: { type: Map, of: Number, default: {} },
      safetyEscalation: { type: Boolean, default: false },
    },
    final: {
      category: { type: String, required: true },
      urgency: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
      department: { type: String, required: true },
    },
    status: {
      type: String,
      enum: ['submitted', 'assigned', 'in_progress', 'resolved', 'closed', 'needs_review'],
      default: 'submitted',
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    statusHistory: [statusHistorySchema],
    remarks: [remarkSchema],
  },
  {
    timestamps: true,
  }
);

// Helpful compound indexes for queries
complaintSchema.index({ 'final.department': 1, status: 1 });
complaintSchema.index({ 'final.urgency': 1, createdAt: -1 });

export const Complaint = mongoose.model('Complaint', complaintSchema);
