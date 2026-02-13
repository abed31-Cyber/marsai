import express from 'express';
import validateRequest from '../../middleware/validate.js';
import { booleanLikeOptional, z } from '../../validation/common.js';
import { db, idParams } from './_shared.js';

const { Film, Comments, FilmRating } = db;

const router = express.Router();
const moderationListQuery = z
  .object({
    include_deleted: booleanLikeOptional,
    limit: z.coerce.number().int().min(1).max(500).optional(),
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

export default router;
