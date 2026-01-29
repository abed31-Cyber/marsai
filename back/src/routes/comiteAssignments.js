import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { assignFilmsAuto, assignFilmsManual, listAssignments } from '../controllers/ComiteAssignmentController.js';

const router = express.Router();

router.post('/auto', authMiddleware, assignFilmsAuto);
router.post('/manual', authMiddleware, assignFilmsManual);
router.get('/', authMiddleware, listAssignments);

export default router;
