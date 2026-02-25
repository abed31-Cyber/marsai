import { describe, expect, it } from 'vitest';
import { getRequestType, payloadPreview, safeNumber } from './utils.js';

describe('dashboard utils', () => {
  it('safeNumber returns zero for non numeric values', () => {
    expect(safeNumber('12')).toBe(12);
    expect(safeNumber('abc')).toBe(0);
    expect(safeNumber(null)).toBe(0);
  });

  it('getRequestType normalizes source payload', () => {
    expect(getRequestType({ request_type: '  comite_film_request ' })).toBe('COMITE_FILM_REQUEST');
    expect(getRequestType({ requested_payload: { request_type: 'approve' } })).toBe('APPROVE');
    expect(getRequestType({})).toBe('');
  });

  it('payloadPreview ignores collaborators and caps output', () => {
    const preview = payloadPreview({
      title: 'Film',
      year: 2026,
      ai_tools: ['ToolA', 'ToolB'],
      collaborators: [{ fullname: 'X' }],
      country: 'FR',
      language: 'fr',
    });

    expect(preview).toHaveLength(4);
    expect(preview.join(' ')).not.toContain('collaborators');
  });
});

