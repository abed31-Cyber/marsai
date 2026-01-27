import express from 'express';
import { User } from '../models/index.js';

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

export default router;
