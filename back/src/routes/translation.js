import express from 'express';
import validateRequest from '../middleware/validate.js';
import { z, safeLongText, safeTextOptional } from '../validation/common.js';
import { translateText } from '../services/translationService.js';

const router = express.Router();

const translateSchema = z
  .object({
    text: safeLongText(6000),
    from: safeTextOptional(16),
    to: safeTextOptional(16),
  })
  .strict();

router.post('/', validateRequest({ body: translateSchema }), async (req, res) => {
  try {
    const { text, from, to } = req.body;
    const translatedText = await translateText({ text, from, to });
    return res.status(200).json({
      translated_text: translatedText,
      from: String(from || 'fr').trim().toLowerCase(),
      to: String(to || 'en').trim().toLowerCase(),
    });
  } catch (error) {
    const status = Number(error?.statusCode) || 502;
    return res.status(status).json({
      error: 'TRANSLATION_FAILED',
      message: error?.message || 'Translation service unavailable.',
    });
  }
});

export default router;

