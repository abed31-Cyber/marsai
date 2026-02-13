import { toastZodError } from "./zodToast";

export function validateOrToast(schema, data, options) {
  const result = schema.safeParse(data);
  if (!result.success) {
    toastZodError(result.error, options);
    return { ok: false, data: null };
  }
  return { ok: true, data: result.data };
}
