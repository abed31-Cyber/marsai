import { unlink } from "fs/promises";
import db from "../models/index.js";
import { uploadVideoAndReviewForSubmission } from "../services/youtubeSubmissionService.js";
import { enqueueFilmYoutubeUpload } from "../services/filmYoutubeQueue.js";
import {
  getUserYoutubeOauthRecord,
  getUserYoutubeRefreshToken,
} from "../services/userYoutubeOAuthService.js";
import {
  createFilmSubmissionTask,
  getFilmSubmissionTask,
} from "../services/filmSubmissionProgressStore.js";

const { Film, User, DirectorProfil } = db;

const GOOGLE_PROFILE_PLACEHOLDERS = {
  last_name: new Set(["google"]),
  country: new Set(["unknown"]),
  phone: new Set(["+0000000000"]),
  school: new Set(["google"]),
  bio: new Set(["registered with google sign-in"]),
};

const getFestivalYoutubeRefreshToken = () =>
  String(process.env.YOUTUBE_REFRESH_TOKEN || "").trim();

const toBoolean = (value) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    return ["true", "1", "yes", "on"].includes(normalized);
  }
  return false;
};

const toNullableNumber = (value) => {
  if (value === undefined || value === null || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const toNullableString = (value) => {
  if (value === undefined || value === null) return null;
  const str = String(value).trim();
  if (!str || str === "undefined" || str === "null") return null;
  return str;
};

const normalizeToken = (value) => String(value ?? "").trim().toLowerCase();

const toSqlTime = (date = new Date()) => {
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const deleteFileQuietly = async (filePath) => {
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch {
    // ignore cleanup errors
  }
};

const reportProgress = (req, payload) => {
  const callback = req?.progressReporter;
  if (typeof callback !== "function") return;
  callback(payload);
};

const collectUploadedFilePaths = (req) => {
  const fileGroups = req?.files && typeof req.files === "object" ? Object.values(req.files) : [];
  return fileGroups
    .flatMap((group) => (Array.isArray(group) ? group : []))
    .map((file) => String(file?.path || "").trim())
    .filter(Boolean);
};

const cleanupRequestFiles = async (req) => {
  const filePaths = collectUploadedFilePaths(req);
  if (!filePaths.length) return;
  await Promise.all(filePaths.map((filePath) => deleteFileQuietly(filePath)));
};

const buildHttpError = ({ status = 500, code = "INTERNAL_ERROR", message }) => {
  const error = new Error(message || "Erreur interne");
  error.status = status;
  error.code = code;
  return error;
};

const getDirectorProfileIncompleteFields = (profile) => {
  const fields = [];
  const requiredFieldLabels = [
    { key: "first_name", label: "Prénom réalisateur" },
    { key: "last_name", label: "Nom réalisateur" },
    { key: "country", label: "Pays" },
    { key: "phone", label: "Téléphone" },
    { key: "school", label: "École / formation" },
    { key: "birth_date", label: "Date de naissance" },
    { key: "bio", label: "Biographie" },
  ];

  for (const field of requiredFieldLabels) {
    if (!toNullableString(profile?.[field.key])) {
      fields.push(field.label);
    }
  }

  for (const [key, placeholders] of Object.entries(GOOGLE_PROFILE_PLACEHOLDERS)) {
    if (placeholders.has(normalizeToken(profile?.[key]))) {
      const label =
        key === "last_name" ?
          "Nom réalisateur" :
        key === "country" ?
          "Pays" :
          key === "phone" ?
            "Téléphone" :
            key === "school" ?
              "École / formation" :
              "Biographie";
      fields.push(label);
    }
  }

  return [...new Set(fields)];
};

const requireCompletedDirectorProfile = async (userId) => {
  const profile = await DirectorProfil.findByPk(userId, { raw: true });
  const incompleteFields = getDirectorProfileIncompleteFields(profile);
  if (!incompleteFields.length) {
    return profile;
  }

  const error = buildHttpError({
    status: 412,
    code: "DIRECTOR_PROFILE_INCOMPLETE",
    message: "Complétez votre profil réalisateur avant de soumettre un film.",
  });
  error.fields = incompleteFields;
  throw error;
};

const requireAuthenticatedDirector = async (req) => {
  const authUserId = Number(req.user?.id);
  if (!Number.isFinite(authUserId) || authUserId <= 0) {
    throw buildHttpError({
      status: 401,
      code: "UNAUTHORIZED",
      message: "Non autorisé",
    });
  }

  const user = await User.findByPk(authUserId);
  if (!user) {
    throw buildHttpError({
      status: 401,
      code: "UNAUTHORIZED",
      message: "Utilisateur introuvable.",
    });
  }

  const role = String(user.role || "").toLowerCase();
  if (!["director", "realisateur", "admin"].includes(role)) {
    throw buildHttpError({
      status: 403,
      code: "FORBIDDEN",
      message: "Seuls les réalisateurs peuvent soumettre un film.",
    });
  }

  return { userId: authUserId, user };
};

const requireYoutubeOAuthConnection = async (userId) => {
  if (getFestivalYoutubeRefreshToken()) {
    return;
  }
  const oauth = await getUserYoutubeOauthRecord(userId);
  if (!oauth) {
    throw buildHttpError({
      status: 412,
      code: "YOUTUBE_OAUTH_REQUIRED",
      message:
        "Connectez votre chaîne YouTube dans votre profil réalisateur avant de soumettre un film.",
    });
  }
};

export const submitFilm = async (req, res) => {
  let shouldCleanupRequestFiles = true;
  try {
    const { userId: authUserId } = await requireAuthenticatedDirector(req);
    await requireCompletedDirectorProfile(authUserId);
    await requireYoutubeOAuthConnection(authUserId);

    reportProgress(req, {
      stage: "validation",
      progress: 8,
      message: "Validation du formulaire...",
    });

    reportProgress(req, {
      stage: "validation",
      progress: 15,
      message: "Formulaire validé.",
    });

    const {
      title,
      title_en,
      synopsis,
      synopsis_en,
      year,
      duration_seconds,
      country,
      language,
      original_language,
      video_file_url,
      music_credits,
      director_first_name,
      director_last_name,
      director_email,
      director_phone,
      director_social_links,
      ai_classification,
      ai_stack,
      ai_methodology,
      subtitles_source,
      subtitles_mediawen_ref,
      rights_confirmed,
      promo_consent,
      rules_acceptation,
      collaborators,
      ai_tools,
      "ai_tools[]": ai_tools_alt,
    } = req.body;

    const rightsConfirmed = toBoolean(rights_confirmed);
    const rulesAccepted = toBoolean(rules_acceptation);
    const promoConsent = toBoolean(promo_consent);

    if (!rulesAccepted || !rightsConfirmed) {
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

    const videoFile = req.files?.video?.[0] || null;
    const videoUrl = toNullableString(video_file_url);
    if (videoUrl) {
      return res.status(400).json({
        message: "Le lien YouTube manuel n'est plus accepté. Uploadez uniquement un fichier vidéo."
      });
    }
    if (!videoFile) {
      return res.status(400).json({
        message: "Fichier vidéo obligatoire. Il sera uploadé et vérifié automatiquement sur YouTube."
      });
    }

    reportProgress(req, {
      stage: "prepare_files",
      progress: 22,
      message: "Préparation des fichiers...",
    });

    const missingFields = [];
    const requiredStrings = [
      { key: "title", value: toNullableString(title), label: "Titre (FR)" },
      { key: "title_en", value: toNullableString(title_en), label: "Titre (EN)" },
      { key: "synopsis", value: toNullableString(synopsis), label: "Synopsis (FR)" },
      { key: "synopsis_en", value: toNullableString(synopsis_en), label: "Synopsis (EN)" },
      { key: "country", value: toNullableString(country), label: "Pays" },
      { key: "language", value: toNullableString(language), label: "Langue" },
      { key: "original_language", value: toNullableString(original_language), label: "Langue originale" },
      { key: "music_credits", value: toNullableString(music_credits), label: "Droits musique / banques de sons" },
      { key: "director_first_name", value: toNullableString(director_first_name), label: "Prénom réalisateur" },
      { key: "director_last_name", value: toNullableString(director_last_name), label: "Nom réalisateur" },
      { key: "director_email", value: toNullableString(director_email), label: "Email réalisateur" },
      { key: "ai_classification", value: toNullableString(ai_classification), label: "Classification IA" },
      { key: "ai_stack", value: toNullableString(ai_stack), label: "Stack IA" },
      { key: "ai_methodology", value: toNullableString(ai_methodology), label: "Méthodologie IA" },
    ];
    requiredStrings.forEach((field) => {
      if (!field.value) missingFields.push(field.label);
    });
    const durationValue = toNullableNumber(duration_seconds);
    const yearValue = toNullableNumber(year);
    if (!durationValue) missingFields.push("Durée");
    if (!yearValue) missingFields.push("Année");
    if (missingFields.length) {
      return res.status(400).json({
        message: "Champs obligatoires manquants",
        fields: missingFields,
      });
    }

    const normalizedSubtitlesSource = toNullableString(subtitles_source);
    const normalizedSubtitlesMediawenRef = toNullableString(subtitles_mediawen_ref);
    const subtitlesFile = req.files?.subtitles?.[0] || null;
    if (normalizedSubtitlesSource === "upload" && !subtitlesFile) {
      return res.status(400).json({
        message: "Fichier .SRT obligatoire si l'option sous-titres est 'upload'."
      });
    }
    if (normalizedSubtitlesSource === "mediawen" && !normalizedSubtitlesMediawenRef) {
      return res.status(400).json({
        message: "Référence Mediawen obligatoire si l'option Mediawen est sélectionnée."
      });
    }

    reportProgress(req, {
      stage: "youtube_start",
      progress: 35,
      message: "Upload YouTube en attente...",
    });

    const refreshToken =
      getFestivalYoutubeRefreshToken() ||
      String((await getUserYoutubeRefreshToken(authUserId))?.refreshToken || "").trim();
    if (!refreshToken) {
      throw buildHttpError({
        status: 412,
        code: "YOUTUBE_OAUTH_REQUIRED",
        message:
          "Connectez votre chaîne YouTube dans votre profil réalisateur avant de soumettre un film.",
      });
    }

    let youtubeReview = null;
    try {
      youtubeReview = await uploadVideoAndReviewForSubmission({
        filePath: videoFile.path,
        originalFilename: videoFile.originalname,
        fileSize: videoFile.size,
        mimeType: videoFile.mimetype,
        title,
        synopsis,
        refreshToken,
        onProgress: (payload) => reportProgress(req, payload),
      });
    } finally {
      await deleteFileQuietly(videoFile.path);
    }

    if (!youtubeReview?.approved) {
      await Promise.all([
        deleteFileQuietly(poster?.path),
        deleteFileQuietly(subtitlesFile?.path),
      ]);
      return res.status(youtubeReview?.httpStatus || 400).json({
        message: "Soumission refusée: la vérification YouTube a échoué.",
        reason: youtubeReview?.reason || "Verdict YouTube non approuvé.",
        status: youtubeReview?.status || "REJECTED",
        checks: youtubeReview?.checks || {},
        warnings: youtubeReview?.warnings || [],
      });
    }

    reportProgress(req, {
      stage: "persist",
      progress: 96,
      message: "Enregistrement de la soumission...",
    });

    const aiToolsRaw = ai_tools ?? ai_tools_alt ?? [];
    const aiTools = Array.isArray(aiToolsRaw) ? aiToolsRaw : [aiToolsRaw];

    const film = await Film.create({
      user_id: authUserId,

      title: toNullableString(title),
      title_en: toNullableString(title_en),
      synopsis: toNullableString(synopsis),
      synopsis_en: toNullableString(synopsis_en),
      year: yearValue,
      duration_seconds: durationValue,
      country: toNullableString(country),
      language: toNullableString(language),
      original_language: toNullableString(original_language),
      video_url: youtubeReview.videoUrl,
      video_file_url: null,

      poster_url: `/uploads/${poster.filename}`,
      subtitles: subtitlesFile ? `/uploads/${subtitlesFile.filename}` : null,
      subtitles_source: normalizedSubtitlesSource || (subtitlesFile ? "upload" : null),
      subtitles_mediawen_ref: normalizedSubtitlesMediawenRef,

      music_credits: toNullableString(music_credits),
      director_first_name: toNullableString(director_first_name),
      director_last_name: toNullableString(director_last_name),
      director_email: toNullableString(director_email),
      director_phone: toNullableString(director_phone),
      director_social_links: toNullableString(director_social_links),

      rights_confirmed: rightsConfirmed,
      promo_consent: promoConsent,
      rules_acceptation: rulesAccepted,
      // Column is TIME in current schema.
      rules_accepted_at: rulesAccepted ? toSqlTime() : null,

      ai_tool_name: aiTools.length ? aiTools.join(", ") : null,
      ai_classification: toNullableString(ai_classification),
      ai_stack: toNullableString(ai_stack),
      ai_methodology: toNullableString(ai_methodology),

      yt_status: youtubeReview.status,
      yt_reason_message: youtubeReview.reason || null,
      selection_status: "SUBMITTED",
      view_count: 0,

      created_at: new Date(),
      updated_at: new Date()
    });
    shouldCleanupRequestFiles = false;

    if (collaborators && Array.isArray(collaborators) && collaborators.length) {
      const qi = db.sequelize.getQueryInterface();
      const collaboratorTable = await qi.describeTable("collaborators");
      const hasMobilePhone = Boolean(collaboratorTable?.mobilephone);

      const rows = collaborators.map((c) => {
        const row = {
          film_id: film.id,
          civility: toNullableString(c.civility),
          fullname: toNullableString(c.fullname),
          profession: toNullableString(c.profession),
          email: toNullableString(c.email),
        };

        if (hasMobilePhone) {
          row.mobilephone = toNullableString(c.mobilephone) || "";
        }

        return row;
      });

      await qi.bulkInsert("collaborators", rows);
    }

    res.status(201).json({
      message: "🎬 Film soumis avec succès",
      film,
      youtube: {
        videoId: youtubeReview.videoId,
        videoUrl: youtubeReview.videoUrl,
        status: youtubeReview.status,
        reason: youtubeReview.reason,
        warnings: youtubeReview.warnings,
      },
    });

    reportProgress(req, {
      stage: "completed",
      progress: 100,
      message: "Soumission terminée.",
    });

  } catch (error) {
    if (shouldCleanupRequestFiles) {
      await cleanupRequestFiles(req);
    }
    console.error(error);
    const sqlMessage = error?.parent?.sqlMessage || error?.original?.sqlMessage || null;
    const detail = sqlMessage || error?.message || null;
    const statusCode = Number(error?.status || error?.statusCode) || 500;

    res.status(statusCode).json({
      ...(error?.code ? { error: error.code } : {}),
      message: statusCode >= 500 ? "Erreur soumission film" : (error?.message || "Soumission refusée"),
      ...(error?.reason ? { reason: error.reason } : {}),
      ...(Array.isArray(error?.details) ? { details: error.details } : {}),
      ...(Array.isArray(error?.fields) ? { fields: error.fields } : {}),
      ...(Array.isArray(error?.warnings) ? { warnings: error.warnings } : {}),
      ...(error?.checks && typeof error.checks === "object" ? { checks: error.checks } : {}),
      ...(error?.status ? { status: error.status } : {}),
      ...(process.env.NODE_ENV !== "production" && detail ? { detail } : {}),
    });
  }
};

export const submitFilmAsync = async (req, res) => {
  let shouldCleanupRequestFiles = true;
  try {
    const { userId: authUserId } = await requireAuthenticatedDirector(req);
    await requireCompletedDirectorProfile(authUserId);
    // YouTube OAuth connection is NOT required for async submission:
    // the film is saved first, YouTube upload is handled in background queue.

    const {
      title,
      title_en,
      synopsis,
      synopsis_en,
      year,
      duration_seconds,
      country,
      language,
      original_language,
      video_file_url,
      music_credits,
      director_first_name,
      director_last_name,
      director_email,
      director_phone,
      director_social_links,
      ai_classification,
      ai_stack,
      ai_methodology,
      subtitles_source,
      subtitles_mediawen_ref,
      rights_confirmed,
      promo_consent,
      rules_acceptation,
      collaborators,
      ai_tools,
      "ai_tools[]": ai_tools_alt,
    } = req.body;

    const rightsConfirmed = toBoolean(rights_confirmed);
    const rulesAccepted = toBoolean(rules_acceptation);
    const promoConsent = toBoolean(promo_consent);

    if (!rulesAccepted || !rightsConfirmed) {
      return res.status(400).json({
        message: "Certifications obligatoires",
      });
    }

    const poster = req.files?.poster?.[0];
    if (!poster) {
      return res.status(400).json({
        message: "Vignette obligatoire",
      });
    }

    const videoFile = req.files?.video?.[0] || null;
    const manualVideoUrl = toNullableString(video_file_url);
    if (manualVideoUrl) {
      return res.status(400).json({
        message: "Le lien YouTube manuel n'est plus accepté. Uploadez uniquement un fichier vidéo.",
      });
    }
    if (!videoFile) {
      return res.status(400).json({
        message: "Fichier vidéo obligatoire. Il sera uploadé automatiquement sur YouTube.",
      });
    }

    const durationValue = toNullableNumber(duration_seconds);
    const yearValue = toNullableNumber(year);
    const normalizedLanguage = toNullableString(language) || toNullableString(original_language);

    const missingFields = [];
    const requiredStrings = [
      { value: toNullableString(title), label: "Titre (FR)" },
      { value: toNullableString(title_en), label: "Titre (EN)" },
      { value: toNullableString(synopsis), label: "Synopsis (FR)" },
      { value: toNullableString(synopsis_en), label: "Synopsis (EN)" },
      { value: toNullableString(country), label: "Pays" },
      { value: normalizedLanguage, label: "Langue" },
      { value: toNullableString(original_language), label: "Langue originale" },
      { value: toNullableString(music_credits), label: "Droits musique / banques de sons" },
      { value: toNullableString(director_first_name), label: "Prénom réalisateur" },
      { value: toNullableString(director_last_name), label: "Nom réalisateur" },
      { value: toNullableString(director_email), label: "Email réalisateur" },
      { value: toNullableString(ai_classification), label: "Classification IA" },
      { value: toNullableString(ai_stack), label: "Stack IA" },
      { value: toNullableString(ai_methodology), label: "Méthodologie IA" },
    ];
    requiredStrings.forEach((field) => {
      if (!field.value) missingFields.push(field.label);
    });
    if (!durationValue) missingFields.push("Durée");
    if (!yearValue) missingFields.push("Année");
    if (missingFields.length) {
      return res.status(400).json({
        message: "Champs obligatoires manquants",
        fields: missingFields,
      });
    }

    const normalizedSubtitlesSource = toNullableString(subtitles_source);
    const normalizedSubtitlesMediawenRef = toNullableString(subtitles_mediawen_ref);
    const subtitlesFile = req.files?.subtitles?.[0] || null;
    if (normalizedSubtitlesSource === "upload" && !subtitlesFile) {
      return res.status(400).json({
        message: "Fichier .SRT obligatoire si l'option sous-titres est 'upload'.",
      });
    }
    if (normalizedSubtitlesSource === "mediawen" && !normalizedSubtitlesMediawenRef) {
      return res.status(400).json({
        message: "Référence Mediawen obligatoire si l'option Mediawen est sélectionnée.",
      });
    }

    const aiToolsRaw = ai_tools ?? ai_tools_alt ?? [];
    const aiTools = Array.isArray(aiToolsRaw) ? aiToolsRaw : [aiToolsRaw];

    const film = await Film.create({
      user_id: authUserId,

      title: toNullableString(title),
      title_en: toNullableString(title_en),
      synopsis: toNullableString(synopsis),
      synopsis_en: toNullableString(synopsis_en),
      year: yearValue,
      duration_seconds: durationValue,
      country: toNullableString(country),
      language: normalizedLanguage,
      original_language: toNullableString(original_language),
      video_url: null,
      video_file_url: `/uploads/${videoFile.filename}`,

      poster_url: `/uploads/${poster.filename}`,
      subtitles: subtitlesFile ? `/uploads/${subtitlesFile.filename}` : null,
      subtitles_source: normalizedSubtitlesSource || (subtitlesFile ? "upload" : null),
      subtitles_mediawen_ref: normalizedSubtitlesMediawenRef,

      music_credits: toNullableString(music_credits),
      director_first_name: toNullableString(director_first_name),
      director_last_name: toNullableString(director_last_name),
      director_email: toNullableString(director_email),
      director_phone: toNullableString(director_phone),
      director_social_links: toNullableString(director_social_links),

      rights_confirmed: rightsConfirmed,
      promo_consent: promoConsent,
      rules_acceptation: rulesAccepted,
      rules_accepted_at: rulesAccepted ? toSqlTime() : null,

      ai_tool_name: aiTools.length ? aiTools.join(", ") : null,
      ai_classification: toNullableString(ai_classification),
      ai_stack: toNullableString(ai_stack),
      ai_methodology: toNullableString(ai_methodology),

      yt_status: "QUEUED",
      yt_reason_message: "Upload YouTube en file d'attente.",
      selection_status: "PENDING",
      view_count: 0,

      created_at: new Date(),
      updated_at: new Date(),
    });
    shouldCleanupRequestFiles = false;

    if (collaborators && Array.isArray(collaborators) && collaborators.length) {
      const qi = db.sequelize.getQueryInterface();
      const collaboratorTable = await qi.describeTable("collaborators");
      const hasMobilePhone = Boolean(collaboratorTable?.mobilephone);

      const rows = collaborators.map((c) => {
        const row = {
          film_id: film.id,
          civility: toNullableString(c.civility),
          fullname: toNullableString(c.fullname),
          profession: toNullableString(c.profession),
          email: toNullableString(c.email),
        };

        if (hasMobilePhone) {
          row.mobilephone = toNullableString(c.mobilephone) || "";
        }

        return row;
      });

      await qi.bulkInsert("collaborators", rows);
    }

    const task = createFilmSubmissionTask({
      userId: Number.isFinite(authUserId) ? authUserId : null,
      initialMessage: "Soumission enregistrée. Upload YouTube en file d'attente.",
    });

    const queueMeta = await enqueueFilmYoutubeUpload({
      filmId: film.id,
      taskId: task.id,
      localVideoPath: videoFile.path,
      title: toNullableString(title),
      synopsis: toNullableString(synopsis),
    });

    return res.status(202).json({
      task_id: task.id,
      status: "queued",
      progress: 30,
      stage: "queued",
      message: "Soumission finalisée. Le traitement YouTube se fait en arrière-plan.",
      film: {
        id: film.id,
        selection_status: film.selection_status,
        yt_status: film.yt_status,
      },
      queue: queueMeta,
    });
  } catch (error) {
    if (shouldCleanupRequestFiles) {
      await cleanupRequestFiles(req);
    }
    const sqlMessage = error?.parent?.sqlMessage || error?.original?.sqlMessage || null;
    const detail = sqlMessage || error?.message || null;
    const statusCode = Number(error?.status || error?.statusCode) || 500;

    return res.status(statusCode).json({
      ...(error?.code ? { error: error.code } : {}),
      message: statusCode >= 500 ? "Erreur soumission film" : (error?.message || "Soumission refusée"),
      ...(error?.reason ? { reason: error.reason } : {}),
      ...(Array.isArray(error?.details) ? { details: error.details } : {}),
      ...(Array.isArray(error?.fields) ? { fields: error.fields } : {}),
      ...(Array.isArray(error?.warnings) ? { warnings: error.warnings } : {}),
      ...(error?.checks && typeof error.checks === "object" ? { checks: error.checks } : {}),
      ...(error?.status ? { status: error.status } : {}),
      ...(process.env.NODE_ENV !== "production" && detail ? { detail } : {}),
    });
  }
};

export const getFilmSubmissionStatus = async (req, res) => {
  const taskId = String(req.params.task_id || "").trim();
  if (!taskId) {
    return res.status(400).json({
      message: "task_id requis",
    });
  }

  const task = getFilmSubmissionTask(taskId);
  if (!task) {
    return res.status(404).json({
      message: "Tâche introuvable",
    });
  }

  const authUserId = Number(req.user?.id);
  if (
    Number.isFinite(task.user_id) &&
    task.user_id > 0 &&
    (!Number.isFinite(authUserId) || authUserId !== task.user_id)
  ) {
    return res.status(403).json({
      message: "Accès refusé à cette tâche.",
    });
  }

  return res.status(200).json({
    task_id: task.id,
    status: task.status,
    progress: task.progress,
    stage: task.stage,
    message: task.message,
    ...(task.status === "completed" ? { result: task.result } : {}),
    ...(task.status === "failed" ? { error: task.error } : {}),
  });
};
