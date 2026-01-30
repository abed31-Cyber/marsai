import express from 'express';
import { User } from '../models/index.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// GET all users
router.get('/', async function (req, res, next) {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// POST create a new user.
router.post('/', async function (req, res, next) {
  try {

    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ error: 'email, password, and role are required' });
    }
    const newUser = await User.create({ email, password, role });
    res.status(201).json(newUser);
  } catch (error) {

    res.status(409).json({ error: error.message });
  }
});

// GET user by ID
router.get('/:id', async function (req, res, next) {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'email', 'role', 'created_at', 'updated_at'],
    });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
});

// PATCH update user email
router.patch('/:id', authMiddleware, async function (req, res, next) {
  try {
    const authId = req.user?.id;
    const userId = Number(req.params.id);
    if (!authId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }
    if (!Number.isFinite(userId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'invalid id' });
    }

    if (authId !== userId) {
      const authUser = await User.findByPk(authId);
      if (!authUser || authUser.role !== 'admin') {
        return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' });
      }
    }

    const email = String(req.body?.email ?? '').trim();
    if (!email) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'email required' });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing && existing.id !== userId) {
      return res.status(409).json({ error: 'CONFLICT', message: 'email already in use' });
    }

    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.update({ email });
    res.json({ id: user.id, email: user.email, role: user.role });
  } catch (error) {
    next(error);
  }
});

export default router;
