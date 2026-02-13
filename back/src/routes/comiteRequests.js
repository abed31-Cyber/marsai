import express from 'express';
import authMiddleware from '../middleware/auth.js';
import validateRequest from '../middleware/validate.js';
import { createComiteRequestSchema } from '../dto/comiteRequests.dto.js';
import { buildComiteRequestsController } from '../controllers/comiteRequestsController.js';
import db from '../models/index.js';

const router = express.Router();
const controller = buildComiteRequestsController({
  models: {
    User: db.User,
    ModificationRequest: db.ModificationRequest,
    Notification: db.Notification,
  },
});

router.post(
  '/',
  authMiddleware,
  validateRequest({ body: createComiteRequestSchema }),
  controller.create
);

router.get('/latest', authMiddleware, controller.latest);

export default router;
