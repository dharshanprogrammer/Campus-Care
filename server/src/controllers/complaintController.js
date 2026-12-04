import { Complaint } from '../models/Complaint.js';
import { Feedback } from '../models/Feedback.js';
import { mlClient } from '../services/mlClient.js';
import { applyRoutingRules, DEPARTMENT_MAPPING } from '../services/routingRules.js';

// Helper to generate sequential-looking unique ticket IDs: CC-2026-00042
const generateTicketId = async () => {
  const year = new Date().getFullYear();
  const prefix = `CC-${year}-`;
  const latest = await Complaint.findOne({ ticketId: { $regex: `^${prefix}` } })
    .sort({ ticketId: -1 })
    .select('ticketId')
    .lean();

  let nextNum = 1;
  if (latest?.ticketId) {
    const parsed = parseInt(latest.ticketId.replace(prefix, ''), 10);
    if (!Number.isNaN(parsed)) {
      nextNum = parsed + 1;
    }
  }
  return `${prefix}${String(nextNum).padStart(5, '0')}`;
};

/**
 * Preview endpoint for student before final submission.
 * Calls ML service to get category, urgency, confidence, department prediction.
 */
export const previewComplaintAI = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || text.trim().length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Please provide at least 10 characters for AI analysis.',
      });
    }

    const mlResponse = await mlClient.predict(text);
    const prediction = mlResponse.data;
    const routing = applyRoutingRules(prediction);

    res.status(200).json({
      success: true,
      data: {
        ...prediction,
        suggestedDepartment: routing.department,
        suggestedStatus: routing.status,
        requiresAdminAttention: routing.requiresAdminAttention,
        reason: routing.reason,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Final submission of complaint by a student.
 */
export const submitComplaint = async (req, res, next) => {
  try {
    const {
      title,
      description,
      isAnonymous,
      location,
      attachmentUrl,
      userCorrectedCategory, // optional if student modified prediction
    } = req.body;

    // 1. Run ML Prediction
    const mlResponse = await mlClient.predict(description);
    const prediction = mlResponse.data;

    // 2. Routing Rules
    const routing = applyRoutingRules(prediction);

    // 3. Determine Final Labels (student can suggest correction if desired)
    let finalCategory = prediction.category;
    let finalDepartment = routing.department;
    let finalUrgency = prediction.urgency;

    if (userCorrectedCategory && userCorrectedCategory !== prediction.category) {
      finalCategory = userCorrectedCategory;
      finalDepartment = DEPARTMENT_MAPPING[userCorrectedCategory] || finalDepartment;
    }

    const ticketId = await generateTicketId();

    // 4. Create Complaint
    const complaint = await Complaint.create({
      ticketId,
      title,
      description,
      student: req.user._id,
      isAnonymous: Boolean(isAnonymous),
      location,
      attachmentUrl,
      prediction: {
        category: prediction.category,
        urgency: prediction.urgency,
        department: routing.department,
        confidence: prediction.confidence,
        modelUsed: prediction.model,
        probabilities: prediction.probabilities || {},
        urgencyProbabilities: prediction.urgency_probabilities || {},
        safetyEscalation: prediction.safety_escalation || false,
      },
      final: {
        category: finalCategory,
        urgency: finalUrgency,
        department: finalDepartment,
      },
      status: routing.status,
      statusHistory: [
        {
          status: routing.status,
          by: req.user._id,
          note: routing.reason,
          at: new Date(),
        },
      ],
    });

    // 5. If student altered category, log feedback for retraining
    if (userCorrectedCategory && userCorrectedCategory !== prediction.category) {
      await Feedback.create({
        complaint: complaint._id,
        ticketId: complaint.ticketId,
        text: description,
        originalPrediction: {
          category: prediction.category,
          urgency: prediction.urgency,
          department: routing.department,
          confidence: prediction.confidence,
          modelUsed: prediction.model,
        },
        correctedLabels: {
          category: finalCategory,
          urgency: finalUrgency,
          department: finalDepartment,
        },
        correctedBy: req.user._id,
        notes: 'Category adjusted by student at submission time.',
      });
    }

    res.status(201).json({
      success: true,
      data: complaint,
      message: 'Complaint submitted successfully and routed to responsible department.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all complaints submitted by the logged-in student.
 */
export const getMyComplaints = async (req, res, next) => {
  try {
    const { status, category, search, page = 1, limit = 10 } = req.query;

    const query = { student: req.user._id };

    if (status && status !== 'all') {
      query.status = status;
    }
    if (category && category !== 'all') {
      query['final.category'] = category;
    }
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { ticketId: { $regex: search, $options: 'i' } },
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
 * Get single complaint details.
 * Obfuscates student identity if isAnonymous is true (unless viewer is author or admin).
 */
export const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name email rollNumber')
      .populate('statusHistory.by', 'name role')
      .populate('remarks.by', 'name role');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: 'Complaint not found.',
      });
    }

    // Role-based privacy: if isAnonymous and viewer is staff or other student, hide identity
    const complaintObj = complaint.toObject();
    const isOwner = req.user._id.toString() === complaint.student?._id?.toString();
    const isAdmin = req.user.role === 'admin';

    if (complaint.isAnonymous && !isOwner && !isAdmin) {
      complaintObj.student = {
        name: 'Anonymous Student',
        email: 'hidden@privacy.campuscare',
        rollNumber: 'PROTECTED',
      };
    }

    res.status(200).json({
      success: true,
      data: complaintObj,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update complaint status (Staff / Admin).
 */
export const updateStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const validStatuses = ['submitted', 'assigned', 'in_progress', 'resolved', 'closed', 'needs_review'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: 'Complaint not found.',
      });
    }

    // Staff can only update their own department's complaints
    if (req.user.role === 'staff' && req.user.department && complaint.final.department !== req.user.department) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: You can only update complaints assigned to your department.',
      });
    }

    complaint.status = status;
    complaint.statusHistory.push({
      status,
      by: req.user._id,
      note: note || `Status updated to ${status} by ${req.user.name}`,
      at: new Date(),
    });

    await complaint.save();

    res.status(200).json({
      success: true,
      data: complaint,
      message: `Complaint status updated to ${status}.`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Add a remark / comment to complaint.
 */
export const addRemark = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || text.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Remark text cannot be empty.',
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: 'Complaint not found.',
      });
    }

    complaint.remarks.push({
      by: req.user._id,
      role: req.user.role,
      text: text.trim(),
      at: new Date(),
    });

    await complaint.save();

    const updated = await Complaint.findById(req.params.id)
      .populate('remarks.by', 'name role');

    res.status(200).json({
      success: true,
      data: updated.remarks,
      message: 'Remark posted successfully.',
    });
  } catch (error) {
    next(error);
  }
};
