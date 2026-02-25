import { Op } from 'sequelize';
import { z, idParam, safeLongTextOptional } from '../../validation/common.js';
import db from '../../models/index.js';

const { User } = db;

export const idParams = z.object({ id: idParam }).strict();

export const reviewBodySchema = z
  .object({
    decision: z.preprocess(
      (value) => (typeof value === 'string' ? value.trim().toUpperCase() : value),
      z.enum(['APPROVE', 'REJECT'])
    ),
    reason: safeLongTextOptional(1500),
  })
  .strict();

/**
 * Normalizes "boolean-like" values from query/body into strict booleans.
 * @params {unknown} value - Input value from HTTP layer.
 * @return {boolean} Parsed boolean.
 */
export const toBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value === 1;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    return ['true', '1', 'yes', 'on'].includes(normalized);
  }
  return false;
};

/**
 * Parses and caps limit query values used for admin listing endpoints.
 * @params {unknown} value - Raw query value.
 * @params {number} fallback - Default fallback limit.
 * @return {number} Capped positive integer.
 */
export const toLimit = (value, fallback = 100) => {
  const parsed = Number.parseInt(String(value ?? '').trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(parsed, 500);
};

/**
 * Extracts current user id from auth object or fallback HTTP metadata.
 * @params {import('express').Request} req - Incoming request.
 * @return {number|null} Parsed user id.
 */
export const parseUserId = (req) => {
  const raw =
    req?.user?.id ??
    req?.headers?.['x-user-id'] ??
    req?.query?.user_id ??
    req?.body?.user_id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

/**
 * Express middleware that enforces admin role.
 * @params {import('express').Request} req - Incoming request.
 * @params {import('express').Response} res - Express response.
 * @params {import('express').NextFunction} next - Express next callback.
 * @return {Promise<import('express').Response|void>} Response or next.
 */
export const requireAdmin = async (req, res, next) => {
  try {
    const userId = parseUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'user_id required' });
    }

    const user = await User.findByPk(userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ error: 'FORBIDDEN', message: 'admin role required' });
    }

    req.adminUser = user;
    return next();
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

/**
 * Safely parses JSON payload persisted in modification requests.
 * @params {unknown} value - Raw JSON string.
 * @return {Record<string, unknown>} Parsed payload or empty object.
 */
export const parsePayload = (value) => {
  try {
    return JSON.parse(String(value || '{}'));
  } catch {
    return {};
  }
};

/**
 * Splits a free-text field into normalized tokens.
 * @params {unknown} value - Raw token list string.
 * @return {string[]} Normalized token array.
 */
export const splitTokens = (value) =>
  String(value || '')
    .split(/[,\n;|/]+/)
    .map((item) => item.trim())
    .filter(Boolean);

/**
 * Increments aggregated counters in a map.
 * @params {Map<string, number>} map - Target map.
 * @params {string} key - Key to increment.
 * @params {number} amount - Increment value.
 * @return {void} No return value.
 */
export const incrementMap = (map, key, amount = 1) => {
  const normalized = String(key || '').trim();
  if (!normalized) return;
  map.set(normalized, (map.get(normalized) || 0) + amount);
};

/**
 * Converts a map of counters into sorted top-N array.
 * @params {Map<string, number>} map - Input aggregate map.
 * @params {number} limit - Maximum items to return.
 * @return {Array<{label:string,count:number}>} Sorted array for API output.
 */
export const mapToTopArray = (map, limit = 10) =>
  [...map.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit);

/**
 * Normalizes status/civility tokens to lowercase accent-free form.
 * @params {unknown} value - Raw token value.
 * @return {string} Normalized token.
 */
export const normalizeToken = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

export const DECISION_STATUSES = new Set([
  'selected',
  'selectionne',
  'selectionnee',
  'refused',
  'refuse',
  'refusee',
  'rejected',
]);

export const MALE_CIVILITIES = new Set(['m', 'mr', 'monsieur', 'homme', 'male', 'man', 'masculin']);

export const FEMALE_CIVILITIES = new Set([
  'mme',
  'madame',
  'mlle',
  'mademoiselle',
  'femme',
  'female',
  'woman',
  'feminin',
]);

export const COMITE_FILM_REQUEST_TYPE = 'COMITE_FILM_REQUEST';

export { Op, db };
