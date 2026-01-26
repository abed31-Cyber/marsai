import express from 'express';
const router = express.Router();

import db from "../models/index.js";

const { Film, Collaborator } = db;

export const submitFilm = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non autorisé" });
    }

const {

      title,
      title_en,
      synopsis,
      synopsis_en,
      duration_seconds,
      language,
      ai_classification,
      ai_stack,
      ai_methodology,
      video_url,
      rights_confirmed,
      rules_acceptation,
      collaborators
    } = req.body;

    if (!rules_acceptation || !rights_confirmed) {
      return res.status(400).json({
        message: "Certifications obligatoires"
      });
    }

    const poster = req.files?.poster?.[0];
    if (!poster) {
      return res.status(400).json({
        message: "Vignette obligatoire"
      });
    }

    const film = await Film.create({
      id_director_film: req.user.id,

      title,
      title_en,
      synopsis,
      synopsis_en,
      duration_seconds,
      language,

      ai_classification,
      ai_stack,
      ai_methodology,

      video_url,
      poster_url: `/uploads/${poster.filename}`,
      subtitles: req.files?.subtitles?.[0]?.filename || null,
      gallery: req.files?.gallery?.map(f => `/uploads/${f.filename}`) || [],

      rights_confirmed,
      rules_acceptation,
      rules_accepted_at: new Date(),

      yt_status: "PENDING",
      selection_status: "SUBMITTED",
      view_count: 0,

      created_at: new Date(),
      updated_at: new Date()
    });

    if (collaborators) {
      const parsed = JSON.parse(collaborators);
      for (const c of parsed) {
        await Collaborator.create({
          film_id: film.id,
          ...c
        });
      }
    }

    res.status(201).json({
      message: "🎬 Film soumis avec succès",
      film
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur soumission film" });
  }
};