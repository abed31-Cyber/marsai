import express from 'express';
import { getSiteContent, updateSiteContent } from '../controllers/siteContentController.js';
import { getTheme, updateTheme, resetTheme } from '../controllers/themeController.js';
import authenticate from '../middleware/auth.js';
import uploadJury from '../middleware/uploadJury.js';
import path from 'path';
import fs from 'fs';

const router = express.Router();

router.get('/', getSiteContent);
router.put('/', authenticate, updateSiteContent);

// --- Theme API ---
router.get('/theme', getTheme);                     // Public : charger le thème
router.put('/theme', authenticate, updateTheme);     // Admin : mettre à jour
router.post('/theme/reset', authenticate, resetTheme); // Admin : réinitialiser

// Add endpoint to upload jury photo for site content (JSON list)
router.post('/jury-photo', authenticate, uploadJury.single('photo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded or invalid format' });
  }

  // Check if there's an 'oldUrl' in the body to delete
  const oldUrl = req.body.oldUrl;
  if (oldUrl && oldUrl.startsWith('/uploads/jury/')) {
    const oldPath = path.resolve('.' + oldUrl);
    if (fs.existsSync(oldPath)) {
      try {
        fs.unlinkSync(oldPath);
      } catch (err) {
        console.error('Error deleting old photo:', err);
      }
    }
  }

  const webPath = `/uploads/jury/${req.file.filename}`;
  res.json({ url: webPath });
});

export default router;
