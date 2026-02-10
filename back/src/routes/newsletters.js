import express from 'express';
import { Newsletter } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, safeEmail, dateString } from '../validation/common.js';
import { sendEmail, addContact, sendBroadcast } from '../services/emailService.js';
import { WelcomeEmail } from '../emails/WelcomeEmail.js';
import { render } from '@react-email/render';
import React from 'react';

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

        // Vérifier si l'email est déjà inscrit
        const existing = await Newsletter.findOne({ where: { email } });
        if (existing) {
            return res.status(409).json({ error: 'EMAIL_ALREADY_REGISTERED' });
        }

        const newNewsletter = await Newsletter.create({ email, language_pref, consent_at });

        // 1. Transactionnel : Envoi de l'email de bienvenue
        const emailHtml = await render(React.createElement(WelcomeEmail, { email }));
        await sendEmail({
            to: email,
            subject: 'Bienvenue sur Mars.AI !',
            html: emailHtml
        });

        // 2. Marketing : Ajout aux contacts Resend pour les futurs broadcasts
        await addContact({
            email,
            // firstName: '...', // Si vous collectiez le prénom
        });

        res.status(201).json(newNewsletter);
    } catch (error) {
        next(error);
    }

})

// Schema pour l'envoi d'une newsletter (broadcast)
const broadcastSchema = z.object({
    subject: z.string().min(1, "Subject is required"),
    content: z.string().min(1, "Content (HTML) is required"),
    name: z.string().optional()
}).strict();

// Endpoint pour déclencher un broadcast
router.post('/broadcast', validateRequest({ body: broadcastSchema }), async function (req, res, next) {
    try {
        const { subject, content, name } = req.body;
        
        // Attention: Dans une vraie app, vérifier que l'utilisateur est ADMIN ici
        
        const result = await sendBroadcast({
            subject,
            html: content,
            name // Nom interne de la campagne
        });

        if (!result.success) {
            return res.status(500).json({ error: result.error });
        }

        res.json({ message: "Broadcast sent successfully", data: result.data });
    } catch (error) {
        next(error);
    }
});

export default router;
