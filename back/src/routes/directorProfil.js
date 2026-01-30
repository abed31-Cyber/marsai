import express from 'express'
import { DirectorProfil, User, sequelize } from '../models/index.js'
import authMiddleware from '../middleware/auth.js'
import uploadMiddleware from '../middleware/upload.js'

const router = express.Router()

// GET all director profiles
router.get('/', async (req, res) => {
  try {
    const directors = await DirectorProfil.findAll()
    res.status(200).json(directors)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// GET one director profile by ID
router.get('/:user_id', async (req, res) => {
  try {
    const director = await DirectorProfil.findByPk(req.params.user_id)

    if (!director) {
      return res.status(404).json({ message: 'Director profile not found' })
    }

    res.status(200).json(director)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

// POST create a new director profile
router.post('/', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      country,
      school,
      social_links,
      birth_date,
      bio,
    } = req.body

    // Validation simple
    if (!first_name || !last_name || !email || !password || !country || !school || !bio || !birth_date) {
      return res.status(400).json({
        error: 'first_name, last_name, email, password, country, school, birth_date and bio are required',
      })
    }

    const parsedBirthDate = new Date(birth_date)
    if (Number.isNaN(parsedBirthDate.getTime())) {
      return res.status(400).json({
        error: 'birth_date must be a valid date (YYYY-MM-DD)',
      })
    }

    const existingUser = await User.findOne({ where: { email } })
    if (existingUser) {
      return res.status(409).json({
        error: 'email already registered',
      })
    }

    const result = await sequelize.transaction(async (transaction) => {
      const user = await User.create(
        { email, password, role: 'director' },
        { transaction }
      )

      const director = await DirectorProfil.create(
        {
          user_id: user.id,
          first_name,
          last_name,
          country,
          school,
          social_links: social_links || '',
          birth_date: parsedBirthDate,
          bio,
        },
        { transaction }
      )

      return { user, director }
    })

    res.status(201).json(result)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// PUT update a director profile
router.patch('/:user_id', authMiddleware, uploadMiddleware, async (req, res) => {
  try {
    const userId = Number(req.params.user_id)
    const authId = req.user?.id

    if (!authId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' })
    }

    if (!Number.isFinite(userId)) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'user_id invalid' })
    }

    if (authId !== userId) {
      const user = await User.findByPk(authId)
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' })
      }
    }

    const director = await DirectorProfil.findByPk(userId)
    if (!director) {
      return res.status(404).json({ message: 'Director profile not found' })
    }

    const updates = {}
    const fields = ['first_name', 'last_name', 'country', 'school', 'social_links', 'birth_date', 'bio']
    fields.forEach((field) => {
      if (req.body?.[field] !== undefined) updates[field] = req.body[field]
    })

    if (updates.birth_date) {
      const parsedBirthDate = new Date(updates.birth_date)
      if (Number.isNaN(parsedBirthDate.getTime())) {
        return res.status(400).json({ error: 'birth_date must be a valid date (YYYY-MM-DD)' })
      }
      updates.birth_date = parsedBirthDate
    }

    if (req.files?.avatar?.[0]) {
      updates.avatar_url = `/uploads/${req.files.avatar[0].filename}`
    }

    await director.update(updates)
    return res.status(200).json(director)
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

// DELETE a director profile
router.delete('/:user_id', async (req, res) => {
  try {
    const director = await DirectorProfil.findByPk(req.params.user_id)

    if (!director) {
      return res.status(404).json({ message: 'Director profile not found' })
    }

    await director.destroy()
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})



export default router
