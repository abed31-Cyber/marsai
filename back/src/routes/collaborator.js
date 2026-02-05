import express from 'express'
import { Collaborator } from '../models/index.js'

const router = express.Router()

// GET all collaborators
router.get('/', async (req, res) => {
  try {
    const collaborators = await Collaborator.findAll()
    res.status(200).json(collaborators)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET a collaborator by ID
router.get('/:id', async (req, res) => {
  try {
    const collaborator = await Collaborator.findByPk(req.params.id)

    if (!collaborator) {
      return res.status(404).json({ message: 'Collaborator not found' })
    }

    res.status(200).json(collaborator)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST create a new collaborator
router.post('/', async (req, res) => {
  try {
    const { civility, fullname, profession, email, mobilephone } = req.body

    // Validation simple
    if (!fullname || !email) {
      return res.status(400).json({
        error: 'fullname and email are required',
      })
    }

    const collaborator = await Collaborator.create({
      civility,
      fullname,
      profession,
      email,
      mobilephone
    })

    res.status(201).json(collaborator)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// PUT update a collaborator
router.put('/:id', async (req, res) => {
  try {
    const collaborator = await Collaborator.findByPk(req.params.id)

    if (!collaborator) {
      return res.status(404).json({ message: 'Collaborator not found' })
    }

    await collaborator.update(req.body)
    res.status(200).json(collaborator)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// DELETE a collaborator
router.delete('/:id', async (req, res) => {
  try {
    const collaborator = await Collaborator.findByPk(req.params.id)

    if (!collaborator) {
      return res.status(404).json({ message: 'Collaborator not found' })
    }

    await collaborator.destroy()
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

export default router
