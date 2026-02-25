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
} from '../validation/common.js';

const collaboratorSchema = z
  .object({
    civility: safeTextOptional(20),
    fullname: safeText(120),
    profession: safeTextOptional(120),
    email: safeEmail,
    mobilephone: safePhoneOptional,
  })
  .strict();

/**
 * DTO for film submission multipart payload.
 * @params {unknown} body - Incoming HTTP body parsed by Express/multer.
 * @return {import('zod').ZodObject} Zod schema for controller-safe payload.
 */
export const filmSubmissionBodySchema = z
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
    video_file_url: safeUrlOptional,
    music_credits: safeLongText(2000),
    director_first_name: safeText(80),
    director_last_name: safeText(80),
    director_email: safeEmail,
    director_phone: safePhoneOptional,
    director_social_links: safeLongText(1000),
    ai_classification: safeText(80),
    ai_stack: safeLongText(1500),
    ai_methodology: safeLongText(2000),
    subtitles_source: z.enum(['upload', 'mediawen']).optional(),
    subtitles_mediawen_ref: safeTextOptional(300),
    rights_confirmed: booleanLike,
    promo_consent: booleanLikeOptional,
    rules_acceptation: booleanLike,
    ai_tools: stringArray(safeText(80)).optional(),
    'ai_tools[]': stringArray(safeText(80)).optional(),
    collaborators: jsonArray(collaboratorSchema).optional(),
  })
  .strict();

/**
 * DTO for film submission status endpoint params.
 * @params {unknown} params - Incoming route params.
 * @return {import('zod').ZodObject} Zod schema for status lookup params.
 */
export const filmSubmissionStatusParamsSchema = z
  .object({
    task_id: safeText(120),
  })
  .strict();

