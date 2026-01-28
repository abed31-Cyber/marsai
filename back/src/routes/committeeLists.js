import express from 'express';
import authMiddleware from '../middleware/auth.js';
import {
  assignFilmToList,
  createCommitteeList,
  deleteCommitteeList,
  listCommitteeLists,
  removeFilmFromList,
} from '../controllers/CommitteeListController.js';

const router = express.Router();

router.use(authMiddleware);

router.get('/', listCommitteeLists);
router.post('/', createCommitteeList);
router.post('/:listId/films', assignFilmToList);
router.delete('/:listId/films/:filmId', removeFilmFromList);
router.delete('/:listId', deleteCommitteeList);

export default router;
