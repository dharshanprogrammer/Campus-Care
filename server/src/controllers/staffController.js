import { Complaint } from '../models/Complaint.js';

/**
 * Get prioritized complaints for staff member's department.
 * Critical items pinned at top, then high, medium, low.
 */
export const getStaffComplaints = async (req, res, next) => {
  try {
    const { status, urgency, search, page = 1, limit = 15 } = req.query;

    const query = {};

    // Filter by staff department if assigned
    if (req.user.department) {
      query['final.department'] = req.user.department;
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (urgency && urgency !== 'all') {
      query['final.urgency'] = urgency;
    }

    if (search) {
      query.$or = [
        { ticketId: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    // Urgency sorting order: Critical (1), High (2), Medium (3), Low (4)
    // We can use aggregation or sort in Mongo
    const skip = (Number(page) - 1) * Number(limit);
    const total = await Complaint.countDocuments(query);

    const complaints = await Complaint.aggregate([
      { $match: query },
      {
        $addFields: {
          urgencyPriority: {
            $switch: {
              branches: [
                { case: { $eq: ['$final.urgency', 'Critical'] }, then: 1 },
                { case: { $eq: ['$final.urgency', 'High'] }, then: 2 },
                { case: { $eq: ['$final.urgency', 'Medium'] }, then: 3 },
                { case: { $eq: ['$final.urgency', 'Low'] }, then: 4 },
              ],
              default: 5,
            },
          },
        },
      },
      { $sort: { urgencyPriority: 1, createdAt: -1 } },
      { $skip: skip },
      { $limit: Number(limit) },
      {
        $lookup: {
          from: 'users',
          localField: 'student',
          foreignField: '_id',
          as: 'studentDoc',
        },
      },
      {
        $unwind: {
          path: '$studentDoc',
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          ticketId: 1,
          title: 1,
          description: 1,
          isAnonymous: 1,
          location: 1,
          attachmentUrl: 1,
          prediction: 1,
          final: 1,
          status: 1,
          statusHistory: 1,
          remarks: 1,
          createdAt: 1,
          updatedAt: 1,
          student: {
            $cond: {
              if: '$isAnonymous',
              then: { name: 'Anonymous Student', email: 'hidden@privacy.campuscare' },
              else: {
                _id: '$studentDoc._id',
                name: '$studentDoc.name',
                email: '$studentDoc.email',
                rollNumber: '$studentDoc.rollNumber',
              },
            },
          },
        },
      },
    ]);

    // KPI Summary for staff
    const deptFilter = req.user.department ? { 'final.department': req.user.department } : {};
    const totalCount = await Complaint.countDocuments(deptFilter);
    const criticalCount = await Complaint.countDocuments({ ...deptFilter, 'final.urgency': 'Critical' });
    const inProgressCount = await Complaint.countDocuments({ ...deptFilter, status: 'in_progress' });
    const resolvedCount = await Complaint.countDocuments({ ...deptFilter, status: { $in: ['resolved', 'closed'] } });

    res.status(200).json({
      success: true,
      data: complaints,
      kpis: {
        total: totalCount,
        critical: criticalCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
      },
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
