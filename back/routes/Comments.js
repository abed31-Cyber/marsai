import express from 'express';
import { Comments } from '../models/index.js';

const router = express.Router();

// GET all comments
router.get('/comments', async (req, res) => {
  try {
    const comments = await Comments.findAll();
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create a comment
router.post('/comments', async (req, res) => {
  try {
    const comment = await Comments.create(req.body);
    res.status(201).json(comment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update a comment
router.put('/comments/:id', async (req, res) => {
  try {
    const comment = await Comments.findByPk(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    await comment.update(req.body);
    res.status(200).json(comment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE a comment
router.delete('/comments/:id', async (req, res) => {
  try {
    const comment = await Comments.findByPk(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    await comment.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
