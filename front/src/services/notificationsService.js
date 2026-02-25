/**
 * Converts input value to a valid Date or null.
 * @params {unknown} value - Raw date value.
 * @return {Date|null} Parsed date object.
 */
export const safeDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * Sorts notifications by created_at descending.
 * @params {Array<Record<string, unknown>>} items - Notification array.
 * @return {Array<Record<string, unknown>>} Sorted copy.
 */
export const sortByDateDesc = (items) =>
  [...items].sort((a, b) => {
    const aDate = safeDate(a?.created_at)?.getTime() ?? 0;
    const bDate = safeDate(b?.created_at)?.getTime() ?? 0;
    return bDate - aDate;
  });

