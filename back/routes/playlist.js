const express = require('express');
const router = express.Router();
const {Playlist} = require('../models')

router.get('/', async function(req, res, next) {
  try {
    const playlist = await Playlist.findAll();
    res.json(playlist);
  } catch (error) {
    next(error);
  }
});




module.exports= router;