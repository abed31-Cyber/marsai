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

const isDatabaseUnavailableError = (error) => {
  const name = String(error?.name || '');
  const message = String(error?.message || '').toLowerCase();
  if (
    [
      'SequelizeConnectionError',
      'SequelizeHostNotFoundError',
      'SequelizeHostNotReachableError',
      'SequelizeConnectionRefusedError',
    ].includes(name)
  ) {
    return true;
  }

  return /connect|econnrefused|enotfound|eperm|can't connect|connection/.test(message);
};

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
    if (isDatabaseUnavailableError(error)) {
      return res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Database is unavailable. Verify DB host, credentials, and service status.',
      });
    }
    return res.status(500).json({ error: error.message });
  }
});

export default router;
