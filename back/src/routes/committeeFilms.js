import express from 'express';
import authMiddleware from '../middleware/auth.js';
import { updateCommitteeFilmStatus } from '../controllers/CommitteeFilmController.js';

const router = express.Router();

router.patch('/:filmId/status', authMiddleware, updateCommitteeFilmStatus);

export default router;
