import express from 'express';
import { Op } from 'sequelize';
import authMiddleware from '../middleware/auth.js';
import db from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, idParam, safeLongTextOptional } from '../validation/common.js';

const {
  sequelize,
  User,
  Film,
  FilmAssignment,
  Comments,
  FilmRating,
  Collaborator,
  ModificationRequest,
  Notification,
} = db;

const router = express.Router();

const idParams = z.object({ id: idParam }).strict();
const reviewBodySchema = z
  .object({
    decision: z.preprocess(
      (value) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
      z.enum(['APPROVE', 'REJECT'])
    ),
    reason: safeLongTextOptional(1500),
  })
  .strict();

const toBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return ['true', '1', 'yes', 'on'].includes(normalized);
  }
  return false;
};

const toLimit = (value, fallback = 100) => {
  const parsed = Number.parseInt(String(value ?? '').trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(parsed, 500);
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

const requireAdmin = async (req, res, next) => {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }
    const user = await User.findByPk(userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'FORBIDDEN', message: 'admin role required' });
    }
    req.adminUser = user;
    return next();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const parsePayload = (value) => {
  try {
    return JSON.parse(String(value || '{}'));
  } catch {
    return {};
  }
};

const splitTokens = (value) =>
  String(value || '')
    .split(/[,\n;|/]+/)
    .map((item) => item.trim())
    .filter(Boolean);

const incrementMap = (map, key, amount = 1) => {
  const normalized = String(key || '').trim();
  if (!normalized) return;
  map.set(normalized, (map.get(normalized) || 0) + amount);
};

const mapToTopArray = (map, limit = 10) =>
  [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit);

const normalizeToken = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const DECISION_STATUSES = new Set([
  'selected',
  'selectionne',
  'selectionnee',
  'refused',
  'refuse',
  'refusee',
  'rejected',
]);

const MALE_CIVILITIES = new Set(['m', 'mr', 'monsieur', 'homme', 'male', 'man', 'masculin']);
const FEMALE_CIVILITIES = new Set([
  'mme',
  'madame',
  'mlle',
  'mademoiselle',
  'femme',
  'female',
  'woman',
  'feminin',
]);

const COMITE_FILM_REQUEST_TYPE = 'COMITE_FILM_REQUEST';

router.use(authMiddleware, requireAdmin);

router.get('/stats', async (req, res) => {
  try {
    const [films, commentCount, ratingCount, registrationCount, collaborators] = await Promise.all([
      Film.findAll({
        attributes: ['id', 'country', 'ai_tool_name', 'music_credits', 'selection_status'],
        raw: true,
      }),
      Comments.count(),
      FilmRating.count(),
      User.count({
        where: {
          role: {
            [Op.in]: ['director', 'visitor'],
          },
        },
      }),
      Collaborator.findAll({
        attributes: ['civility'],
        raw: true,
      }),
    ]);

    const countryMap = new Map();
    const aiToolsMap = new Map();
    const musicMap = new Map();
    const genderCounts = { male: 0, female: 0 };
    const votedFilms = films.reduce((acc, film) => {
      const status = normalizeToken(film?.selection_status);
      return DECISION_STATUSES.has(status) ? acc + 1 : acc;
    }, 0);

    for (const film of films) {
      incrementMap(countryMap, film.country || 'Non renseigné');

      splitTokens(film.ai_tool_name).forEach((tool) => incrementMap(aiToolsMap, tool));
      splitTokens(film.music_credits).forEach((music) => incrementMap(musicMap, music));
    }

    for (const collaborator of collaborators) {
      const civility = normalizeToken(collaborator?.civility);
      if (MALE_CIVILITIES.has(civility)) {
        genderCounts.male += 1;
      } else if (FEMALE_CIVILITIES.has(civility)) {
        genderCounts.female += 1;
      }
    }

    return res.status(200).json({
      totals: {
        submittedFilms: films.length,
        votedFilms,
        registrations: registrationCount,
        films: films.length,
        comments: commentCount,
        ratings: ratingCount,
      },
      genderBreakdown: [
        { label: 'Homme', count: genderCounts.male },
        { label: 'Femme', count: genderCounts.female },
      ],
      filmsByCountry: mapToTopArray(countryMap, 12),
      mostUsedAiTools: mapToTopArray(aiToolsMap, 12),
      mostUsedMusicCredits: mapToTopArray(musicMap, 12),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get('/moderation/films', async (req, res) => {
  try {
    const includeDeleted = toBoolean(req.query.include_deleted);
    const limit = toLimit(req.query.limit);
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
    const film = await Film.findByPk(req.params.id, { paranoid: false });
    if (!film) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Film not found' });
    }
    if (film.deleted_at) {
      return res.status(409).json({ error: 'ALREADY_DELETED', message: 'Film already deleted' });
    }

    await film.destroy();
    return res.status(200).json({ ok: true, id: film.id, deleted_at: new Date().toISOString() });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post(
  '/moderation/films/:id/restore',
  validateRequest({ params: idParams }),
  async (req, res) => {
    try {
      const film = await Film.findByPk(req.params.id, { paranoid: false });
      if (!film) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Film not found' });
      }
      if (!film.deleted_at) {
        return res.status(409).json({ error: 'NOT_DELETED', message: 'Film is not deleted' });
      }

      await film.restore();
      return res.status(200).json({ ok: true, id: film.id });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.get('/moderation/comments', async (req, res) => {
  try {
    const includeDeleted = toBoolean(req.query.include_deleted);
    const limit = toLimit(req.query.limit);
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

router.delete(
  '/moderation/comments/:id',
  validateRequest({ params: idParams }),
  async (req, res) => {
    try {
      const comment = await Comments.findByPk(req.params.id, { paranoid: false });
      if (!comment) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Comment not found' });
      }
      if (comment.deleted_at) {
        return res.status(409).json({ error: 'ALREADY_DELETED', message: 'Comment already deleted' });
      }

      await comment.destroy();
      return res.status(200).json({ ok: true, id: comment.id, deleted_at: new Date().toISOString() });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.post(
  '/moderation/comments/:id/restore',
  validateRequest({ params: idParams }),
  async (req, res) => {
    try {
      const comment = await Comments.findByPk(req.params.id, { paranoid: false });
      if (!comment) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Comment not found' });
      }
      if (!comment.deleted_at) {
        return res.status(409).json({ error: 'NOT_DELETED', message: 'Comment is not deleted' });
      }

      await comment.restore();
      return res.status(200).json({ ok: true, id: comment.id });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.get('/moderation/ratings', async (req, res) => {
  try {
    const includeDeleted = toBoolean(req.query.include_deleted);
    const limit = toLimit(req.query.limit);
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
    const rating = await FilmRating.findByPk(req.params.id, { paranoid: false });
    if (!rating) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Rating not found' });
    }
    if (rating.deleted_at) {
      return res.status(409).json({ error: 'ALREADY_DELETED', message: 'Rating already deleted' });
    }

    await rating.destroy();
    return res.status(200).json({ ok: true, id: rating.id, deleted_at: new Date().toISOString() });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.post(
  '/moderation/ratings/:id/restore',
  validateRequest({ params: idParams }),
  async (req, res) => {
    try {
      const rating = await FilmRating.findByPk(req.params.id, { paranoid: false });
      if (!rating) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Rating not found' });
      }
      if (!rating.deleted_at) {
        return res.status(409).json({ error: 'NOT_DELETED', message: 'Rating is not deleted' });
      }

      await rating.restore();
      return res.status(200).json({ ok: true, id: rating.id });
    } catch (error) {
      return res.status(500).json({ error: error.message });
    }
  }
);

router.get('/modification-requests', async (req, res) => {
  try {
    const statusRaw = String(req.query.status || '').trim().toUpperCase();
    const limit = toLimit(req.query.limit);
    const where = {};
    if (statusRaw) {
      if (!['PENDING', 'APPROVED', 'REJECTED'].includes(statusRaw)) {
        return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'status invalid' });
      }
      where.status = statusRaw;
    }

    const requests = await ModificationRequest.findAll({
      where,
      order: [['created_at', 'DESC'], ['id', 'DESC']],
      limit,
      raw: true,
    });

    const filmIds = [...new Set(requests.map((item) => Number(item.entity_id)).filter(Boolean))];
    const requesterIds = [
      ...new Set(requests.map((item) => Number(item.requester_user_id)).filter(Boolean)),
    ];

    const [films, requesters] = await Promise.all([
      Film.findAll({
        where: { id: filmIds },
        paranoid: false,
        attributes: ['id', 'title', 'director_first_name', 'director_last_name', 'user_id'],
        raw: true,
      }),
      User.findAll({
        where: { id: requesterIds },
        attributes: ['id', 'email', 'role'],
        raw: true,
      }),
    ]);

    const filmMap = new Map(films.map((film) => [film.id, film]));
    const requesterMap = new Map(requesters.map((user) => [user.id, user]));

    const payload = requests.map((item) => ({
      request_type: String(parsePayload(item.requested_payload)?.request_type || '')
        .trim()
        .toUpperCase() || null,
      ...item,
      requested_payload: parsePayload(item.requested_payload),
      film: filmMap.get(item.entity_id) || null,
      requester: requesterMap.get(item.requester_user_id) || null,
    }));

    return res.status(200).json(payload);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.patch(
  '/modification-requests/:id/review',
  validateRequest({ params: idParams, body: reviewBodySchema }),
  async (req, res) => {
    try {
      const request = await ModificationRequest.findByPk(req.params.id);
      if (!request) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Modification request not found' });
      }
      if (request.status !== 'PENDING') {
        return res.status(409).json({ error: 'ALREADY_REVIEWED', message: 'Request already reviewed' });
      }

      const decision = String(req.body.decision || '').toUpperCase();
      const reason = String(req.body.reason || '').trim();
      const reviewerId = req.adminUser.id;

      if (decision === 'REJECT' && !reason) {
        return res.status(400).json({
          error: 'VALIDATION_ERROR',
          message: 'reason is required when rejecting a request',
        });
      }

      const entityType = String(request.entity_type || '').toUpperCase();
      if (entityType !== 'FILM') {
        return res.status(400).json({ error: 'UNSUPPORTED_ENTITY', message: 'Unsupported entity type' });
      }

      const payload = parsePayload(request.requested_payload);
      const requestType = String(payload?.request_type || '').trim().toUpperCase();

      if (requestType === COMITE_FILM_REQUEST_TYPE) {
        const member = await User.findOne({
          where: {
            id: request.requester_user_id,
            role: { [Op.in]: ['comite', 'jury'] },
          },
        });

        if (!member) {
          return res.status(404).json({ error: 'NOT_FOUND', message: 'Comite member not found' });
        }

        const requestedCountRaw = Number(payload?.requested_count);
        const requestedCount =
          Number.isFinite(requestedCountRaw) && requestedCountRaw > 0
            ? Math.min(Math.trunc(requestedCountRaw), 30)
            : 10;

        let assignedFilmIds = [];

        await sequelize.transaction(async (transaction) => {
          if (decision === 'APPROVE') {
            const [films, existingAssignments] = await Promise.all([
              Film.findAll({
                attributes: ['id', 'selection_status'],
                order: [['created_at', 'ASC'], ['id', 'ASC']],
                raw: true,
                transaction,
              }),
              FilmAssignment.findAll({
                attributes: ['film_id'],
                raw: true,
                transaction,
              }),
            ]);

            const assignedSet = new Set(
              existingAssignments
                .map((item) => Number(item.film_id))
                .filter((item) => Number.isFinite(item))
            );

            const assignableIds = films
              .filter(
                (film) =>
                  !DECISION_STATUSES.has(normalizeToken(film?.selection_status)) &&
                  !assignedSet.has(Number(film.id))
              )
              .map((film) => Number(film.id))
              .filter((item) => Number.isFinite(item));

            assignedFilmIds = assignableIds.slice(0, requestedCount);

            if (!assignedFilmIds.length) {
              const noFilmError = new Error('Aucun film disponible pour cette demande.');
              noFilmError.status = 409;
              noFilmError.code = 'NO_ASSIGNABLE_FILMS';
              throw noFilmError;
            }

            await FilmAssignment.bulkCreate(
              assignedFilmIds.map((filmId) => ({
                film_id: filmId,
                comite_member_id: member.id,
              })),
              { ignoreDuplicates: true, transaction }
            );
          }

          await request.update(
            {
              status: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
              rejection_reason: decision === 'APPROVE' ? null : reason,
              reviewed_by_user_id: reviewerId,
              reviewed_at: new Date(),
            },
            { transaction }
          );
        });

        const isApproved = decision === 'APPROVE';
        await Notification.create({
          user_id: request.requester_user_id,
          type: isApproved ? 'INFO' : 'WARNING',
          title: isApproved ? 'Demande de films approuvee' : 'Demande de films refusee',
          content: isApproved
            ? `Votre demande a ete validee. ${assignedFilmIds.length} film(s) supplementaire(s) vous ont ete attribue(s).`
            : `Votre demande de films a ete refusee. Raison: ${reason}`,
          read_at: null,
        });

        return res.status(200).json({
          ok: true,
          id: request.id,
          status: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
          assigned_count: assignedFilmIds.length,
          assigned_film_ids: assignedFilmIds,
        });
      }

      const collaborators = Array.isArray(payload.collaborators) ? payload.collaborators : undefined;
      const updates = { ...payload };
      delete updates.collaborators;

      const film = await Film.findByPk(request.entity_id, { paranoid: false });
      if (!film) {
        return res.status(404).json({ error: 'NOT_FOUND', message: 'Target film not found' });
      }

      await sequelize.transaction(async (transaction) => {
        if (decision === 'APPROVE') {
          await film.update(
            {
              ...updates,
              updated_at: new Date(),
            },
            { transaction }
          );

          if (collaborators !== undefined) {
            const qi = sequelize.getQueryInterface();
            const collaboratorTable = await qi.describeTable('collaborators');
            const hasMobilePhone = Boolean(collaboratorTable?.mobilephone);

            await Collaborator.destroy({
              where: { film_id: film.id },
              transaction,
            });

            const rows = collaborators
              .map((item) => {
                const fullname = String(item?.fullname || '').trim();
                const email = String(item?.email || '').trim();
                if (!fullname || !email) return null;

                const row = {
                  film_id: film.id,
                  civility: String(item?.civility || '').trim() || null,
                  fullname,
                  profession: String(item?.profession || '').trim() || null,
                  email,
                };

                if (hasMobilePhone) {
                  row.mobilephone = String(item?.mobilephone || '').trim() || '';
                }
                return row;
              })
              .filter(Boolean);

            if (rows.length) {
              await Collaborator.bulkCreate(rows, { transaction });
            }
          }
        }

        await request.update(
          {
            status: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
            rejection_reason: decision === 'APPROVE' ? null : reason,
            reviewed_by_user_id: reviewerId,
            reviewed_at: new Date(),
          },
          { transaction }
        );
      });

      const isApproved = decision === 'APPROVE';
      await Notification.create({
        user_id: request.requester_user_id,
        type: isApproved ? 'INFO' : 'WARNING',
        title: isApproved
          ? 'Demande de modification approuvee'
          : 'Demande de modification refusee',
        content: isApproved
          ? `Votre demande de modification pour le film ID ${request.entity_id} a ete validee.`
          : `Votre demande de modification pour le film ID ${request.entity_id} a ete refusee. Raison: ${reason}`,
        read_at: null,
      });

      return res.status(200).json({
        ok: true,
        id: request.id,
        status: decision === 'APPROVE' ? 'APPROVED' : 'REJECTED',
      });
    } catch (error) {
      const statusCode = Number(error?.status || error?.statusCode) || 500;
      if (statusCode !== 500) {
        return res.status(statusCode).json({
          error: error?.code || 'REQUEST_REVIEW_FAILED',
          message: error?.message || 'Review failed',
        });
      }
      return res.status(500).json({ error: error.message });
    }
  }
);

export default router;
