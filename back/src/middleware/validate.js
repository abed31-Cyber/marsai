import { ZodError } from "zod";

/**
 * Converts Zod issues into a compact HTTP-friendly payload.
 * @params {ZodError} error - Validation error thrown by Zod parser.
 * @return {Array<{path:string,message:string}>} Formatted issue list.
 */
const formatIssues = (error) =>
  error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));

/**
 * Applies a Zod schema against a value and returns a normalized result object.
 * @params {import('zod').ZodTypeAny} schema - Zod schema to apply.
 * @params {unknown} value - Request fragment to validate.
 * @return {{ ok: true, data: any } | { ok: false, error: ZodError }} Parse result.
 */
const applySchema = (schema, value) => {
  const result = schema.safeParse(value);
  if (!result.success) {
    return { ok: false, error: result.error };
  }
  return { ok: true, data: result.data };
};

/**
 * Builds an Express middleware that validates body/query/params with Zod DTOs.
 * @params {{
 *   body?: import('zod').ZodTypeAny,
 *   params?: import('zod').ZodTypeAny,
 *   query?: import('zod').ZodTypeAny
 * }} schemas - Validation schemas by request target.
 * @return {import('express').RequestHandler} Express middleware.
 */
export default function validateRequest({ body, params, query } = {}) {
  return (req, res, next) => {
    if (params) {
      const parsed = applySchema(params, req.params);
      if (!parsed.ok) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          target: "params",
          details: formatIssues(parsed.error),
        });
      }
      req.params = parsed.data;
    }

    if (query) {
      const parsed = applySchema(query, req.query);
      if (!parsed.ok) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          target: "query",
          details: formatIssues(parsed.error),
        });
      }
      req.query = parsed.data;
    }

    if (body) {
      const parsed = applySchema(body, req.body);
      if (!parsed.ok) {
        return res.status(400).json({
          error: "VALIDATION_ERROR",
          target: "body",
          details: formatIssues(parsed.error),
        });
      }
      req.body = parsed.data;
    }

    return next();
  };
}
