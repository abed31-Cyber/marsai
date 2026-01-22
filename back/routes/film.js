var express = require('express');
var router = express.Router();

/* POST movie listing. */
router.post('/', function(req, res, next) {
  res.send('respond with a resource');
});