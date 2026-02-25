import express from 'express';
import { Playlist } from '../models/index.js';
import validateRequest from '../middleware/validate.js';
import { z, idParamOptional } from '../validation/common.js';

const router = express.Router();
const playlistQuerySchema = z.object({ film_id: idParamOptional }).strict();

router.get('/', validateRequest({ query: playlistQuerySchema }), async function(req, res, next) {
  try {
    const where = req.query.film_id ? { film_id: req.query.film_id } : undefined;
    const playlist = await Playlist.findAll({ where });
    res.json(playlist);
  } catch (error) {
    next(error);
  }
});

export default router;
