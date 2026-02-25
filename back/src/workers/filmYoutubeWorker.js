import '../config/loadEnv.js';
import {
  startFilmYoutubeUploadWorker,
  stopFilmYoutubeUploadWorker,
} from '../services/filmYoutubeQueue.js';

const worker = startFilmYoutubeUploadWorker();

console.info('[filmYoutubeWorker] Worker started and listening for YouTube upload jobs.');

const shutdown = async (signal) => {
  console.info(`[filmYoutubeWorker] ${signal} received, shutting down worker...`);
  try {
    await stopFilmYoutubeUploadWorker();
    console.info('[filmYoutubeWorker] Worker stopped cleanly.');
    process.exit(0);
  } catch (error) {
    console.error('[filmYoutubeWorker] Error while stopping worker:', error?.message || error);
    process.exit(1);
  }
};

['SIGINT', 'SIGTERM'].forEach((signal) => {
  process.on(signal, () => {
    void shutdown(signal);
  });
});

worker.on('closed', () => {
  console.info('[filmYoutubeWorker] Worker closed.');
});
