import express from 'express';
import authMiddleware from '../middleware/auth.js';
import validateRequest from '../middleware/validate.js';
import db from '../models/index.js';
import { z, safeLongTextOptional } from '../validation/common.js';

const { User, ModificationRequest, Notification } = db;

const router = express.Router();

const COMITE_FILM_REQUEST_TYPE = 'COMITE_FILM_REQUEST';

const createComiteRequestSchema = z
  .object({
    requested_count: z.coerce.number().int().min(1).max(30).optional(),
    note: safeLongTextOptional(500),
  })
  .strict();

const parsePayload = (value) => {
  try {
    return JSON.parse(String(value || '{}'));
  } catch {
    return {};
  }
};

const parseUserId = (req) => {
  const raw =
    req?.user?.id ??
    req?.headers?.['x-user-id'] ??
    req?.query?.user_id ??
    req?.body?.user_id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

const isComiteRequestPayload = (payload) =>
  String(payload?.request_type || '')
    .trim()
    .toUpperCase() === COMITE_FILM_REQUEST_TYPE;

const ensureComiteMember = async (req, res) => {
  const userId = parseUserId(req);
  if (!userId) {
    res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    return null;
  }

  const user = await User.findByPk(userId);
  if (!user || !['comite', 'jury'].includes(String(user.role || '').toLowerCase())) {
    res.status(403).json({ error: 'FORBIDDEN', message: 'comite or jury role required' });
    return null;
  }

  return user;
};

router.post(
  '/',
  authMiddleware,
  validateRequest({ body: createComiteRequestSchema }),
  async (req, res) => {
    try {
      const user = await ensureComiteMember(req, res);
      if (!user) return;

      const requestedCount = Number(req.body?.requested_count) || 10;
      const note = String(req.body?.note || '').trim() || null;

      const payload = {
        request_type: COMITE_FILM_REQUEST_TYPE,
        requested_count: requestedCount,
        note,
        requested_at: new Date().toISOString(),
      };

      const existingPending = await ModificationRequest.findAll({
        where: {
          entity_type: 'FILM',
          requester_user_id: user.id,
          status: 'PENDING',
        },
        order: [['created_at', 'DESC']],
      });

      let pendingRequest = existingPending.find((item) =>
        isComiteRequestPayload(parsePayload(item.requested_payload))
      );

      if (pendingRequest) {
        await pendingRequest.update({
          requested_payload: JSON.stringify(payload),
        });
      } else {
        pendingRequest = await ModificationRequest.create({
          entity_type: 'FILM',
          entity_id: 0,
          requester_user_id: user.id,
          status: 'PENDING',
          requested_payload: JSON.stringify(payload),
        });
      }

      const admins = await User.findAll({
        where: { role: 'admin' },
        attributes: ['id'],
      });

      if (admins.length) {
        await Notification.bulkCreate(
          admins.map((admin) => ({
            user_id: admin.id,
            type: 'WARNING',
            title: 'Nouvelle demande de films comite',
            content: `Le membre ${user.email} demande ${requestedCount} film(s) supplementaire(s) a evaluer.`,
            read_at: null,
          }))
        );
      }

      return res.status(202).json({
        pending: true,
        status: 'PENDING',
        request_id: pendingRequest.id,
        message: 'Votre demande a ete envoyee a l administrateur.',
      });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.get('/latest', authMiddleware, async (req, res) => {
  try {
    const user = await ensureComiteMember(req, res);
    if (!user) return;

    const requests = await ModificationRequest.findAll({
      where: {
        entity_type: 'FILM',
        requester_user_id: user.id,
      },
      order: [['created_at', 'DESC'], ['id', 'DESC']],
      limit: 30,
      raw: true,
    });

    const latest = requests
      .map((item) => ({
        ...item,
        requested_payload: parsePayload(item.requested_payload),
      }))
      .find((item) => isComiteRequestPayload(item.requested_payload));

    if (!latest) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'No comite request found' });
    }

    return res.status(200).json(latest);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
