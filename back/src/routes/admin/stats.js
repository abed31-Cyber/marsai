import express from 'express';
import validateRequest from '../../middleware/validate.js';
import { z } from '../../validation/common.js';
import { Op, db } from './_shared.js';
import {
  DECISION_STATUSES,
  incrementMap,
  mapToTopArray,
  normalizeToken,
  splitTokens,
} from './_shared.js';

const { Film, Comments, FilmRating, User, DirectorProfil } = db;

const router = express.Router();
const statsQuerySchema = z
  .object({
    top: z.coerce.number().int().min(1).max(50).optional(),
  })
  .strict();

router.get('/stats', validateRequest({ query: statsQuerySchema }), async (req, res) => {
  try {
    const topLimit = req.query.top ?? 12;
    const [films, commentCount, ratingCount, registrationCount, directors] = await Promise.all([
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
      DirectorProfil.findAll({
        attributes: ['gender'],
        raw: true,
      }),
    ]);

    const countryMap = new Map();
    const aiToolsMap = new Map();
    const musicMap = new Map();
    const genderCounts = { male: 0, female: 0, other: 0 };
    const votedFilms = films.reduce((acc, film) => {
      const status = normalizeToken(film?.selection_status);
      return DECISION_STATUSES.has(status) ? acc + 1 : acc;
    }, 0);

    for (const film of films) {
      incrementMap(countryMap, film.country || 'Non renseigné');
      splitTokens(film.ai_tool_name).forEach((tool) => incrementMap(aiToolsMap, tool));
      splitTokens(film.music_credits).forEach((music) => incrementMap(musicMap, music));
    }

    for (const director of directors) {
      const gender = normalizeToken(director?.gender);
      if (gender === 'male') {
        genderCounts.male += 1;
      } else if (gender === 'female') {
        genderCounts.female += 1;
      } else {
        genderCounts.other += 1;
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
        { label: 'Autres', count: genderCounts.other },
      ],
      filmsByCountry: mapToTopArray(countryMap, topLimit),
      mostUsedAiTools: mapToTopArray(aiToolsMap, topLimit),
      mostUsedMusicCredits: mapToTopArray(musicMap, topLimit),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
