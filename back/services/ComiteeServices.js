import { Op } from 'sequelize';
import { sequelize, Film } from '../models/index.js';

const NOT_SEEN_STATUSES = new Set(['pending', 'submitted']);
const SELECTED_STATUSES = new Set(['selected']);
const REFUSED_STATUSES = new Set(['rejected', 'refused']);

const getAssignmentModel = () => {
  if (!sequelize?.models) return null;
  return (
    sequelize.models.FilmAssignment ||
    sequelize.models.filmAssignment ||
    sequelize.models.film_assignment ||
    null
  );
};

const getFilmStatus = (film) => film?.selection_status ?? film?.status ?? null;

const buildCounts = (films) => ({
  notSeen: films.filter((film) => NOT_SEEN_STATUSES.has(getFilmStatus(film))).length,
  selected: films.filter((film) => SELECTED_STATUSES.has(getFilmStatus(film))).length,
  refused: films.filter((film) => REFUSED_STATUSES.has(getFilmStatus(film))).length,
});

export async function getCommitteeDashboard(userId) {
  const FilmAssignment = getAssignmentModel();
  let filmIds = [];

  if (!FilmAssignment) {
    const films = await Film.findAll();
    return { counts: buildCounts(films), films };
  }

  if (FilmAssignment && userId != null) {
    const assignedIds = await FilmAssignment.findAll({
      where: { committee_member_id: userId },
      attributes: ['film_id'],
    });

    filmIds = assignedIds.map((item) => item.film_id).filter(Boolean);
  }

  if (!filmIds.length) {
    return {
      counts: { notSeen: 0, selected: 0, refused: 0 },
      films: [],
    };
  }

  const films = await Film.findAll({ where: { id: { [Op.in]: filmIds } } });
  return { counts: buildCounts(films), films };
}
