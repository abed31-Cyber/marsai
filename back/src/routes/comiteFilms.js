import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { updateComiteFilmStatus } from '../controllers/ComiteFilmController.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeText } from '../validation/common.js';

const router = express.Router();

const filmIdParams = z.object({ filmId: idParam }).strict();
const statusSchema = z
  .object({
    status: safeText(40),
  })
  .strict();

router.patch(
  '/:filmId/status',
  authMiddleware,
  validateRequest({ params: filmIdParams, body: statusSchema }),
  updateComiteFilmStatus
);

export default router;
