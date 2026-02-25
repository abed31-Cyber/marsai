import {
  ComiteRequestError,
  createComiteFilmRequest,
  getLatestComiteFilmRequest,
} from '../services/comiteRequestsService.js';

/**
 * Maps service errors to a normalized JSON HTTP response.
 * @params {import('express').Response} res - Express response object.
 * @params {unknown} error - Caught exception from controller/service layer.
 * @return {import('express').Response} JSON response.
 */
const sendControllerError = (res, error) => {
  if (error instanceof ComiteRequestError) {
    return res.status(error.status).json({
      error: error.code,
      message: error.message,
    });
  }

  return res.status(500).json({
    error: 'INTERNAL_SERVER_ERROR',
    message: error?.message || 'Unexpected server error.',
  });
};

/**
 * Builds request handlers with explicit dependency injection for tests.
 * @params {{
 *   models?: {
 *     User: { findByPk: Function, findAll: Function },
 *     ModificationRequest: { findAll: Function, create: Function },
 *     Notification: { bulkCreate: Function }
 *   }
 * }} options - Optional injected dependencies.
 * @return {{ create: Function, latest: Function }} Controller handlers.
 */
export const buildComiteRequestsController = (options = {}) => {
  const models = options.models;
  if (!models?.User || !models?.ModificationRequest || !models?.Notification) {
    throw new Error('Missing models dependencies for comite requests controller');
  }

  return {
    /**
     * Creates or updates a pending committee request.
     * @params {import('express').Request} req - Incoming request.
     * @params {import('express').Response} res - Express response object.
     * @return {Promise<import('express').Response>} JSON response payload.
     */
    async create(req, res) {
      try {
        const payload = await createComiteFilmRequest({ req, models });
        return res.status(202).json(payload);
      } catch (error) {
        return sendControllerError(res, error);
      }
    },

    /**
     * Returns latest committee request for current user.
     * @params {import('express').Request} req - Incoming request.
     * @params {import('express').Response} res - Express response object.
     * @return {Promise<import('express').Response>} JSON response payload.
     */
    async latest(req, res) {
      try {
        const payload = await getLatestComiteFilmRequest({ req, models });
        return res.status(200).json(payload);
      } catch (error) {
        return sendControllerError(res, error);
      }
    },
  };
};
