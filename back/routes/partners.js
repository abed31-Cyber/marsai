const express = require('express');
const router = express.Router();
const db = require('../models');

// GET /api/partners  -> liste des partenaires
router.get('/', async (req, res) => {
  try {
    const partners = await db.Partner.findAll({ order: [['created_at', 'DESC']] });
    res.json(partners);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// GET /api/partners/:id -> un partenaire
router.get('/:id', async (req, res) => {
  try {
    const partner = await db.Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });
    res.json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// POST /api/partners -> créer un partenaire
router.post('/', async (req, res) => {
  try {
    const { name, logo_url, website_url, prices_id = null } = req.body;

    if (!name || !logo_url || !website_url) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'name, logo_url, website_url required' });
    }

    const partner = await db.Partner.create({ name, logo_url, website_url, prices_id });
    res.status(201).json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// PUT /api/partners/:id -> modifier
router.put('/:id', async (req, res) => {
  try {
    const partner = await db.Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });

    const { name, logo_url, website_url, prices_id } = req.body;

    await partner.update({
      ...(name !== undefined ? { name } : {}),
      ...(logo_url !== undefined ? { logo_url } : {}),
      ...(website_url !== undefined ? { website_url } : {}),
      ...(prices_id !== undefined ? { prices_id } : {}),
    });

    res.json(partner);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// DELETE /api/partners/:id -> supprimer
router.delete('/:id', async (req, res) => {
  try {
    const partner = await db.Partner.findByPk(req.params.id);
    if (!partner) return res.status(404).json({ error: 'NOT_FOUND' });

    await partner.destroy();
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

module.exports = router;
