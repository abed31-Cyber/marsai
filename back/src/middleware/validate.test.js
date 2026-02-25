import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import validateRequest from './validate.js';

const buildRes = () => {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockImplementation(() => res);
  res.json.mockImplementation(() => res);
  return res;
};

describe('validateRequest middleware', () => {
  it('passes with parsed body and params', () => {
    const middleware = validateRequest({
      params: z.object({ id: z.coerce.number().int().positive() }).strict(),
      body: z.object({ title: z.string().min(1) }).strict(),
    });

    const req = { params: { id: '7' }, body: { title: 'Film' }, query: {} };
    const res = buildRes();
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(req.params.id).toBe(7);
    expect(req.body.title).toBe('Film');
  });

  it('returns 400 on invalid body', () => {
    const middleware = validateRequest({
      body: z.object({ title: z.string().min(3) }).strict(),
    });

    const req = { params: {}, body: { title: 'ab' }, query: {} };
    const res = buildRes();
    const next = vi.fn();

    middleware(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: 'VALIDATION_ERROR',
        target: 'body',
      })
    );
  });
});

