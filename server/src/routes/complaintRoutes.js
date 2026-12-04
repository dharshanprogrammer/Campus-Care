import express from 'express';
import { body } from 'express-validator';
import {
  previewComplaintAI,
  submitComplaint,
  getMyComplaints,
  getComplaintById,
  updateStatus,
  addRemark,
} from '../controllers/complaintController.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/role.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

// All complaint operations require authentication
router.use(authenticate);

// AI prediction preview
router.post(
  '/analyze',
  [
    body('text').trim().isLength({ min: 10 }).withMessage('Complaint text must be at least 10 characters for AI analysis'),
    validateRequest,
  ],
  previewComplaintAI
);

// Submit complaint (Student only)
router.post(
  '/',
  authorizeRoles('student', 'admin'),
  [
    body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
    body('description')
      .trim()
      .isLength({ min: 20 })
      .withMessage('Description must be at least 20 characters to allow accurate classification'),
    validateRequest,
  ],
  submitComplaint
);

// Get student's complaints
router.get('/mine', authorizeRoles('student', 'admin'), getMyComplaints);

// Get complaint details
router.get('/:id', getComplaintById);

// Update status (Staff & Admin)
router.patch(
  '/:id/status',
  authorizeRoles('staff', 'admin'),
  [
    body('status').notEmpty().withMessage('Status is required'),
    validateRequest,
  ],
  updateStatus
);

// Add remark (Student, Staff, Admin)
router.post(
  '/:id/remarks',
  [
    body('text').trim().notEmpty().withMessage('Remark text cannot be empty'),
    validateRequest,
  ],
  addRemark
);

export default router;
