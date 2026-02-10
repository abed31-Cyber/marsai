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

router.post("/email", async (req, res) => {
    const { email, isConsent } = req.body

    if (!email) {
        return res.status(400).json({ error: "Email required" })
    }

    try {

        if (!isConsent) {
            return res.status(400).json({ error: "User didnt consent" })
        }

        console.log(email)
        const existing = await Newsletter.findOne({ where: { email: email } })
        console.log(existing)
        if (existing != null) {
            return res.status(400).json("Email already registered")
        }

        const newsletter = await Newsletter.create({
            email,
            consent_at: new Date(Date.now())
        });
        res.status(400).json(newsletter)
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: "Server Error" })
    }
})

export default router;
