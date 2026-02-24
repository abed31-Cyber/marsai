import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { dashboard } from '../controllers/ComiteController.js';
import validateRequest from '../middleware/validate.js';
import { z, idParamOptional } from '../validation/common.js';
import uploadJury from '../middleware/uploadJury.js';
import db from '../models/index.js';
// Import existing auth middleware if available, otherwise mock or skip for now
// Based on file list, 'back/src/middleware/auth.js' exists.
import authenticate from '../middleware/auth.js'; 

const router = express.Router();
const { JuryProfile } = db;

const dashboardQuery = z.object({ user_id: idParamOptional }).strict();

router.get('/dashboard', validateRequest({ query: dashboardQuery }), dashboard);

// --- Jury Photo Management ---

/**
 * Upload or Replace Photo
 * POST /api/jury-profiles/photo/:id
 */
router.post(
  '/photo/:id',
  authenticate, // Ensure user is authenticated
  uploadJury.single('photo'),
  async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid ID' });
      }

      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: 'No file uploaded or invalid format' });
      }

      const jury = await JuryProfile.findByPk(id);
      if (!jury) {
        // Delete uploaded file if record not found
        fs.unlinkSync(file.path);
        return res.status(404).json({ error: 'Jury profile not found' });
      }

      // Delete old photo if it exists and is local
      const oldUrl = jury.pdp_url;
      if (oldUrl && oldUrl.includes('/uploads/jury/')) {
        // Resolve absolute path from project root
        // Assuming oldUrl is like '/uploads/jury/filename'
        // Create safe path. 
        // Note: Project root execution context matters. 'uploads' is in root.
        const oldPath = path.resolve('.' + oldUrl); // . + /uploads...
        if (fs.existsSync(oldPath)) {
          try {
            fs.unlinkSync(oldPath);
          } catch (err) {
            console.error('Error deleting old photo:', err);
          }
        }
      }

      // Update DB with new path (relative to server root for static serving)
      // path.relative(process.cwd(), file.path) might be better but let's stick to convention
      // uploads/jury is in root.
      const webPath = `/uploads/jury/${file.filename}`;
      
      jury.pdp_url = webPath;
      await jury.save();

      res.json({
        message: 'Photo uploaded successfully',
        pdp_url: webPath,
      });

    } catch (error) {
      if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      next(error);
    }
  }
);

/**
 * Delete Photo
 * DELETE /api/jury-profiles/photo/:id
 */
router.delete('/photo/:id', authenticate, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' });

    const jury = await JuryProfile.findByPk(id);
    if (!jury) return res.status(404).json({ error: 'Jury profile not found' });

    const oldUrl = jury.pdp_url;
    if (oldUrl && oldUrl.includes('/uploads/jury/')) {
      const oldPath = path.resolve('.' + oldUrl);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // Reset loop
    jury.pdp_url = '';
    await jury.save();

    res.json({ message: 'Photo deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;

