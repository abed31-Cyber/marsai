import express from 'express';
import validateRequest from '../../middleware/validate.js';
import {
  COMITE_FILM_REQUEST_TYPE,
  DECISION_STATUSES,
  Op,
  db,
  idParams,
  normalizeToken,
  parsePayload,
  reviewBodySchema,
  toLimit,
} from './_shared.js';

const {
  sequelize,
  User,
  Film,
  FilmAssignment,
  Collaborator,
  ModificationRequest,
  Notification,
} = db;

const router = express.Router();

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
      request_type:
        String(parsePayload(item.requested_payload)?.request_type || '')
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
        title: isApproved ? 'Demande de modification approuvee' : 'Demande de modification refusee',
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
