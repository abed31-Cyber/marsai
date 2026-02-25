import express from 'express';
import {
  submitFilm,
  submitFilmAsync,
  getFilmSubmissionStatus,
} from '../controllers/FilmsSubmission.js';
import authMiddleware from '../middleware/auth.js';
import uploadMiddleware from '../middleware/upload.js';
import validateRequest from '../middleware/validate.js';
import {
  filmSubmissionBodySchema,
  filmSubmissionStatusParamsSchema,
} from '../dto/filmsSubmission.dto.js';

const router = express.Router();

/**
 * POST /films/submit
 */
router.post(
  '/submit',
  authMiddleware,
  uploadMiddleware,
  validateRequest({ body: filmSubmissionBodySchema }),
  submitFilm
);

router.post(
  '/submit-async',
  authMiddleware,
  uploadMiddleware,
  validateRequest({ body: filmSubmissionBodySchema }),
  submitFilmAsync
);

router.get(
  '/submit-status/:task_id',
  authMiddleware,
  validateRequest({ params: filmSubmissionStatusParamsSchema }),
  getFilmSubmissionStatus
);

export default router;
