import { describe, expect, it } from 'vitest';
import { safeDate, sortByDateDesc } from './notificationsService.js';

describe('notificationsService', () => {
  it('safeDate returns null for invalid dates', () => {
    expect(safeDate(null)).toBeNull();
    expect(safeDate('invalid-date')).toBeNull();
  });

  it('safeDate returns Date for valid dates', () => {
    const value = safeDate('2026-02-01T10:00:00.000Z');
    expect(value).toBeInstanceOf(Date);
    expect(value?.toISOString()).toBe('2026-02-01T10:00:00.000Z');
  });

  it('sortByDateDesc sorts newest first and keeps input immutable', () => {
    const source = [
      { id: 1, created_at: '2026-02-01T08:00:00.000Z' },
      { id: 2, created_at: '2026-02-01T10:00:00.000Z' },
      { id: 3, created_at: 'bad-date' },
    ];

    const sorted = sortByDateDesc(source);
    expect(sorted.map((item) => item.id)).toEqual([2, 1, 3]);
    expect(source.map((item) => item.id)).toEqual([1, 2, 3]);
  });
});

