import path from 'path';
import { unlink } from 'fs/promises';
import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import db from '../models/index.js';
import { uploadVideoAndReviewForSubmission } from './youtubeSubmissionService.js';
import { getUserYoutubeRefreshToken } from './userYoutubeOAuthService.js';
import {
  updateFilmSubmissionTask,
  completeFilmSubmissionTask,
  failFilmSubmissionTask,
} from './filmSubmissionProgressStore.js';

const { Film } = db;

const QUEUE_NAME = 'film-youtube-upload';
const JOB_NAME = 'upload-film-video';

const toPositiveInt = (value, fallback) => {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return parsed;
};

const toBoolean = (value) => {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase();
  return ['1', 'true', 'yes', 'on'].includes(normalized);
};

const MAX_CONCURRENCY = toPositiveInt(process.env.YOUTUBE_UPLOAD_CONCURRENCY, 2);
const JOB_ATTEMPTS = toPositiveInt(process.env.YOUTUBE_UPLOAD_JOB_ATTEMPTS, 1);
const JOB_BACKOFF_MS = toPositiveInt(process.env.YOUTUBE_UPLOAD_JOB_BACKOFF_MS, 15000);
const getFestivalYoutubeRefreshToken = () =>
  String(process.env.YOUTUBE_REFRESH_TOKEN || '').trim();
const useDirectorYoutubeAccountOnly = () =>
  String(process.env.YOUTUBE_UPLOAD_ACCOUNT_MODE || '').trim().toLowerCase() === 'director';

const buildRedisOptions = () => {
  const options = {
    host: String(process.env.REDIS_HOST || 'redis').trim() || 'redis',
    port: toPositiveInt(process.env.REDIS_PORT, 6379),
    db: toPositiveInt(process.env.REDIS_DB, 0),
    maxRetriesPerRequest: null,
  };

  const password = String(process.env.REDIS_PASSWORD || '').trim();
  if (password) options.password = password;

  if (toBoolean(process.env.REDIS_TLS)) {
    options.tls = {};
  }

  return options;
};

const createRedisConnection = () => {
  const connection = new IORedis(buildRedisOptions());
  connection.on('error', (error) => {
    console.error('[filmYoutubeQueue] Redis error:', error?.message || error);
  });
  return connection;
};

let queueInstance = null;

const getQueue = () => {
  if (queueInstance) return queueInstance;
  queueInstance = new Queue(QUEUE_NAME, {
    connection: createRedisConnection(),
    defaultJobOptions: {
      removeOnComplete: 1000,
      removeOnFail: 5000,
    },
  });
  return queueInstance;
};

const deleteFileQuietly = async (filePath) => {
  if (!filePath) return;
  try {
    await unlink(filePath);
  } catch {
    // Ignore cleanup errors.
  }
};

const normalizeUploadPath = (filePath) => {
  const raw = String(filePath || '').trim();
  if (!raw) return null;
  if (path.isAbsolute(raw)) return raw;
  if (raw.startsWith('/uploads/')) {
    return path.resolve('uploads', raw.slice('/uploads/'.length));
  }
  if (raw.startsWith('uploads/')) {
    return path.resolve(raw);
  }
  return path.resolve(raw);
};

const updateTaskProgress = (taskId, payload) => {
  if (!taskId) return;
  updateFilmSubmissionTask(taskId, {
    status: payload?.status || 'processing',
    progress: payload?.progress,
    stage: payload?.stage || 'processing',
    message: payload?.message || 'Traitement en cours...',
  });
};

const failOAuthPrecondition = async ({ film, taskId, message }) => {
  await film
    .update({
      yt_status: 'OAUTH_REQUIRED',
      yt_reason_message: message,
      selection_status: 'PENDING',
      updated_at: new Date(),
    })
    .catch(() => {});

  failFilmSubmissionTask(taskId, {
    statusCode: 412,
    message,
    status: 'OAUTH_REQUIRED',
  });
};

const processJob = async (jobPayload) => {
  const { filmId, taskId, localVideoPath, title, synopsis } = jobPayload;
  const resolvedVideoPath = normalizeUploadPath(localVideoPath);
  let keepLocalVideoForPlayback = false;

  const film = await Film.findByPk(filmId);
  if (!film) {
    failFilmSubmissionTask(taskId, {
      statusCode: 404,
      message: 'Film introuvable pour traitement YouTube.',
    });
    return { ok: false, reason: 'film_not_found' };
  }

  if (!resolvedVideoPath) {
    await film
      .update({
        video_file_url: null,
        yt_status: 'ERROR',
        yt_reason_message: 'Fichier vidéo local introuvable pour upload YouTube.',
        selection_status: 'PENDING',
        updated_at: new Date(),
      })
      .catch(() => {});

    failFilmSubmissionTask(taskId, {
      statusCode: 400,
      message: 'Fichier vidéo introuvable pour traitement YouTube.',
    });
    return { ok: false, reason: 'video_missing' };
  }

  const localVideoPublicUrl =
    String(film.video_linkYt_url || '').trim() || `/uploads/${path.basename(resolvedVideoPath)}`;

  const ownerUserId = Number(film.user_id);
  const festivalRefreshToken = getFestivalYoutubeRefreshToken();
  let selectedRefreshToken = '';

  if (!useDirectorYoutubeAccountOnly() && festivalRefreshToken) {
    selectedRefreshToken = festivalRefreshToken;
  }

  if (!selectedRefreshToken) {
    if (!Number.isFinite(ownerUserId) || ownerUserId <= 0) {
      const message =
        "Impossible de traiter ce film: aucun token YouTube disponible (festival ou réalisateur).";
      await failOAuthPrecondition({ film, taskId, message });
      keepLocalVideoForPlayback = true;
      return { ok: false, reason: 'owner_missing' };
    }

    try {
      const oauthCredentials = await getUserYoutubeRefreshToken(ownerUserId);
      selectedRefreshToken = String(oauthCredentials?.refreshToken || '').trim();
    } catch (error) {
      const message =
        error?.message || "Impossible de lire les identifiants YouTube du réalisateur.";
      await failOAuthPrecondition({ film, taskId, message });
      keepLocalVideoForPlayback = true;
      return { ok: false, reason: 'oauth_unreadable' };
    }
  }

  if (!selectedRefreshToken) {
    const message =
      "Aucun token YouTube valide: configurez YOUTUBE_REFRESH_TOKEN (compte festival) ou connectez la chaîne du réalisateur.";
    await failOAuthPrecondition({ film, taskId, message });
    keepLocalVideoForPlayback = true;
    return { ok: false, reason: 'oauth_missing' };
  }

  try {
    await film.update({
      yt_status: 'UPLOADING',
      yt_reason_message: 'Upload YouTube en cours...',
      updated_at: new Date(),
    });

    updateTaskProgress(taskId, {
      progress: 35,
      stage: 'youtube_start',
      message: 'Upload YouTube en cours...',
    });

    const youtubeReview = await uploadVideoAndReviewForSubmission({
      filePath: resolvedVideoPath,
      originalFilename: path.basename(resolvedVideoPath || ''),
      title,
      synopsis,
      refreshToken: selectedRefreshToken,
      onProgress: (payload) => updateTaskProgress(taskId, payload),
    });

    if (youtubeReview?.approved) {
      await film.update({
        video_url: youtubeReview.videoUrl,
        video_file_url: null,
        yt_status: youtubeReview.status || 'APPROVED',
        yt_reason_message: youtubeReview.reason || null,
        selection_status: 'SUBMITTED',
        updated_at: new Date(),
      });

      completeFilmSubmissionTask(taskId, {
        statusCode: 200,
        payload: {
          message: 'Upload YouTube terminé.',
          film_id: film.id,
          youtube: {
            videoId: youtubeReview.videoId,
            videoUrl: youtubeReview.videoUrl,
            status: youtubeReview.status,
            reason: youtubeReview.reason,
            warnings: youtubeReview.warnings,
          },
        },
      });
      return { ok: true, approved: true };
    }

    const normalizedReviewStatus = String(youtubeReview?.status || '').toUpperCase();
    const isPendingReview = normalizedReviewStatus === 'PENDING_REVIEW';

    if (isPendingReview) {
      await film.update({
        video_url: youtubeReview?.videoUrl || null,
        // Keep local fallback while YouTube is still processing.
        video_file_url: localVideoPublicUrl,
        yt_status: youtubeReview.status,
        yt_reason_message: youtubeReview.reason || "Analyse YouTube en cours.",
        selection_status: 'PENDING',
        updated_at: new Date(),
      });

      completeFilmSubmissionTask(taskId, {
        statusCode: 202,
        payload: {
          message:
            "Upload YouTube terminé, analyse en cours. La source locale reste disponible pour le visionnage.",
          film_id: film.id,
          youtube: {
            videoId: youtubeReview.videoId,
            videoUrl: youtubeReview.videoUrl,
            status: youtubeReview.status,
            reason: youtubeReview.reason,
            warnings: youtubeReview.warnings,
          },
        },
      });

      keepLocalVideoForPlayback = true;
      return { ok: true, approved: false, pending: true };
    }

    await film.update({
      video_file_url: null,
      yt_status: youtubeReview?.status || 'REJECTED',
      yt_reason_message: youtubeReview?.reason || 'Verdict YouTube non approuvé.',
      selection_status: 'PENDING',
      updated_at: new Date(),
    });

    failFilmSubmissionTask(taskId, {
      statusCode: youtubeReview?.httpStatus || 400,
      message: 'Soumission refusée: la vérification YouTube a échoué.',
      reason: youtubeReview?.reason || null,
      status: youtubeReview?.status || 'REJECTED',
      checks: youtubeReview?.checks || {},
      warnings: youtubeReview?.warnings || [],
    });
    keepLocalVideoForPlayback = true;
    return { ok: true, approved: false };
  } catch (error) {
    await film
      .update({
        video_file_url: null,
        yt_status: String(error?.code || 'ERROR'),
        yt_reason_message: error?.message || 'Erreur YouTube inconnue.',
        selection_status: 'PENDING',
        updated_at: new Date(),
      })
      .catch(() => {});

    failFilmSubmissionTask(taskId, {
      statusCode: Number(error?.status || error?.statusCode || error?.httpStatus) || 503,
      message: error?.message || "Erreur interne pendant l'upload YouTube.",
      reason: error?.reason || null,
      details: Array.isArray(error?.details) ? error.details : [],
      fields: Array.isArray(error?.fields) ? error.fields : [],
      warnings: Array.isArray(error?.warnings) ? error.warnings : [],
      checks: error?.checks && typeof error.checks === 'object' ? error.checks : {},
    });
    keepLocalVideoForPlayback = true;
    return { ok: false, reason: 'processing_error' };
  } finally {
    if (!keepLocalVideoForPlayback) {
      await deleteFileQuietly(resolvedVideoPath);
    }
  }
};

export const enqueueFilmYoutubeUpload = async ({
  filmId,
  taskId,
  localVideoPath,
  title,
  synopsis,
}) => {
  const queue = getQueue();
  const payload = {
    filmId: Number(filmId),
    taskId: String(taskId || '').trim() || null,
    localVideoPath: String(localVideoPath || '').trim(),
    title: String(title || '').trim(),
    synopsis: String(synopsis || '').trim(),
  };

  if (!Number.isFinite(payload.filmId) || payload.filmId <= 0) {
    throw new Error('filmId invalide pour la file YouTube.');
  }
  if (!payload.localVideoPath) {
    throw new Error('Chemin vidéo manquant pour la file YouTube.');
  }

  const job = await queue.add(JOB_NAME, payload, {
    jobId: payload.taskId ? `task-${payload.taskId}` : undefined,
    attempts: JOB_ATTEMPTS,
    backoff: JOB_ATTEMPTS > 1 ? { type: 'exponential', delay: JOB_BACKOFF_MS } : undefined,
  });

  updateTaskProgress(payload.taskId, {
    status: 'queued',
    progress: 30,
    stage: 'queued',
    message: "Soumission enregistrée. Upload YouTube en file d'attente.",
  });

  const counts = await queue.getJobCounts('waiting', 'active', 'delayed');
  return {
    queued: true,
    queue_name: QUEUE_NAME,
    job_id: job?.id || null,
    waiting: Number(counts.waiting || 0),
    active: Number(counts.active || 0),
    delayed: Number(counts.delayed || 0),
    concurrency: MAX_CONCURRENCY,
  };
};

let workerInstance = null;

export const startFilmYoutubeUploadWorker = () => {
  if (workerInstance) return workerInstance;

  const worker = new Worker(
    QUEUE_NAME,
    async (job) => {
      const payload = job?.data && typeof job.data === 'object' ? job.data : {};
      return processJob(payload);
    },
    {
      connection: createRedisConnection(),
      concurrency: MAX_CONCURRENCY,
    }
  );

  worker.on('active', (job) => {
    const taskId = String(job?.data?.taskId || '').trim();
    updateTaskProgress(taskId, {
      status: 'processing',
      progress: 32,
      stage: 'worker_active',
      message: 'Traitement YouTube démarré.',
    });
  });

  worker.on('completed', (job) => {
    const filmId = Number(job?.data?.filmId);
    const safeFilmId = Number.isFinite(filmId) ? filmId : 'unknown';
    console.info(`[filmYoutubeQueue] Job completed for film ${safeFilmId}.`);
  });

  worker.on('failed', (job, error) => {
    const filmId = Number(job?.data?.filmId);
    const safeFilmId = Number.isFinite(filmId) ? filmId : 'unknown';
    console.error(
      `[filmYoutubeQueue] Job failed for film ${safeFilmId}:`,
      error?.message || error
    );
  });

  worker.on('error', (error) => {
    console.error('[filmYoutubeQueue] Worker error:', error?.message || error);
  });

  workerInstance = worker;
  return workerInstance;
};

export const stopFilmYoutubeUploadWorker = async () => {
  if (!workerInstance) return;
  await workerInstance.close();
  workerInstance = null;
};
