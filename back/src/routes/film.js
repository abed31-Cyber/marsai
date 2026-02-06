
import express from 'express';
import db from '../models/index.js';
import authMiddleware from '../middleware/auth.js';
import uploadMiddleware from '../middleware/upload.js';
import multer from 'multer';
import path from 'path';
import { where } from 'sequelize';
import { title } from 'process';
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

router.get('/user/:id', async (req, res) => {
  try {
    const film = await Film.findAll(
      {where:{user_id:req.params.id}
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
      where:{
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
router.get('/:id', async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id);
    if (!film) return res.status(404).json({ message: 'Film not found' });
    res.status(200).json(film);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// POST create a film + upload vidéo
router.post('/', upload.single('video'), async (req, res) => {
  try {
    const { title, year, duration_seconds } = req.body;

    if (!title || !year || !duration_seconds) {
      return res.status(400).json({
        error: 'title, year and duration_seconds are required',
      });
    }

    // Ajouter le chemin du fichier uploadé
    const video_url = req.file ? req.file.path : null;

    const film = await Film.create({
      ...req.body,
      video_url,
    });

    res.status(201).json(film);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update film
router.patch('/:id', authMiddleware, uploadMiddleware, async (req, res) => {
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

    const updates = {};
    const fields = [
      'title',
      'title_en',
      'synopsis',
      'synopsis_en',
      'year',
      'duration_seconds',
      'country',
      'language',
      'original_language',
      'video_url',
      'music_credits',
      'director_first_name',
      'director_last_name',
      'director_email',
      'director_phone',
      'director_social_links',
      'ai_classification',
      'ai_stack',
      'ai_methodology',
      'subtitles_source',
      'subtitles_mediawen_ref',
      'rights_confirmed',
      'promo_consent',
      'rules_acceptation',
    ];

    fields.forEach((field) => {
      if (req.body?.[field] !== undefined) {
        if (['rights_confirmed', 'promo_consent', 'rules_acceptation'].includes(field)) {
          updates[field] = toBoolean(req.body[field]);
        } else {
          updates[field] = req.body[field];
        }
      }
    });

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
router.delete('/:id', authMiddleware, async (req, res) => {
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
