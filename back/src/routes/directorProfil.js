import express from 'express'
import { DirectorProfil, User, sequelize } from '../models/index.js'
import authMiddleware from '../middleware/auth.js'
import uploadMiddleware from '../middleware/upload.js'
import validateRequest from '../middleware/validate.js'
import {
  z,
  safeEmail,
  safeText,
  safeTextOptional,
  safeLongText,
  safeLongTextOptional,
  dateString,
  dateStringOptional,
  idParam,
} from '../validation/common.js'

const router = express.Router()

const directorIdParams = z.object({ user_id: idParam }).strict()
const directorCreateSchema = z
  .object({
    first_name: safeText(80),
    last_name: safeText(80),
    email: safeEmail,
    password: safeText(128),
    country: safeText(80),
    school: safeText(120),
    social_links: safeLongTextOptional(800),
    birth_date: dateString,
    bio: safeLongText(2000),
  })
  .strict()

const directorUpdateSchema = z
  .object({
    first_name: safeTextOptional(80),
    last_name: safeTextOptional(80),
    country: safeTextOptional(80),
    school: safeTextOptional(120),
    social_links: safeLongTextOptional(800),
    birth_date: dateStringOptional,
    bio: safeLongTextOptional(2000),
  })
  .strict()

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
router.get('/:user_id', validateRequest({ params: directorIdParams }), async (req, res) => {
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
router.post('/', validateRequest({ body: directorCreateSchema }), async (req, res) => {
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

    const parsedBirthDate = new Date(birth_date)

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
router.patch(
  '/:user_id',
  authMiddleware,
  uploadMiddleware,
  validateRequest({ params: directorIdParams, body: directorUpdateSchema }),
  async (req, res) => {
  try {
    const userId = Number(req.params.user_id)
    const authId = Number(req.user?.id)

    if (!Number.isFinite(authId) || authId <= 0) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' })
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

    const updates = { ...req.body }

    if (updates.birth_date) {
      updates.birth_date = new Date(updates.birth_date)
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
router.delete('/:user_id', validateRequest({ params: directorIdParams }), async (req, res) => {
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
