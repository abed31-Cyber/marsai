import { z, safeLongTextOptional } from '../validation/common.js';

/**
 * Validates the payload used by committee members to request more films.
 * @params {unknown} body - HTTP request body received by Express.
 * @return {import('zod').ZodObject} Zod schema consumed by validate middleware.
 */
export const createComiteRequestSchema = z
  .object({
    requested_count: z.coerce.number().int().min(1).max(30).optional(),
    note: safeLongTextOptional(500),
  })
  .strict();

