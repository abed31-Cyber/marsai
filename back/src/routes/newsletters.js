import express from 'express';
import { Newsletter } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, safeEmail, dateString } from '../validation/common.js';

const router = express.Router();

// Get newsletters
router.get('/', async function (req, res, next) {
    try {
        const newsletters = await Newsletter.findAll();
        res.json(newsletters);
    } catch (error) {
        next(error);
    }

});

// Post creat a newsletter
const newsletterSchema = z
  .object({
    email: safeEmail,
    language_pref: z.enum(['fr', 'en']),
    consent_at: dateString,
  })
  .strict();

router.post('/', validateRequest({ body: newsletterSchema }), async function (req, res, next) {
    try {

        const { email, language_pref, consent_at } = req.body;
        const newNewsletter = await Newsletter.create({ email, language_pref, consent_at });
        res.status(201).json(newNewsletter);
    } catch (error) {
        next(error);
    }

})

export default router;
