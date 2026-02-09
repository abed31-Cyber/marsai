
import db from "../models/index.js";
import {
  z,
  safeText,
  safeTextOptional,
  safeLongText,
  safeLongTextOptional,
  safeEmail,
  safeUrlOptional,
  safePhoneOptional,
  booleanLike,
  booleanLikeOptional,
  stringArray,
  jsonArray,
} from "../validation/common.js";

const { Film, User } = db;

const collaboratorSchema = z
  .object({
    civility: safeTextOptional(20),
    fullname: safeText(120),
    profession: safeTextOptional(120),
    email: safeEmail,
    mobilephone: safePhoneOptional,
  })
  .strict();

const filmSubmissionSchema = z
  .object({
    title: safeText(200),
    title_en: safeText(200),
    synopsis: safeLongText(3000),
    synopsis_en: safeLongText(3000),
    year: z.coerce.number().int().min(1900).max(2100),
    duration_seconds: z.coerce.number().int().min(1).max(36000),
    country: safeText(80),
    language: safeText(80),
    original_language: safeText(80),
    video_url: safeUrlOptional,
    music_credits: safeLongText(2000),
    director_first_name: safeText(80),
    director_last_name: safeText(80),
    director_email: safeEmail,
    director_phone: safePhoneOptional,
    director_social_links: safeLongText(1000),
    ai_classification: safeText(80),
    ai_stack: safeLongText(1500),
    ai_methodology: safeLongText(2000),
    subtitles_source: z.enum(["upload", "mediawen"]).optional(),
    subtitles_mediawen_ref: safeTextOptional(300),
    rights_confirmed: booleanLike,
    promo_consent: booleanLikeOptional,
    rules_acceptation: booleanLike,
    ai_tools: stringArray(safeText(80)).optional(),
    "ai_tools[]": stringArray(safeText(80)).optional(),
    collaborators: jsonArray(collaboratorSchema).optional(),
  })
  .strict();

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

const toSqlTime = (date = new Date()) => {
  const pad = (value) => String(value).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

const extractYoutubeId = (rawUrl) => {
  if (!rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return url.pathname.replace("/", "") || null;
    }
    if (
      host.endsWith("youtube.com") ||
      host.endsWith("youtube-nocookie.com")
    ) {
      if (url.searchParams.get("v")) return url.searchParams.get("v");
      const parts = url.pathname.split("/").filter(Boolean);
      const index = parts.findIndex((part) => ["embed", "shorts"].includes(part));
      if (index !== -1 && parts[index + 1]) return parts[index + 1];
    }
  } catch {
    return null;
  }
  return null;
};

const checkYoutubeCopyright = async (videoUrl) => {
  const videoId = extractYoutubeId(videoUrl);
  if (!videoId) {
    return {
      status: "SKIPPED",
      reason: "Non-YouTube ou URL invalide",
      passed: true,
    };
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  const requireCheck = process.env.YOUTUBE_API_REQUIRED === "true";
  if (!apiKey) {
    return {
      status: "PENDING",
      reason: "YOUTUBE_API_KEY manquante",
      passed: !requireCheck,
      message: "Vérification YouTube impossible sans clé API.",
    };
  }

  const apiUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
  apiUrl.searchParams.set("part", "contentDetails,status");
  apiUrl.searchParams.set("id", videoId);
  apiUrl.searchParams.set("key", apiKey);

  const response = await fetch(apiUrl);
  if (!response.ok) {
    return {
      status: "ERROR",
      reason: `Erreur API YouTube (${response.status})`,
      passed: false,
      message: "Erreur lors de la vérification YouTube.",
    };
  }

  const data = await response.json();
  const item = data?.items?.[0];
  if (!item) {
    return {
      status: "REJECTED",
      reason: "Vidéo YouTube introuvable",
      passed: false,
      message: "Vidéo YouTube introuvable.",
    };
  }

  const licensedContent = item.contentDetails?.licensedContent;
  const license = item.status?.license;
  if (licensedContent === true && license !== "creativeCommon") {
    return {
      status: "REJECTED",
      reason: "Contenu sous droits détecté par YouTube",
      passed: false,
      message: "Droits d'auteur détectés par YouTube.",
    };
  }

  return {
    status: "APPROVED",
    reason: license ? `Licence: ${license}` : "Vérifié par YouTube",
    passed: true,
  };
};

export const submitFilm = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Non autorisé" });
    }

    const parsed = filmSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: "VALIDATION_ERROR",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    req.body = parsed.data;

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
      video_url,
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
    const videoUrl = toNullableString(video_url);
    if (!videoFile && !videoUrl) {
      return res.status(400).json({
        message: "Lien YouTube ou fichier vidéo obligatoire"
      });
    }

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
      { key: "director_social_links", value: toNullableString(director_social_links), label: "Liens réseaux sociaux" },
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

    let effectiveVideoUrl = videoUrl;
    let youtubeCheck = {
      status: "SKIPPED",
      reason: "Aucun lien YouTube fourni",
      passed: true,
    };

    if (videoUrl) {
      const checkResult = await checkYoutubeCopyright(videoUrl);
      if (!checkResult.passed) {
        if (videoFile) {
          // Fallback demandé: si le lien YouTube est refusé mais qu'un fichier est uploadé,
          // on garde la soumission en priorisant le fichier et on neutralise video_url.
          effectiveVideoUrl = null;
          youtubeCheck = {
            status: "FALLBACK_FILE",
            reason: `Lien YouTube ignoré: ${checkResult.reason || "vérification impossible"}`,
            passed: true,
          };
        } else {
          return res.status(checkResult.status === "ERROR" ? 503 : 400).json({
            message: checkResult.message || "Vérification YouTube échouée.",
            reason: checkResult.reason,
          });
        }
      } else {
        youtubeCheck = checkResult;
      }
    }

    const aiToolsRaw = ai_tools ?? ai_tools_alt ?? [];
    const aiTools = Array.isArray(aiToolsRaw) ? aiToolsRaw : [aiToolsRaw];

    let safeUserId = req.user?.id ?? null;
    if (safeUserId != null) {
      const existingUser = await User.findByPk(safeUserId);
      if (!existingUser) {
        safeUserId = null;
      }
    }

    const film = await Film.create({
      user_id: safeUserId,

      title: toNullableString(title),
      title_en: toNullableString(title_en),
      synopsis: toNullableString(synopsis),
      synopsis_en: toNullableString(synopsis_en),
      year: yearValue,
      duration_seconds: durationValue,
      country: toNullableString(country),
      language: toNullableString(language),
      original_language: toNullableString(original_language),
      video_url: effectiveVideoUrl,
      video_file_url: videoFile ? `/uploads/${videoFile.filename}` : null,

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

      yt_status: youtubeCheck.status,
      yt_reason_message: youtubeCheck.reason || null,
      selection_status: "SUBMITTED",
      view_count: 0,

      created_at: new Date(),
      updated_at: new Date()
    });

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
      ...(youtubeCheck.status === "FALLBACK_FILE"
        ? { warning: "Lien YouTube ignoré, vidéo uploadée utilisée." }
        : {}),
    });

  } catch (error) {
    console.error(error);
    const sqlMessage = error?.parent?.sqlMessage || error?.original?.sqlMessage || null;
    const detail = sqlMessage || error?.message || null;

    res.status(500).json({
      message: "Erreur soumission film",
      ...(process.env.NODE_ENV !== "production" && detail ? { detail } : {}),
    });
  }
};
