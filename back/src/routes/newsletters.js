import express from 'express';
import { Newsletter } from '../models/index.js';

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
router.post('/', async function (req, res, next) {
    try {

        const { email, language_pref, consent_at } = req.body;
        if (!email || !language_pref || !consent_at) {
            return res.status(400).json({ error: 'email, language_pref and consent_at are required' });
        }
        const newNewsletter = await Newsletter.create({ email, language_pref, consent_at });
        res.status(201).json(newNewsletter); œ
    } catch (error) {
        next(error);
    }

})

export default router;
