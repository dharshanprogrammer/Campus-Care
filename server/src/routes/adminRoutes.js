import express from 'express';
import { body } from 'express-validator';
import {
  getAllComplaints,
  getReviewQueue,
  overrideLabels,
  getAnalytics,
  getModelMetrics,
  getConfusionMatrix,
  getUsers,
  updateUser,
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/role.js';
import { validateRequest } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);
router.use(authorizeRoles('admin'));

// Complaints & Triage
router.get('/complaints', getAllComplaints);
router.get('/review-queue', getReviewQueue);
router.patch(
  '/complaints/:id/labels',
  [
    body('category').optional().isString(),
    body('urgency').optional().isIn(['Low', 'Medium', 'High', 'Critical']),
    body('department').optional().isString(),
    validateRequest,
  ],
  overrideLabels
);

// Analytics & ML Metrics
router.get('/analytics', getAnalytics);
router.get('/model-metrics', getModelMetrics);
router.get('/model-metrics/confusion-matrix/:model', getConfusionMatrix);

// Users Management
router.get('/users', getUsers);
router.patch('/users/:id', updateUser);

// Departments Management
router.get('/departments', getDepartments);
router.post(
  '/departments',
  [
    body('name').trim().notEmpty().withMessage('Department name is required'),
    body('code').trim().notEmpty().withMessage('Department code is required'),
    validateRequest,
  ],
  createDepartment
);
router.patch('/departments/:id', updateDepartment);
router.delete('/departments/:id', deleteDepartment);

export default router;
