import { describe, expect, it, vi } from 'vitest';
import { buildComiteRequestsController } from './comiteRequestsController.js';

const buildRes = () => {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockImplementation(() => res);
  res.json.mockImplementation(() => res);
  return res;
};

describe('comiteRequestsController', () => {
  it('returns 403 when user is not committee member', async () => {
    const controller = buildComiteRequestsController({
      models: {
        User: { findByPk: vi.fn().mockResolvedValue({ id: 4, role: 'director' }) },
        ModificationRequest: { findAll: vi.fn(), create: vi.fn() },
        Notification: { bulkCreate: vi.fn() },
      },
    });

    const req = { user: { id: 4 }, body: {} };
    const res = buildRes();
    await controller.create(req, res);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      error: 'FORBIDDEN',
      message: 'comite or jury role required',
    });
  });

  it('returns 404 when no request exists on latest endpoint', async () => {
    const controller = buildComiteRequestsController({
      models: {
        User: { findByPk: vi.fn().mockResolvedValue({ id: 6, role: 'jury' }) },
        ModificationRequest: { findAll: vi.fn().mockResolvedValue([]), create: vi.fn() },
        Notification: { bulkCreate: vi.fn() },
      },
    });

    const req = { user: { id: 6 } };
    const res = buildRes();
    await controller.latest(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      error: 'NOT_FOUND',
      message: 'No comite request found',
    });
  });
});

