import express from 'express';
import { submitFilm } from '../controllers/FilmsSubmission.js';


import authMiddleware from '../middlewares/auth.js';
import uploadMiddleware from '../middlewares/upload.js';


const router = express.Router();

/**
 * POST /films/submit
 */
router.post(
  '/submit',
  authMiddleware,     // injecte req.user
  uploadMiddleware,   // injecte req.files (poster, gallery, subtitles)
  submitFilm
);

export default router;