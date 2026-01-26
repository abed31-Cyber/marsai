import express from 'express';
import { Notification } from '../models/index.js';

const router = express.Router();

// GET /api/notifications?user_id=1 -> notifications d'un user
router.get('/', async (req, res) => {
  try {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'user_id query param required' });

    const notifications = await Notification.findAll({
      where: { user_id },
      order: [['created_at', 'DESC']],
    });

    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// POST /api/notifications -> créer une notif
router.post('/', async (req, res) => {
  try {
    const { user_id, type, title, content } = req.body;

    if (!user_id || !type || !title || !content) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'user_id, type, title, content required',
      });
    }

    const notif = await Notification.create({
      user_id,
      type,
      title,
      content,
      // created_at auto si migration / timestamps
      read_at: null,
    });

    res.status(201).json(notif);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

// PATCH /api/notifications/:id/read -> marquer comme lu
router.patch('/:id/read', async (req, res) => {
  try {
    const notif = await Notification.findByPk(req.params.id);
    if (!notif) return res.status(404).json({ error: 'NOT_FOUND' });

    await notif.update({ read_at: new Date() });
    res.json(notif);
  } catch (err) {
    res.status(500).json({ error: 'SERVER_ERROR', details: err.message });
  }
});

export default router;
