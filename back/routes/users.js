const express = require('express');
const router = express.Router();
const { User } = require('../models'); // Import the User model

/* GET users listing. */
router.get('/', async function(req, res, next) {
  try {
    const users = await User.findAll();
    res.json(users);
  } catch (error) {
    next(error);
  }
});

/* POST create a new user. */
router.post('/', async function(req, res, next) {
  try {
    // Basic example: create a user with email, password, and role from the request body
    const { email, password, role } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ error: 'email, password, and role are required' });
    }
    const newUser = await User.create({ email, password, role });
    res.status(201).json(newUser);
  } catch (error) {
    // Handle potential errors, like a duplicate email
    res.status(409).json({ error: error.message });
  }
});

module.exports = router;
