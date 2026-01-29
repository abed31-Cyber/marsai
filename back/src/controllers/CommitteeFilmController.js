import db from '../models/index.js';
import { notifyFilmStatusChange } from '../services/notificationService.js';

const { Film, CommitteeListItem } = db;

const parseUserId = (req) => {
  const raw =
    req?.user?.id ??
    req?.headers?.['x-user-id'] ??
    req?.query?.user_id ??
    req?.body?.user_id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeStatus = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

const mapStatus = (value) => {
  const normalized = normalizeStatus(value);
  if (['selected', 'selectionne', 'selectionnee'].includes(normalized)) return 'SELECTED';
  if (['refused', 'refuse', 'refusee', 'rejected'].includes(normalized)) return 'REFUSED';
  if (['to discuss', 'to_discuss', 'a discuter', 'discussion'].includes(normalized)) {
    return 'TO_DISCUSS';
  }
  if (
    ['not seen', 'not_seen', 'non visionnee', 'non visionne', 'submitted', 'pending'].includes(
      normalized
    )
  ) {
    return 'SUBMITTED';
  }
  return null;
};

export async function updateCommitteeFilmStatus(req, res, next) {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const filmId = Number(req.params.filmId);
    if (!Number.isFinite(filmId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'film_id required' });
    }

    const status = mapStatus(req.body?.status);
    if (!status) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'status invalid' });
    }

    const film = await Film.findByPk(filmId);
    if (!film) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'film not found' });
    }

    if (status === 'SELECTED' || status === 'REFUSED') {
      await CommitteeListItem.destroy({
        where: { committee_member_id: userId, film_id: filmId },
      });
    }

    const previousStatus = film.selection_status;

    await film.update({
      selection_status: status,
      updated_at: new Date(),
    });

    try {
      await notifyFilmStatusChange({ film, status, previousStatus });
    } catch (notifyError) {
      console.error('Erreur notification selection/moderation:', notifyError);
    }

    return res.status(200).json({
      film: typeof film.toJSON === 'function' ? film.toJSON() : film,
    });
  } catch (error) {
    return next(error);
  }
}
