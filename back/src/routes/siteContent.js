import express from 'express';
import { getSiteContent, updateSiteContent } from '../controllers/siteContentController.js';
import authenticate from '../middleware/auth.js';

const router = express.Router();

router.get('/', getSiteContent);
router.put('/', authenticate, updateSiteContent);

export default router;
