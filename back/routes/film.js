import {Film} from "./Film";
import express from 'express';

const router = express.Router();

/* POST movie listing. */
router.post('/', function (req, res, next) {
  res.send('respond with a resource');
});

export default router;
