import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { updateComiteFilmStatus } from '../controllers/ComiteFilmController.js';

const router = express.Router();

router.patch('/:filmId/status', authMiddleware, updateComiteFilmStatus);

export default router;
