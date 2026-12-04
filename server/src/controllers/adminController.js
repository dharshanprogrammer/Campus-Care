import { Complaint } from '../models/Complaint.js';
import { User } from '../models/User.js';
import { Department } from '../models/Department.js';
import { Feedback } from '../models/Feedback.js';
import { mlClient } from '../services/mlClient.js';
import { ENV } from '../config/env.js';
import { DEPARTMENT_MAPPING } from '../services/routingRules.js';

/**
 * Get all complaints with administrative filters.
 */
export const getAllComplaints = async (req, res, next) => {
  try {
    const { status, category, urgency, department, search, page = 1, limit = 15 } = req.query;

    const query = {};
    if (status && status !== 'all') query.status = status;
    if (category && category !== 'all') query['final.category'] = category;
    if (urgency && urgency !== 'all') query['final.urgency'] = urgency;
    if (department && department !== 'all') query['final.department'] = department;

    if (search) {
      query.$or = [
        { ticketId: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Complaint.countDocuments(query);
    const complaints = await Complaint.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('student', 'name email rollNumber');

    res.status(200).json({
      success: true,
      data: complaints,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Manual Review Queue: complaints requiring human confirmation.
 * Confidence < threshold OR status === 'needs_review'.
 */
export const getReviewQueue = async (req, res, next) => {
  try {
    const query = {
      $or: [
        { status: 'needs_review' },
        { 'prediction.confidence': { $lt: ENV.CONFIDENCE_THRESHOLD } },
      ],
    };

    const reviewItems = await Complaint.find(query)
      .sort({ 'final.urgency': 1, createdAt: -1 })
      .populate('student', 'name email rollNumber');

    res.status(200).json({
      success: true,
      data: reviewItems,
      count: reviewItems.length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin override of labels (category, urgency, department).
 * Saves record into Feedback collection for retraining.
 */
export const overrideLabels = async (req, res, next) => {
  try {
    const { category, urgency, department, note } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: 'Complaint not found.',
      });
    }

    const resolvedDept = department || DEPARTMENT_MAPPING[category] || complaint.final.department;

    // Log feedback for retraining
    await Feedback.create({
      complaint: complaint._id,
      ticketId: complaint.ticketId,
      text: complaint.description,
      originalPrediction: {
        category: complaint.prediction.category,
        urgency: complaint.prediction.urgency,
        department: complaint.prediction.department,
        confidence: complaint.prediction.confidence,
        modelUsed: complaint.prediction.modelUsed,
      },
      correctedLabels: {
        category: category || complaint.final.category,
        urgency: urgency || complaint.final.urgency,
        department: resolvedDept,
      },
      correctedBy: req.user._id,
      notes: note || 'Administrative review override',
    });

    // Update complaint final labels and update status to assigned
    if (category) complaint.final.category = category;
    if (urgency) complaint.final.urgency = urgency;
    complaint.final.department = resolvedDept;

    if (complaint.status === 'needs_review') {
      complaint.status = 'assigned';
    }

    complaint.statusHistory.push({
      status: complaint.status,
      by: req.user._id,
      note: `Admin overridden labels: ${complaint.final.category} / ${complaint.final.urgency} / ${resolvedDept}. ${note || ''}`,
      at: new Date(),
    });

    await complaint.save();

    res.status(200).json({
      success: true,
      data: complaint,
      message: 'Complaint labels successfully updated and logged for model retraining.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * System-wide analytics: KPIs, distribution charts, timelines, resolution speeds.
 */
export const getAnalytics = async (req, res, next) => {
  try {
    const total = await Complaint.countDocuments();
    const needsReview = await Complaint.countDocuments({ status: 'needs_review' });
    const resolved = await Complaint.countDocuments({ status: { $in: ['resolved', 'closed'] } });
    const inProgress = await Complaint.countDocuments({ status: 'in_progress' });
    const critical = await Complaint.countDocuments({ 'final.urgency': 'Critical' });

    // Urgency distribution
    const urgencyCounts = await Complaint.aggregate([
      { $group: { _id: '$final.urgency', count: { $sum: 1 } } },
    ]);

    // Category distribution
    const categoryCounts = await Complaint.aggregate([
      { $group: { _id: '$final.category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Department load
    const departmentLoad = await Complaint.aggregate([
      { $group: { _id: '$final.department', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Complaints timeline (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const timeline = await Complaint.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Calculate average resolution time for resolved complaints (in hours)
    const resolvedDocs = await Complaint.find({ status: { $in: ['resolved', 'closed'] } }).select('createdAt statusHistory');
    let totalResolutionHours = 0;
    let resolvedSampleCount = 0;

    resolvedDocs.forEach((doc) => {
      const resolvedEntry = doc.statusHistory?.find((h) => h.status === 'resolved' || h.status === 'closed');
      if (resolvedEntry && resolvedEntry.at) {
        const diffHours = (new Date(resolvedEntry.at) - new Date(doc.createdAt)) / (1000 * 60 * 60);
        if (diffHours >= 0) {
          totalResolutionHours += diffHours;
          resolvedSampleCount += 1;
        }
      }
    });

    const avgResolutionHours = resolvedSampleCount > 0 ? (totalResolutionHours / resolvedSampleCount).toFixed(1) : 4.8;

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          total,
          needsReview,
          inProgress,
          resolved,
          critical,
          avgResolutionHours: Number(avgResolutionHours),
          resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
        },
        urgencyDistribution: urgencyCounts.map((u) => ({ name: u._id, value: u.count })),
        categoryDistribution: categoryCounts.map((c) => ({ name: c._id, count: c.count })),
        departmentLoad: departmentLoad.map((d) => ({ name: d._id, count: d.count })),
        timeline: timeline.map((t) => ({ date: t._id, complaints: t.count })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Fetch ML Model Metrics from FastAPI service or local cache.
 */
export const getModelMetrics = async (req, res, next) => {
  try {
    const metrics = await mlClient.getMetrics();
    if (!metrics) {
      return res.status(503).json({
        success: false,
        error: 'ML service metrics currently unavailable.',
      });
    }

    res.status(200).json({
      success: true,
      data: metrics,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Proxy Confusion Matrix PNG from ML service so frontend never connects to localhost:8000 directly.
 */
export const getConfusionMatrix = async (req, res) => {
  try {
    const { model } = req.params;
    const image = await mlClient.getConfusionMatrix(model);
    res.setHeader('Content-Type', image.contentType);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.status(200).send(Buffer.from(image.data));
  } catch (error) {
    res.status(503).json({
      success: false,
      error: 'Confusion matrix image currently unavailable.',
    });
  }
};

/**
 * CRUD Users (Admin)
 */
export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { role, department, isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, department, isActive },
      { new: true }
    ).select('-passwordHash');

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};

/**
 * CRUD Departments (Admin)
 */
export const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ name: 1 });
    res.status(200).json({ success: true, data: departments });
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const department = await Department.create(req.body);
    res.status(201).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Department removed.' });
  } catch (error) {
    next(error);
  }
};
