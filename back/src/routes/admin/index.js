import express from 'express';
import authMiddleware from '../../middleware/auth.js';
import { requireAdmin } from './_shared.js';
import statsRouter from './stats.js';
import moderationRouter from './moderation.js';
import modificationRequestsRouter from './modificationRequests.js';
import usersRouter from './users.js';

const router = express.Router();

router.use(authMiddleware, requireAdmin);
router.use(statsRouter);
router.use(moderationRouter);
router.use(modificationRequestsRouter);
router.use(usersRouter);

export default router;
