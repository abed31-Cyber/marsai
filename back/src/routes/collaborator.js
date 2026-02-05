import express from 'express'
import { Collaborator } from '../models/index.js'
import validateRequest from '../middleware/validate.js'
import { z, idParam, safeText, safeTextOptional, safeEmail } from '../validation/common.js'

const router = express.Router()

const collaboratorIdParams = z.object({ id: idParam }).strict()
const collaboratorCreateSchema = z
  .object({
    civility: safeTextOptional(20),
    fullname: safeText(120),
    profession: safeTextOptional(120),
    email: safeEmail,
  })
  .strict()
const collaboratorUpdateSchema = z
  .object({
    civility: safeTextOptional(20),
    fullname: safeTextOptional(120),
    profession: safeTextOptional(120),
    email: safeEmail.optional(),
  })
  .strict()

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
router.get('/:id', validateRequest({ params: collaboratorIdParams }), async (req, res) => {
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
router.post('/', validateRequest({ body: collaboratorCreateSchema }), async (req, res) => {
  try {
    const { civility, fullname, profession, email, mobilephone } = req.body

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
router.put('/:id', validateRequest({ params: collaboratorIdParams, body: collaboratorUpdateSchema }), async (req, res) => {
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
router.delete('/:id', validateRequest({ params: collaboratorIdParams }), async (req, res) => {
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
