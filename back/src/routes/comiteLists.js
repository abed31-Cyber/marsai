import express from 'express';
import authMiddleware from '../middleware/auth.js';
import {
  assignFilmToList,
  createComiteList,
  deleteComiteList,
  listComiteLists,
  removeFilmFromList,
} from '../controllers/ComiteListController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', listComiteLists);
router.post('/', createComiteList);
router.post('/:listId/films', assignFilmToList);
router.delete('/:listId/films/:filmId', removeFilmFromList);
router.delete('/:listId', deleteComiteList);

export default router;
