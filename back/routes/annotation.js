import express from 'express'
import { Annotation } from '../models/index.js'

const router = express.Router()

// GET all annotations
router.get('/', async (req, res) => {
  try {
    const annotations = await Annotation.findAll()
    res.status(200).json(annotations)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST create an annotation
router.post('/', async (req, res) => {
  try {
    const annotation = await Annotation.create(req.body)
    res.status(201).json(annotation)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// PUT update an annotation
router.put('/:id', async (req, res) => {
  try {
    const annotation = await Annotation.findByPk(req.params.id)

    if (!annotation) {
      return res.status(404).json({ message: 'Annotation not found' })
    }

    await annotation.update(req.body)
    res.status(200).json(annotation)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// DELETE an annotation
router.delete('/:id', async (req, res) => {
  try {
    const annotation = await Annotation.findByPk(req.params.id)

    if (!annotation) {
      return res.status(404).json({ message: 'Annotation not found' })
    }

    await annotation.destroy()
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
