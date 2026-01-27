import express from 'express';
import { Prices } from '../models/index.js';

const router = express.Router();

// GET all prices
router.get('/', async (req, res) => {
  try {
    const prices = await Prices.findAll();
    res.status(200).json(prices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create a price
router.post('/', async (req, res) => {
  try {
    const price = await Prices.create(req.body);
    res.status(201).json(price);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update a price
router.put('/:id', async (req, res) => {
  try {
    const price = await Prices.findByPk(req.params.id);
    if (!price) {
      return res.status(404).json({ message: 'Price not found' });
    }

    await price.update(req.body);
    res.status(200).json(price);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE a price
router.delete('/:id', async (req, res) => {
  try {
    const price = await Prices.findByPk(req.params.id);
    if (!price) {
      return res.status(404).json({ message: 'Price not found' });
    }

    await price.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
