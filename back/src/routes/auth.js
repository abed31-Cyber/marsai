import express from 'express';
import { randomUUID } from 'crypto';
import jwt from 'jsonwebtoken';
import { User, DirectorProfil, UserYoutubeOAuth, sequelize } from '../models/index.js';
import authMiddleware from '../middleware/auth.js';
import validateRequest from '../middleware/validate.js';
import { encryptYoutubeToken } from '../services/youtubeTokenCipher.js';
import { z, safeEmail, safeText, safeTextOptional } from '../validation/common.js';
// import argon2 from "argon2";

const router = express.Router();

const loginSchema = z
  .object({
    email: safeEmail,
    password: safeText(128),
  })
  .strict();

const googleAuthSchema = z
  .object({
    credential: safeText(4096),
    action: z.enum(['login', 'register']).optional(),
  })
  .strict();

const youtubeConnectQuerySchema = z
  .object({
    return_to: safeTextOptional(300),
  })
  .strict();

const parseAllowedGoogleAudiences = () => {
  const merged = [process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_IDS]
    .filter(Boolean)
    .join(',');

  return merged
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const normalizeNamePart = (value, fallback, max = 80) => {
  const raw = String(value || '').trim();
  if (!raw) return fallback;
  return raw.slice(0, max);
};

const buildDirectorDefaultsFromGoogle = (tokenInfo, email) => {
  const localPart = String(email || 'user').split('@')[0] || 'user';
  const localPartTokens = localPart
    .split(/[._-]+/)
    .map((token) => token.trim())
    .filter(Boolean);
  const nameTokens = String(tokenInfo?.name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const guessedFirstName =
    tokenInfo?.given_name || nameTokens[0] || localPartTokens[0] || localPart;
  const guessedLastName =
    tokenInfo?.family_name || nameTokens.slice(1).join(' ') || localPartTokens.slice(1).join(' ');

  return {
    first_name: normalizeNamePart(guessedFirstName, 'User'),
    last_name: normalizeNamePart(guessedLastName, 'User'),
    country: 'Unknown',
    gender: 'other',
    // Must match DirectorProfil phone validator: /^[0-9+()\\s.-]{6,30}$/.
    phone: '+0000000000',
    school: 'Google',
    social_links: '',
    birth_date: new Date('2000-01-01T00:00:00.000Z'),
    bio: 'Registered with Google Sign-In',
  };
};

const isDatabaseUnavailableError = (error) => {
  const name = String(error?.name || '');
  const message = String(error?.message || '').toLowerCase();
  if (
    [
      'SequelizeConnectionError',
      'SequelizeHostNotFoundError',
      'SequelizeHostNotReachableError',
      'SequelizeConnectionRefusedError',
    ].includes(name)
  ) {
    return true;
  }

  return /connect|econnrefused|enotfound|eperm|can't connect|connection/.test(message);
};

const parseJsonSafe = async (response) => {
  try {
    return await response.json();
  } catch {
    return null;
  }
};

const normalizeReturnPath = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '/director';
  if (!raw.startsWith('/')) return '/director';
  if (raw.startsWith('//')) return '/director';
  return raw.slice(0, 300);
};

const getFrontendBaseUrl = () =>
  String(process.env.FRONTEND_BASE_URL || 'http://localhost:5173').trim() || 'http://localhost:5173';

const normalizeFrontendOrigin = (value) => {
  const raw = String(value || '').trim();
  if (!raw) return '';

  try {
    const parsed = new URL(raw);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return '';
  }
};

const getAllowedFrontendOrigins = () => {
  const rawList = [
    getFrontendBaseUrl(),
    process.env.FRONTEND_ALLOWED_ORIGINS,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]
    .filter(Boolean)
    .join(',');

  return new Set(
    rawList
      .split(',')
      .map((entry) => normalizeFrontendOrigin(entry))
      .filter(Boolean)
  );
};

const getFrontendOriginFromRequest = (req) => {
  const directOrigin = normalizeFrontendOrigin(req?.get('origin'));
  if (directOrigin) return directOrigin;

  try {
    const referer = String(req?.get('referer') || '').trim();
    if (!referer) return '';
    return normalizeFrontendOrigin(new URL(referer).origin);
  } catch {
    return '';
  }
};

const resolveFrontendBaseUrl = (req, preferredOrigin) => {
  const allowedOrigins = getAllowedFrontendOrigins();
  const preferred = normalizeFrontendOrigin(preferredOrigin);
  if (preferred && allowedOrigins.has(preferred)) return preferred;

  const requestOrigin = getFrontendOriginFromRequest(req);
  if (requestOrigin && allowedOrigins.has(requestOrigin)) return requestOrigin;

  const configuredOrigin = normalizeFrontendOrigin(getFrontendBaseUrl());
  if (configuredOrigin) return configuredOrigin;

  return 'http://localhost:5173';
};

const buildFrontendRedirectUrl = ({ returnTo, status, message, frontendBaseUrl }) => {
  const fallbackBase = 'http://localhost:5173';
  const base = normalizeFrontendOrigin(frontendBaseUrl) || normalizeFrontendOrigin(getFrontendBaseUrl()) || fallbackBase;
  const safeReturnTo = normalizeReturnPath(returnTo);
  let redirectUrl = null;
  try {
    redirectUrl = new URL(safeReturnTo, base);
  } catch {
    redirectUrl = new URL('/director', fallbackBase);
  }
  redirectUrl.searchParams.set('youtube_oauth', status);
  if (message) {
    redirectUrl.searchParams.set('youtube_message', String(message).slice(0, 240));
  }
  return redirectUrl.toString();
};

const getOauthStateSecret = () =>
  String(process.env.YOUTUBE_OAUTH_STATE_SECRET || '').trim();

const getRequestOrigin = (req) => {
  if (!req) return '';

  const forwardedProto = String(req.get('x-forwarded-proto') || '')
    .split(',')[0]
    .trim();
  const forwardedHost = String(req.get('x-forwarded-host') || '')
    .split(',')[0]
    .trim();
  const protocol = forwardedProto || req.protocol || 'http';
  const host = forwardedHost || String(req.get('host') || '').trim();
  if (!host) return '';
  return `${protocol}://${host}`;
};

const normalizeOauthRedirectUri = (value, req) => {
  const raw = String(value || '').trim();
  if (!raw) return '';

  const origin = getRequestOrigin(req);
  if (raw.startsWith('/')) {
    return origin ? `${origin}${raw}` : '';
  }

  try {
    const parsed = new URL(raw);
    parsed.hash = '';
    return parsed.toString();
  } catch {
    return '';
  }
};

const inferCallbackPathFromRequest = (req) => {
  const baseUrl = String(req?.baseUrl || '').trim();
  if (baseUrl === '/api/auth' || baseUrl === '/auth') {
    return `${baseUrl}/youtube/callback`;
  }
  return '/auth/youtube/callback';
};

const getYoutubeOauthConfig = (req) => {
  const clientId = String(
    process.env.YOUTUBE_OAUTH_CLIENT_ID ||
      process.env.YOUTUBE_CLIENT_ID ||
      process.env.GOOGLE_CLIENT_ID ||
      ''
  ).trim();
  const clientSecret = String(
    process.env.YOUTUBE_OAUTH_CLIENT_SECRET || process.env.YOUTUBE_CLIENT_SECRET || ''
  ).trim();
  const envRedirectUri = normalizeOauthRedirectUri(process.env.YOUTUBE_OAUTH_REDIRECT_URI, req);
  const fallbackRedirectUri = normalizeOauthRedirectUri(inferCallbackPathFromRequest(req), req);
  const redirectUri = envRedirectUri || fallbackRedirectUri;
  const scope = String(
    process.env.YOUTUBE_OAUTH_SCOPE ||
      'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly'
  ).trim();

  return {
    clientId,
    clientSecret,
    redirectUri,
    scope,
  };
};

const buildYouTubeOauthUrl = ({ clientId, redirectUri, scope, stateToken, loginHint }) => {
  const endpoint = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  endpoint.searchParams.set('client_id', clientId);
  endpoint.searchParams.set('redirect_uri', redirectUri);
  endpoint.searchParams.set('response_type', 'code');
  endpoint.searchParams.set('access_type', 'offline');
  endpoint.searchParams.set('include_granted_scopes', 'true');
  endpoint.searchParams.set('prompt', 'consent select_account');
  endpoint.searchParams.set('scope', scope);
  endpoint.searchParams.set('state', stateToken);
  if (loginHint) {
    endpoint.searchParams.set('login_hint', String(loginHint).trim().toLowerCase());
  }
  return endpoint.toString();
};

const buildStateToken = ({ userId, returnTo, frontendOrigin, redirectUri }) => {
  const secret = getOauthStateSecret();
  if (!secret) {
    throw new Error('YOUTUBE_OAUTH_STATE_SECRET is missing on server.');
  }
  return jwt.sign(
    {
      uid: Number(userId),
      rt: normalizeReturnPath(returnTo),
      fo: normalizeFrontendOrigin(frontendOrigin) || undefined,
      ru: normalizeOauthRedirectUri(redirectUri) || undefined,
      nonce: randomUUID(),
    },
    secret,
    {
      expiresIn: '10m',
      issuer: 'marsai-api',
      audience: 'youtube-oauth-state',
    }
  );
};

const verifyStateToken = (token) => {
  const secret = getOauthStateSecret();
  if (!secret) {
    throw new Error('YOUTUBE_OAUTH_STATE_SECRET is missing on server.');
  }
  return jwt.verify(token, secret, {
    issuer: 'marsai-api',
    audience: 'youtube-oauth-state',
  });
};

const exchangeGoogleCodeForYoutubeTokens = async ({
  code,
  clientId,
  clientSecret,
  redirectUri,
}) => {
  const payload = new URLSearchParams({
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  });

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: payload.toString(),
  });

  const json = await parseJsonSafe(response);
  if (!response.ok || !json) {
    const message =
      json?.error_description || json?.error || `OAuth token exchange failed (HTTP ${response.status})`;
    throw new Error(message);
  }

  return json;
};

const fetchYoutubeChannelIdentity = async (accessToken) => {
  const endpoint = new URL('https://www.googleapis.com/youtube/v3/channels');
  endpoint.searchParams.set('part', 'id,snippet');
  endpoint.searchParams.set('mine', 'true');

  const response = await fetch(endpoint.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });
  const json = await parseJsonSafe(response);
  if (!response.ok) {
    return null;
  }

  const item = Array.isArray(json?.items) ? json.items[0] : null;
  if (!item) return null;
  return {
    id: String(item.id || '').trim() || null,
    title: String(item?.snippet?.title || '').trim() || null,
  };
};

const toYoutubeOauthErrorMessage = (error) => {
  const raw = String(error?.message || '').trim();
  const normalized = raw.toLowerCase();

  if (normalized.includes('redirect_uri_mismatch')) {
    return "URI de redirection OAuth invalide. Vérifiez l'URI autorisée dans Google Cloud Console.";
  }

  if (normalized.includes('invalid_grant')) {
    return "Code OAuth expiré ou invalide. Relancez la connexion YouTube depuis l'espace réalisateur.";
  }

  if (normalized.includes('access blocked') || normalized.includes('app blocked')) {
    return 'Accès bloqué par Google. Vérifiez le consent screen OAuth et les comptes de test autorisés.';
  }

  return raw || 'Erreur OAuth YouTube.';
};

router.post('/login', validateRequest({ body: loginSchema }), async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'invalid credentials' });
    }
  if (user.password !== password) {
  return res.status(401).json({ error: "invalid credentials" });
}

    return res.status(200).json({
      id: user.id,
      email: user.email,
      role: user.role,
    });
  } catch (error) {
    if (isDatabaseUnavailableError(error)) {
      return res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Database is unavailable. Verify DB host, credentials, and service status.',
      });
    }
    return res.status(500).json({ error: error.message });
  }
});

router.post('/google', validateRequest({ body: googleAuthSchema }), async (req, res) => {
  try {
    const { credential } = req.body;
    const allowedAudiences = parseAllowedGoogleAudiences();

    if (!allowedAudiences.length) {
      return res.status(503).json({
        error: 'GOOGLE_AUTH_NOT_CONFIGURED',
        message: 'GOOGLE_CLIENT_ID is missing on server.',
      });
    }

    const tokenInfoUrl = new URL('https://oauth2.googleapis.com/tokeninfo');
    tokenInfoUrl.searchParams.set('id_token', credential);
    const googleResponse = await fetch(tokenInfoUrl.toString());
    const tokenInfo = await googleResponse.json().catch(() => null);

    if (!googleResponse.ok || !tokenInfo) {
      return res.status(401).json({
        error: 'GOOGLE_TOKEN_INVALID',
        message: tokenInfo?.error_description || tokenInfo?.error || 'Invalid Google token.',
      });
    }

    const audience = String(tokenInfo.aud || '').trim();
    if (!allowedAudiences.includes(audience)) {
      return res.status(401).json({
        error: 'GOOGLE_AUDIENCE_MISMATCH',
        message: 'Google token audience mismatch.',
      });
    }

    if (String(tokenInfo.email_verified) !== 'true') {
      return res.status(401).json({
        error: 'GOOGLE_EMAIL_NOT_VERIFIED',
        message: 'Google account email is not verified.',
      });
    }

    const email = String(tokenInfo.email || '').trim().toLowerCase();
    if (!email) {
      return res.status(400).json({
        error: 'GOOGLE_EMAIL_MISSING',
        message: 'Google token does not contain an email.',
      });
    }

    let user = await User.findOne({ where: { email } });
    let created = false;

    if (!user) {
      const profileDefaults = buildDirectorDefaultsFromGoogle(tokenInfo, email);
      const generatedPassword = `google-oauth:${String(tokenInfo.sub || Date.now())}`.slice(0, 120);

      const createdUser = await sequelize.transaction(async (transaction) => {
        const nextUser = await User.create(
          {
            email,
            password: generatedPassword,
            role: 'director',
          },
          { transaction }
        );

        await DirectorProfil.create(
          {
            user_id: nextUser.id,
            ...profileDefaults,
          },
          { transaction }
        );

        return nextUser;
      });

      user = createdUser;
      created = true;
    } else if (user.role === 'director' || user.role === 'realisateur') {
      const profile = await DirectorProfil.findByPk(user.id);
      if (!profile) {
        const profileDefaults = buildDirectorDefaultsFromGoogle(tokenInfo, email);
        await DirectorProfil.create({
          user_id: user.id,
          ...profileDefaults,
        });
      }
    }

    return res.status(200).json({
      id: user.id,
      email: user.email,
      role: user.role,
      provider: 'google',
      created,
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

router.get(
  '/youtube/connect',
  authMiddleware,
  validateRequest({ query: youtubeConnectQuerySchema }),
  async (req, res) => {
    try {
      const authUserId = Number(req.user?.id);
      if (!Number.isFinite(authUserId) || authUserId <= 0) {
        return res.status(401).json({
          error: 'UNAUTHORIZED',
          message: 'user_id required',
        });
      }

      const user = await User.findByPk(authUserId);
      if (!user) {
        return res.status(404).json({
          error: 'USER_NOT_FOUND',
          message: 'User not found.',
        });
      }

      if (!['director', 'realisateur', 'admin'].includes(String(user.role || '').toLowerCase())) {
        return res.status(403).json({
          error: 'FORBIDDEN',
          message: 'Only directors can connect YouTube.',
        });
      }

      const returnTo = normalizeReturnPath(req.query.return_to);
      const { clientId, clientSecret, redirectUri, scope } = getYoutubeOauthConfig(req);
      if (!clientId || !clientSecret || !redirectUri) {
        return res.status(503).json({
          error: 'YOUTUBE_OAUTH_NOT_CONFIGURED',
          message: 'YouTube OAuth configuration is incomplete on server.',
        });
      }

      const stateToken = buildStateToken({
        userId: authUserId,
        returnTo,
        frontendOrigin: getFrontendOriginFromRequest(req),
        redirectUri,
      });

      const authUrl = buildYouTubeOauthUrl({
        clientId,
        redirectUri,
        scope,
        stateToken,
        loginHint: user.email,
      });

      return res.status(200).json({
        auth_url: authUrl,
        return_to: returnTo,
        redirect_uri: redirectUri,
      });
    } catch (error) {
      return res.status(500).json({
        error: 'YOUTUBE_OAUTH_CONNECT_ERROR',
        message: error.message,
      });
    }
  }
);

router.get('/youtube/callback', async (req, res) => {
  const stateToken = String(req.query.state || '').trim();

  const parseStateSafely = () => {
    if (!stateToken) return null;
    try {
      return verifyStateToken(stateToken);
    } catch {
      return null;
    }
  };

  const initialState = parseStateSafely();
  const initialReturnTo = normalizeReturnPath(initialState?.rt);
  const initialFrontendBaseUrl = resolveFrontendBaseUrl(req, initialState?.fo);

  const redirectToFrontend = ({ returnTo, status, message, frontendBaseUrl }) =>
    res.redirect(
      buildFrontendRedirectUrl({
        returnTo: returnTo || initialReturnTo,
        status,
        message,
        frontendBaseUrl: frontendBaseUrl || initialFrontendBaseUrl,
      })
    );

  try {
    const oauthError = String(req.query.error || '').trim();
    const oauthErrorDescription = String(req.query.error_description || '').trim();
    if (oauthError) {
      return redirectToFrontend({
        status: 'error',
        message: oauthErrorDescription || oauthError,
      });
    }

    const code = String(req.query.code || '').trim();
    if (!code || !stateToken) {
      return redirectToFrontend({
        status: 'error',
        message: 'Paramètres OAuth YouTube manquants.',
      });
    }

    const parsedState = initialState || verifyStateToken(stateToken);
    const userId = Number(parsedState?.uid);
    const returnTo = normalizeReturnPath(parsedState?.rt);
    const frontendBaseUrl = resolveFrontendBaseUrl(req, parsedState?.fo);
    const stateRedirectUri = normalizeOauthRedirectUri(parsedState?.ru, req);

    const redirectWithState = ({ status, message }) =>
      redirectToFrontend({
        returnTo,
        status,
        message,
        frontendBaseUrl,
      });

    if (!Number.isFinite(userId) || userId <= 0) {
      return redirectWithState({
        status: 'error',
        message: 'Session OAuth invalide.',
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return redirectWithState({
        status: 'error',
        message: 'Utilisateur introuvable.',
      });
    }

    const { clientId, clientSecret, redirectUri: configRedirectUri } = getYoutubeOauthConfig(req);
    const redirectUri = stateRedirectUri || configRedirectUri;
    if (!clientId || !clientSecret || !redirectUri) {
      return redirectWithState({
        status: 'error',
        message: 'Configuration YouTube OAuth incomplète côté serveur.',
      });
    }

    const tokenPayload = await exchangeGoogleCodeForYoutubeTokens({
      code,
      clientId,
      clientSecret,
      redirectUri,
    });

    const accessToken = String(tokenPayload.access_token || '').trim();
    const refreshToken = String(tokenPayload.refresh_token || '').trim();
    const tokenScope = String(tokenPayload.scope || '').trim() || null;

    const existingOauth = await UserYoutubeOAuth.findByPk(userId);
    const encryptedRefreshToken = refreshToken
      ? encryptYoutubeToken(refreshToken)
      : existingOauth?.refresh_token_ciphertext || null;

    if (!encryptedRefreshToken) {
      return redirectWithState({
        status: 'error',
        message:
          "Google n'a pas renvoyé de refresh token YouTube. Réessayez avec un nouveau consentement.",
      });
    }

    const channelIdentity = accessToken ? await fetchYoutubeChannelIdentity(accessToken) : null;

    const row = {
      user_id: userId,
      provider: 'youtube',
      refresh_token_ciphertext: encryptedRefreshToken,
      token_scope: tokenScope || existingOauth?.token_scope || null,
      channel_id: channelIdentity?.id || existingOauth?.channel_id || null,
      channel_title: channelIdentity?.title || existingOauth?.channel_title || null,
      connected_at: new Date(),
      updated_at: new Date(),
    };

    if (existingOauth) {
      await existingOauth.update(row);
    } else {
      await UserYoutubeOAuth.create({
        ...row,
        created_at: new Date(),
      });
    }

    return redirectWithState({
      status: 'success',
      message: 'Chaîne YouTube connectée.',
    });
  } catch (error) {
    return redirectToFrontend({
      status: 'error',
      message: toYoutubeOauthErrorMessage(error),
    });
  }
});

router.get('/youtube/status', authMiddleware, async (req, res) => {
  try {
    const authUserId = Number(req.user?.id);
    if (!Number.isFinite(authUserId) || authUserId <= 0) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'user_id required',
      });
    }

    const oauth = await UserYoutubeOAuth.findByPk(authUserId);
    if (!oauth) {
      return res.status(200).json({
        connected: false,
      });
    }

    return res.status(200).json({
      connected: true,
      provider: oauth.provider,
      channel_id: oauth.channel_id || null,
      channel_title: oauth.channel_title || null,
      token_scope: oauth.token_scope || null,
      connected_at: oauth.connected_at || oauth.updated_at || null,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'YOUTUBE_OAUTH_STATUS_ERROR',
      message: error.message,
    });
  }
});

router.delete('/youtube/disconnect', authMiddleware, async (req, res) => {
  try {
    const authUserId = Number(req.user?.id);
    if (!Number.isFinite(authUserId) || authUserId <= 0) {
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'user_id required',
      });
    }

    await UserYoutubeOAuth.destroy({ where: { user_id: authUserId } });
    return res.status(204).send();
  } catch (error) {
    return res.status(500).json({
      error: 'YOUTUBE_OAUTH_DISCONNECT_ERROR',
      message: error.message,
    });
  }
});

export default router;
