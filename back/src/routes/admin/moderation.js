import express from 'express';
import validateRequest from '../../middleware/validate.js';
import { booleanLikeOptional, safeLongTextOptional, z } from '../../validation/common.js';
import { db, idParams } from './_shared.js';

const { Film, Comments, FilmRating, ContentReport, Notification, User, sequelize, Sequelize } = db;

const router = express.Router();
const moderationListQuery = z
  .object({
    include_deleted: booleanLikeOptional,
    limit: z.coerce.number().int().min(1).max(500).optional(),
  })
  .strict();
const reportStatusSchema = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
  z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional()
);
const moderationReportsListQuery = z
  .object({
    status: reportStatusSchema,
    limit: z.coerce.number().int().min(1).max(500).optional(),
  })
  .strict();
const moderationReportReviewBody = z
  .object({
    decision: z.preprocess(
      (value) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
      z.enum(['APPROVE', 'REJECT'])
    ),
    note: safeLongTextOptional(1500),
  })
  .strict();

const deleteEntity = async (res, model, id, { notFoundMessage, alreadyDeletedMessage }) => {
  const entity = await model.findByPk(id, { paranoid: false });
  if (!entity) {
    return res.status(404).json({ error: 'NOT_FOUND', message: notFoundMessage });
  }
  if (entity.deleted_at) {
    return res.status(409).json({ error: 'ALREADY_DELETED', message: alreadyDeletedMessage });
  }

  await entity.destroy();
  return res.status(200).json({ ok: true, id: entity.id, deleted_at: new Date().toISOString() });
};

const restoreEntity = async (res, model, id, { notFoundMessage, notDeletedMessage }) => {
  const entity = await model.findByPk(id, { paranoid: false });
  if (!entity) {
    return res.status(404).json({ error: 'NOT_FOUND', message: notFoundMessage });
  }
  if (!entity.deleted_at) {
    return res.status(409).json({ error: 'NOT_DELETED', message: notDeletedMessage });
  }

  await entity.restore();
  return res.status(200).json({ ok: true, id: entity.id });
};

const notifyUsers = async (items) => {
  if (!Array.isArray(items) || !items.length) return;
  await Notification.bulkCreate(
    items.map((item) => ({
      user_id: item.user_id,
      type: item.type || 'INFO',
      title: item.title,
      content: item.content,
      read_at: null,
      created_at: new Date(),
    }))
  );
};

router.get('/moderation/films', validateRequest({ query: moderationListQuery }), async (req, res) => {
  try {
    const includeDeleted = req.query.include_deleted ?? false;
    const limit = req.query.limit ?? 100;
    const films = await Film.findAll({
      paranoid: !includeDeleted,
      order: [['updated_at', 'DESC'], ['id', 'DESC']],
      limit,
      attributes: [
        'id',
        'title',
        'selection_status',
        'director_first_name',
        'director_last_name',
        'user_id',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
    });
    return res.status(200).json(films);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/moderation/films/:id', validateRequest({ params: idParams }), async (req, res) => {
  try {
    return await deleteEntity(res, Film, req.params.id, {
      notFoundMessage: 'Film not found',
      alreadyDeletedMessage: 'Film already deleted',
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/moderation/films/:id/restore', validateRequest({ params: idParams }), async (req, res) => {
  try {
    return await restoreEntity(res, Film, req.params.id, {
      notFoundMessage: 'Film not found',
      notDeletedMessage: 'Film is not deleted',
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/moderation/comments', validateRequest({ query: moderationListQuery }), async (req, res) => {
  try {
    const includeDeleted = req.query.include_deleted ?? false;
    const limit = req.query.limit ?? 100;
    const comments = await Comments.findAll({
      paranoid: !includeDeleted,
      order: [['updated_at', 'DESC'], ['id', 'DESC']],
      limit,
      include: [
        {
          model: Film,
          as: 'film',
          attributes: ['id', 'title'],
          required: false,
          paranoid: false,
        },
      ],
    });
    return res.status(200).json(comments);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/moderation/comments/:id', validateRequest({ params: idParams }), async (req, res) => {
  try {
    return await deleteEntity(res, Comments, req.params.id, {
      notFoundMessage: 'Comment not found',
      alreadyDeletedMessage: 'Comment already deleted',
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/moderation/comments/:id/restore', validateRequest({ params: idParams }), async (req, res) => {
  try {
    return await restoreEntity(res, Comments, req.params.id, {
      notFoundMessage: 'Comment not found',
      notDeletedMessage: 'Comment is not deleted',
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/moderation/ratings', validateRequest({ query: moderationListQuery }), async (req, res) => {
  try {
    const includeDeleted = req.query.include_deleted ?? false;
    const limit = req.query.limit ?? 100;
    const ratings = await FilmRating.findAll({
      paranoid: !includeDeleted,
      order: [['updated_at', 'DESC'], ['id', 'DESC']],
      limit,
      include: [
        {
          model: Film,
          as: 'film',
          attributes: ['id', 'title'],
          required: false,
          paranoid: false,
        },
      ],
    });
    return res.status(200).json(ratings);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.delete('/moderation/ratings/:id', validateRequest({ params: idParams }), async (req, res) => {
  try {
    return await deleteEntity(res, FilmRating, req.params.id, {
      notFoundMessage: 'Rating not found',
      alreadyDeletedMessage: 'Rating already deleted',
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post('/moderation/ratings/:id/restore', validateRequest({ params: idParams }), async (req, res) => {
  try {
    return await restoreEntity(res, FilmRating, req.params.id, {
      notFoundMessage: 'Rating not found',
      notDeletedMessage: 'Rating is not deleted',
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/moderation/reports', validateRequest({ query: moderationReportsListQuery }), async (req, res) => {
  try {
    const limit = req.query.limit ?? 120;
    const status = req.query.status || 'PENDING';
    const where = status ? { status } : {};

    const reports = await ContentReport.findAll({
      where,
      order: [['created_at', 'DESC'], ['id', 'DESC']],
      limit,
      include: [
        {
          model: Film,
          as: 'film',
          attributes: ['id', 'title', 'user_id', 'deleted_at'],
          required: false,
          paranoid: false,
        },
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'email'],
          required: false,
        },
        {
          model: User,
          as: 'reviewedBy',
          attributes: ['id', 'email'],
          required: false,
        },
      ],
    });

    const filmIds = [...new Set(reports.map((row) => Number(row.film_id)).filter(Number.isFinite))];
    if (!filmIds.length) return res.status(200).json([]);

    const [totalByFilmRows, rejectedByFilmRows] = await Promise.all([
      ContentReport.findAll({
        attributes: ['film_id', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
        where: { film_id: filmIds },
        group: ['film_id'],
        raw: true,
      }),
      ContentReport.findAll({
        attributes: ['film_id', [Sequelize.fn('COUNT', Sequelize.col('id')), 'count']],
        where: { film_id: filmIds, status: 'REJECTED' },
        group: ['film_id'],
        raw: true,
      }),
    ]);

    const totalByFilm = new Map(totalByFilmRows.map((row) => [Number(row.film_id), Number(row.count) || 0]));
    const rejectedByFilm = new Map(
      rejectedByFilmRows.map((row) => [Number(row.film_id), Number(row.count) || 0])
    );

    const payload = reports.map((report) => {
      const data = report.toJSON();
      const filmId = Number(data.film_id);
      return {
        ...data,
        total_reports: totalByFilm.get(filmId) || 0,
        rejected_reports: rejectedByFilm.get(filmId) || 0,
      };
    });

    return res.status(200).json(payload);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post(
  '/moderation/reports/:id/review',
  validateRequest({ params: idParams, body: moderationReportReviewBody }),
  async (req, res) => {
    try {
      const reportId = req.params.id;
      const decision = req.body.decision;
      const note = String(req.body.note || '').trim() || null;
      const adminId = Number(req?.adminUser?.id);
      const reviewedAt = new Date();

      const transaction = await sequelize.transaction();
      let report;
      let film;
      let impactedPendingCount = 0;
      let reporterIds = [];

      try {
        report = await ContentReport.findByPk(reportId, {
          include: [
            {
              model: Film,
              as: 'film',
              required: false,
              paranoid: false,
            },
          ],
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!report) {
          await transaction.rollback();
          return res.status(404).json({ error: 'NOT_FOUND', message: 'Report not found' });
        }

        if (report.status !== 'PENDING') {
          await transaction.rollback();
          return res.status(409).json({
            error: 'ALREADY_REVIEWED',
            message: 'This report has already been reviewed',
          });
        }

        if (decision === 'REJECT') {
          await report.update(
            {
              status: 'REJECTED',
              decision_note: note,
              reviewed_by_user_id: adminId || null,
              reviewed_at: reviewedAt,
            },
            { transaction }
          );
          await transaction.commit();
          return res.status(200).json({
            ok: true,
            report_id: report.id,
            film_id: report.film_id,
            decision: 'REJECT',
            banned: false,
          });
        }

        film = report.film || null;
        if (!film) {
          await transaction.rollback();
          return res.status(404).json({ error: 'FILM_NOT_FOUND', message: 'Reported film not found' });
        }

        const allReports = await ContentReport.findAll({
          where: { film_id: report.film_id },
          attributes: ['id', 'reporter_user_id', 'status'],
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        const pendingReportIds = allReports.filter((item) => item.status === 'PENDING').map((item) => item.id);
        reporterIds = [
          ...new Set(
            allReports
              .map((item) => Number(item.reporter_user_id))
              .filter((value) => Number.isFinite(value) && value > 0)
          ),
        ];

        if (pendingReportIds.length) {
          const [updatedCount] = await ContentReport.update(
            {
              status: 'APPROVED',
              decision_note: note,
              reviewed_by_user_id: adminId || null,
              reviewed_at: reviewedAt,
            },
            {
              where: { id: pendingReportIds },
              transaction,
            }
          );
          impactedPendingCount = Number(updatedCount) || 0;
        }

        if (!film.deleted_at) {
          await film.update({ selection_status: 'BANNED' }, { transaction });
          await film.destroy({ transaction });
        }

        await transaction.commit();
      } catch (error) {
        await transaction.rollback();
        throw error;
      }

      const filmTitle = String(film?.title || '').trim() || `#${report.film_id}`;
      const creatorId = Number(film?.user_id);
      const userIdsToQuery = [
        ...new Set(
          [creatorId, ...reporterIds].filter((value) => Number.isFinite(value) && value > 0)
        ),
      ];
      const users = await User.findAll({
        where: { id: userIdsToQuery },
        attributes: ['id', 'email'],
        raw: true,
      });
      const userById = new Map(users.map((item) => [Number(item.id), item]));

      const notificationPayload = [];
      if (Number.isFinite(creatorId) && creatorId > 0) {
        notificationPayload.push({
          user_id: creatorId,
          type: 'WARNING',
          title: 'Contenu banni',
          content: `Votre oeuvre "${filmTitle}" a ete bannie suite a l'examen des signalements.`,
        });
      }

      for (const reporterId of reporterIds) {
        if (reporterId === creatorId) continue;
        notificationPayload.push({
          user_id: reporterId,
          type: 'INFO',
          title: 'Signalement traite',
          content: `Le contenu "${filmTitle}" que vous avez signale a ete banni.`,
        });
      }
      await notifyUsers(notificationPayload);

      return res.status(200).json({
        ok: true,
        report_id: report.id,
        film_id: report.film_id,
        decision: 'APPROVE',
        banned: true,
        affected_reports: impactedPendingCount,
        notified_users: notificationPayload.length,
        notified_emails: notificationPayload
          .map((item) => userById.get(Number(item.user_id))?.email || null)
          .filter(Boolean),
      });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

export default router;
