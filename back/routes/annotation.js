import express from 'express';

const router = express.Router();

/* GET annotation page. */
router.get('/', function (req, res, next) {
  res.render('annotation', { title: 'Express' });
});

export default router;
