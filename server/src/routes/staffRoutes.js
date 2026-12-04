import express from 'express';
import { getStaffComplaints } from '../controllers/staffController.js';
import { authenticate } from '../middleware/auth.js';
import { authorizeRoles } from '../middleware/role.js';

const router = express.Router();

router.use(authenticate);
router.use(authorizeRoles('staff', 'admin'));

router.get('/complaints', getStaffComplaints);

export default router;
