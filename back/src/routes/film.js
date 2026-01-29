
import express from 'express';
import { Film } from '../models/index.js';
import multer from 'multer';
import path from 'path';
import { where } from 'sequelize';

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
router.put('/:id', upload.single('video'), async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id);
    if (!film) return res.status(404).json({ message: 'Film not found' });

    // Si un nouveau fichier est uploadé, on met à jour video_url
    if (req.file) {
      req.body.video_url = req.file.path;
    }

    await film.update(req.body);
    res.status(200).json(film);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE film
router.delete('/:id', async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id);
    if (!film) return res.status(404).json({ message: 'Film not found' });

    await film.destroy();
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
