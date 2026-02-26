import express from 'express';
import validateRequest from '../middleware/validate.js';
import { idParam, safeLongTextOptional, z } from '../validation/common.js';
import db from '../models/index.js';

const { ContentReport, Film, User } = db;

const router = express.Router();

const createReportBodySchema = z
  .object({
    film_id: idParam,
    reason: safeLongTextOptional(1500),
  })
  .strict();

const filmReportsQuerySchema = z
  .object({
    film_id: idParam,
  })
  .strict();

const parseRequesterId = (req) => {
  const raw = req?.user?.id ?? req?.headers?.['x-user-id'] ?? req?.query?.user_id ?? req?.body?.user_id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
};

router.post('/', validateRequest({ body: createReportBodySchema }), async (req, res) => {
  try {
    const reporterUserId = parseRequesterId(req);
    if (!reporterUserId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const [reporter, film] = await Promise.all([
      User.findByPk(reporterUserId),
      Film.findByPk(req.body.film_id, { paranoid: false }),
    ]);
    if (!reporter) {
      return res.status(404).json({ error: 'USER_NOT_FOUND', message: 'Reporter not found' });
    }
    if (!film) {
      return res.status(404).json({ error: 'FILM_NOT_FOUND', message: 'Film not found' });
    }
    if (film.deleted_at) {
      return res.status(409).json({ error: 'FILM_ALREADY_BANNED', message: 'Film already banned' });
    }

    const existingPending = await ContentReport.findOne({
      where: {
        film_id: req.body.film_id,
        reporter_user_id: reporterUserId,
        status: 'PENDING',
      },
    });
    if (existingPending) {
      return res.status(409).json({
        error: 'ALREADY_REPORTED',
        message: 'A pending report already exists for this film and user',
      });
    }

    const report = await ContentReport.create({
      film_id: req.body.film_id,
      reporter_user_id: reporterUserId,
      reason: String(req.body.reason || '').trim() || null,
      status: 'PENDING',
      decision_note: null,
      reviewed_by_user_id: null,
      reviewed_at: null,
      created_at: new Date(),
      updated_at: new Date(),
    });

    return res.status(201).json(report);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/film', validateRequest({ query: filmReportsQuerySchema }), async (req, res) => {
  try {
    const filmId = req.query.film_id;
    const reports = await ContentReport.findAll({
      where: { film_id: filmId },
      attributes: ['id', 'status'],
      raw: true,
    });
    const total = reports.length;
    const rejected = reports.filter((item) => item.status === 'REJECTED').length;
    const pending = reports.filter((item) => item.status === 'PENDING').length;
    const approved = reports.filter((item) => item.status === 'APPROVED').length;
    return res.status(200).json({ film_id: Number(filmId), total, pending, approved, rejected });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
