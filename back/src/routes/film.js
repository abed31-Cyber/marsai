
import express from 'express';
import db from '../models/index.js';
import authMiddleware from '../middleware/auth.js';
import uploadMiddleware from '../middleware/upload.js';
import multer from 'multer';
import path from 'path';
import { where } from 'sequelize';
import { title } from 'process';
import validateRequest from '../middleware/validate.js';
import {
  z,
  safeText,
  safeTextOptional,
  safeLongTextOptional,
  safeEmail,
  safeUrlOptional,
  safePhoneOptional,
  booleanLikeOptional,
  idParam,
} from '../validation/common.js';
import { Op } from 'sequelize';
const { Film, User } = db;



const router = express.Router();

// -----------------------
// Configuration multer
// -----------------------
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/films'); // dossier où les fichiers seront stockés
  },
  filename: function (req, file, cb) {
    // Génère un nom unique : timestamp + nom original
    const uniqueSuffix = Date.now() + '-' + file.originalname;
    cb(null, uniqueSuffix);
  },
});

// Filtrer pour accepter uniquement les fichiers vidéo
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === '.mp4' || ext === '.mov' || ext === '.avi' || ext === '.mkv') {
    cb(null, true);
  } else {
    cb(new Error('Seules les vidéos sont autorisées'), false);
  }
};

const upload = multer({ storage, fileFilter });

const toBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return ['true', '1', 'yes', 'on'].includes(normalized);
  }
  return false;
};

const filmIdParams = z.object({ id: idParam }).strict();
const filmUserParams = z.object({ id: idParam }).strict();

const filmCreateSchema = z
  .object({
    title: safeText(200),
    year: z.coerce.number().int().min(1900).max(2100),
    duration_seconds: z.coerce.number().int().min(1).max(36000),
  })
  .strict();

const filmPatchSchema = z
  .object({
    title: safeTextOptional(200),
    title_en: safeTextOptional(200),
    synopsis: safeLongTextOptional(3000),
    synopsis_en: safeLongTextOptional(3000),
    year: z.coerce.number().int().min(1900).max(2100).optional(),
    duration_seconds: z.coerce.number().int().min(1).max(36000).optional(),
    country: safeTextOptional(80),
    language: safeTextOptional(80),
    original_language: safeTextOptional(80),
    video_url: safeUrlOptional,
    music_credits: safeLongTextOptional(2000),
    director_first_name: safeTextOptional(80),
    director_last_name: safeTextOptional(80),
    director_email: safeEmail.optional(),
    director_phone: safePhoneOptional,
    director_social_links: safeLongTextOptional(1000),
    ai_classification: safeTextOptional(80),
    ai_stack: safeLongTextOptional(1500),
    ai_methodology: safeLongTextOptional(2000),
    subtitles_source: safeTextOptional(40),
    subtitles_mediawen_ref: safeTextOptional(300),
    rights_confirmed: booleanLikeOptional,
    promo_consent: booleanLikeOptional,
    rules_acceptation: booleanLikeOptional,
  })
  .strict();

// -----------------------
// Routes CRUD
// -----------------------

// GET all films
router.get('/', async (req, res) => {
  try {
    const films = await Film.findAll();
    res.status(200).json(films);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/user/:id', validateRequest({ params: filmUserParams }), async (req, res) => {
  try {
    const film = await Film.findAll(
      {
        where: { user_id: req.params.id }
      });
    if (!film) return res.status(404).json({ message: 'Film not found' });
    res.status(200).json(film);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:title', async (req, res) => {
  const params = req.params
  try {
    const film = await Film.findAll({
      where: {
        title: params.title
      }
    })

    if (!film) {
      return res.status(404).json({ message: 'il faut tester' });
    }

    res.status(200).json(film);
  } catch (error) {
    // res.status(500).json({ error: error.message });
  }
});


// GET film by ID
router.get('/:id', validateRequest({ params: filmIdParams }), async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id);
    if (!film) return res.status(404).json({ message: 'Film not found' });
    res.status(200).json(film);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/film/:title', async (req, res) => {
  const params = req.params
  try {
    const film = await Film.findAll({
      where: {
        ai_tool_name: params.title
      }
    })

    if (!film) {
      return res.status(404).json({ message: 'il faut tester' });
    }

    res.status(200).json(film);
  } catch (error) {
    // res.status(500).json({ error: error.message });
  }
});



router.get('/filtre/:d', async (req, res) => {
  const params = req.params.d;

  try {
    const film = await Film.findAll({
      where: {
        title: {
          [Op.like]: `%${params}%`
        }
      }
    });


    if (!film) {
      return res.status(404).json({ message: 'il faut tester' });
    }


    return res.json({
      film
    });

  } catch (error) {
    console.log(error)
    res.status(500).json({ error: error.message });
  }
});


// POST create a film + upload vidéo
router.post('/', upload.single('video'), validateRequest({ body: filmCreateSchema }), async (req, res) => {
  try {
    const { title, year, duration_seconds } = req.body;

    // Ajouter le chemin du fichier uploadé
    const video_url = req.file ? req.file.path : null;

    const film = await Film.create({ title, year, duration_seconds, video_url });

    res.status(201).json(film);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update film
router.patch(
  '/:id',
  authMiddleware,
  uploadMiddleware,
  validateRequest({ params: filmIdParams, body: filmPatchSchema }),
  async (req, res) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
      }

      const film = await Film.findByPk(req.params.id);
      if (!film) return res.status(404).json({ message: 'Film not found' });

      const user = await User.findByPk(userId);
      const isAdmin = user?.role === 'admin';
      if (!isAdmin && film.user_id !== userId) {
        return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' });
      }

      const updates = { ...req.body };

      if (updates.rights_confirmed !== undefined) {
        updates.rights_confirmed = toBoolean(updates.rights_confirmed);
      }
      if (updates.promo_consent !== undefined) {
        updates.promo_consent = toBoolean(updates.promo_consent);
      }
      if (updates.rules_acceptation !== undefined) {
        updates.rules_acceptation = toBoolean(updates.rules_acceptation);
      }

      if (req.files?.poster?.[0]) {
        updates.poster_url = `/uploads/${req.files.poster[0].filename}`;
      }
      if (req.files?.video?.[0]) {
        updates.video_file_url = `/uploads/${req.files.video[0].filename}`;
      }
      if (req.files?.subtitles?.[0]) {
        updates.subtitles = `/uploads/${req.files.subtitles[0].filename}`;
      }

      updates.updated_at = new Date();

      await film.update(updates);
      return res.status(200).json(film);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  });

// DELETE film
router.delete('/:id', authMiddleware, validateRequest({ params: filmIdParams }), async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const film = await Film.findByPk(req.params.id);
    if (!film) return res.status(404).json({ message: 'Film not found' });

    const user = await User.findByPk(userId);
    const isAdmin = user?.role === 'admin';
    if (!isAdmin && film.user_id !== userId) {
      return res.status(403).json({ error: 'FORBIDDEN', message: 'not owner' });
    }

    await film.destroy();
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

export default router;
