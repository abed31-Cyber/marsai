export const COMITE_FILM_REQUEST_TYPE = 'COMITE_FILM_REQUEST';

const DEFAULT_REQUESTED_COUNT = 10;
const MAX_REQUESTED_COUNT = 30;
const COMITE_ALLOWED_ROLES = new Set(['comite', 'jury']);

/**
 * Domain error used to map service failures to HTTP responses in controllers.
 * @params {number} status - HTTP status code to return.
 * @params {string} code - Stable machine-readable error code.
 * @params {string} message - Human-readable error message.
 * @return {ComiteRequestError} Instantiated service error.
 */
export class ComiteRequestError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ComiteRequestError';
    this.status = status;
    this.code = code;
  }
}

/**
 * Safely parses the JSON payload stored in modification requests.
 * @params {unknown} value - Raw JSON string value from database.
 * @return {Record<string, unknown>} Parsed object or empty object on parse error.
 */
export const parsePayload = (value) => {
  try {
    return JSON.parse(String(value || '{}'));
  } catch {
    return {};
  }
};

/**
 * Resolves user id from authenticated context or fallback headers/query/body.
 * @params {import('express').Request} req - Incoming HTTP request.
 * @return {number|null} Parsed numeric user id or null when unavailable.
 */
export const parseUserIdFromRequest = (req) => {
  const raw =
    req?.user?.id ??
    req?.headers?.['x-user-id'] ??
    req?.query?.user_id ??
    req?.body?.user_id;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

/**
 * Checks whether a modification payload is a committee film assignment request.
 * @params {Record<string, unknown>} payload - Parsed request payload.
 * @return {boolean} True when payload matches committee request type.
 */
export const isComiteRequestPayload = (payload) =>
  String(payload?.request_type || '')
    .trim()
    .toUpperCase() === COMITE_FILM_REQUEST_TYPE;

/**
 * Normalizes request count from DTO values to the allowed service bounds.
 * @params {unknown} value - DTO field value.
 * @return {number} Safe count value used by assignment workflow.
 */
export const normalizeRequestedCount = (value) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_REQUESTED_COUNT;
  }
  return Math.min(Math.trunc(parsed), MAX_REQUESTED_COUNT);
};

/**
 * Returns a trimmed note string or null when no note is provided.
 * @params {unknown} value - DTO field value.
 * @return {string|null} Clean note used in stored payload.
 */
export const normalizeNote = (value) => {
  const trimmed = String(value || '').trim();
  return trimmed || null;
};

/**
 * Resolves and validates the connected committee member from request context.
 * @params {import('express').Request} req - Incoming request.
 * @params {{ findByPk: Function }} User - Sequelize User model.
 * @return {Promise<{id:number,email:string,role:string}>} Authorized user instance.
 */
export const ensureComiteMember = async (req, User) => {
  const userId = parseUserIdFromRequest(req);
  if (!userId) {
    throw new ComiteRequestError(401, 'UNAUTHORIZED', 'user_id required');
  }

  const user = await User.findByPk(userId);
  if (!user || !COMITE_ALLOWED_ROLES.has(String(user.role || '').toLowerCase())) {
    throw new ComiteRequestError(403, 'FORBIDDEN', 'comite or jury role required');
  }

  return user;
};

/**
 * Creates or updates the pending committee request row for a member.
 * @params {{
 *   user: { id:number, email:string },
 *   body: Record<string, unknown>,
 *   ModificationRequest: { findAll: Function, create: Function }
 * }} input - Service input and model dependencies.
 * @return {Promise<{ pendingRequest: any, requestedCount: number, note: string|null }>} Persisted request summary.
 */
export const upsertPendingComiteRequest = async ({ user, body, ModificationRequest }) => {
  const requestedCount = normalizeRequestedCount(body?.requested_count);
  const note = normalizeNote(body?.note);

  const payload = {
    request_type: COMITE_FILM_REQUEST_TYPE,
    requested_count: requestedCount,
    note,
    requested_at: new Date().toISOString(),
  };

  const existingPending = await ModificationRequest.findAll({
    where: {
      entity_type: 'FILM',
      requester_user_id: user.id,
      status: 'PENDING',
    },
    order: [['created_at', 'DESC']],
  });

  let pendingRequest = existingPending.find((item) =>
    isComiteRequestPayload(parsePayload(item.requested_payload))
  );

  if (pendingRequest) {
    await pendingRequest.update({
      requested_payload: JSON.stringify(payload),
    });
  } else {
    pendingRequest = await ModificationRequest.create({
      entity_type: 'FILM',
      entity_id: 0,
      requester_user_id: user.id,
      status: 'PENDING',
      requested_payload: JSON.stringify(payload),
    });
  }

  return { pendingRequest, requestedCount, note };
};

/**
 * Sends admin notifications after a committee member opens/updates a request.
 * @params {{
 *   User: { findAll: Function },
 *   Notification: { bulkCreate: Function },
 *   requester: { email: string },
 *   requestedCount: number
 * }} input - Models and message data.
 * @return {Promise<void>} Resolves when notifications are persisted.
 */
export const notifyAdminsForComiteRequest = async ({
  User,
  Notification,
  requester,
  requestedCount,
}) => {
  const admins = await User.findAll({
    where: { role: 'admin' },
    attributes: ['id'],
  });

  if (!admins.length) {
    return;
  }

  await Notification.bulkCreate(
    admins.map((admin) => ({
      user_id: admin.id,
      type: 'WARNING',
      title: 'Nouvelle demande de films comite',
      content: `Le membre ${requester.email} demande ${requestedCount} film(s) supplementaire(s) a evaluer.`,
      read_at: null,
    }))
  );
};

/**
 * Orchestrates creation/update workflow of committee requests.
 * @params {{
 *   req: import('express').Request,
 *   models: {
 *     User: { findByPk: Function, findAll: Function },
 *     ModificationRequest: { findAll: Function, create: Function },
 *     Notification: { bulkCreate: Function }
 *   }
 * }} input - Request and persistence dependencies.
 * @return {Promise<Record<string, unknown>>} API response payload.
 */
export const createComiteFilmRequest = async ({ req, models }) => {
  const { User, ModificationRequest, Notification } = models;
  const user = await ensureComiteMember(req, User);

  const { pendingRequest, requestedCount } = await upsertPendingComiteRequest({
    user,
    body: req.body || {},
    ModificationRequest,
  });

  await notifyAdminsForComiteRequest({
    User,
    Notification,
    requester: user,
    requestedCount,
  });

  return {
    pending: true,
    status: 'PENDING',
    request_id: pendingRequest.id,
    message: 'Votre demande a ete envoyee a l administrateur.',
  };
};

/**
 * Returns the latest committee film request for the connected member.
 * @params {{
 *   req: import('express').Request,
 *   models: {
 *     User: { findByPk: Function },
 *     ModificationRequest: { findAll: Function }
 *   }
 * }} input - Request and persistence dependencies.
 * @return {Promise<Record<string, unknown>>} Latest request payload enriched with parsed JSON.
 */
export const getLatestComiteFilmRequest = async ({ req, models }) => {
  const { User, ModificationRequest } = models;
  const user = await ensureComiteMember(req, User);

  const requests = await ModificationRequest.findAll({
    where: {
      entity_type: 'FILM',
      requester_user_id: user.id,
    },
    order: [['created_at', 'DESC'], ['id', 'DESC']],
    limit: 30,
    raw: true,
  });

  const latest = requests
    .map((item) => ({
      ...item,
      requested_payload: parsePayload(item.requested_payload),
    }))
    .find((item) => isComiteRequestPayload(item.requested_payload));

  if (!latest) {
    throw new ComiteRequestError(404, 'NOT_FOUND', 'No comite request found');
  }

  return latest;
};

