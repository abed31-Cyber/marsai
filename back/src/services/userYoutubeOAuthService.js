import db from '../models/index.js';
import { decryptYoutubeToken } from './youtubeTokenCipher.js';

const { UserYoutubeOAuth } = db;

const toUserId = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;
  return parsed;
};

export const getUserYoutubeOauthRecord = async (userId) => {
  const safeUserId = toUserId(userId);
  if (!safeUserId) return null;
  return UserYoutubeOAuth.findByPk(safeUserId);
};

export const getUserYoutubeRefreshToken = async (userId) => {
  const oauth = await getUserYoutubeOauthRecord(userId);
  if (!oauth) return null;

  const refreshToken = decryptYoutubeToken(oauth.refresh_token_ciphertext);
  if (!refreshToken) return null;

  return {
    userId: Number(oauth.user_id),
    refreshToken,
    channelId: oauth.channel_id || null,
    channelTitle: oauth.channel_title || null,
    connectedAt: oauth.connected_at || oauth.updated_at || null,
  };
};
