var express = require('express');
var router = express.Router();

/* GET annotation page. */
router.get('/', function(req, res, next) {
  res.render('annotation', { title: 'Express' });
});

module.exports = router;
