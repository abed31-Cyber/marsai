import express from 'express';
import { User } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, safeEmail, safeText } from '../validation/common.js';

const router = express.Router();

const loginSchema = z
  .object({
    email: safeEmail,
    password: safeText(128),
  })
  .strict();

router.post('/login', validateRequest({ body: loginSchema }), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'invalid credentials' });
    }

    return res.status(200).json({
      id: user.id,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
