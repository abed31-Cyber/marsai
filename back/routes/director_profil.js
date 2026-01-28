import express from 'express';
import { DirectorProfil } from '../models/index.js';

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const directorprofile = await DirectorProfil.findAll();
        res.json(directorprofile);
    } catch (err) {
        res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { first_name, last_name, country, school, social_links, birth_date, bio } = req.body;

        if (!first_name || !last_name || !country || !school || !social_links || !birth_date || !bio) {
            return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'first_name, last_name, country, school, social_links, birth_date, bio required' });
        }

        const director = await DirectorProfil.create(
            {
                first_name,
                last_name,
                country,
                school,
                social_links,
                birth_date,
                bio
            });
        res.status(201).json(director);
    } catch (err) {
        res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
    }

});


export default router;