import { describe, expect, it, vi } from 'vitest';
import {
  COMITE_FILM_REQUEST_TYPE,
  ComiteRequestError,
  createComiteFilmRequest,
  getLatestComiteFilmRequest,
  normalizeRequestedCount,
  parsePayload,
  parseUserIdFromRequest,
} from './comiteRequestsService.js';

describe('comiteRequestsService helpers', () => {
  it('parses payload safely', () => {
    expect(parsePayload('{"a":1}')).toEqual({ a: 1 });
    expect(parsePayload('not-json')).toEqual({});
  });

  it('extracts user id from request sources', () => {
    expect(parseUserIdFromRequest({ user: { id: 3 } })).toBe(3);
    expect(parseUserIdFromRequest({ headers: { 'x-user-id': '9' } })).toBe(9);
    expect(parseUserIdFromRequest({ query: { user_id: '12' } })).toBe(12);
    expect(parseUserIdFromRequest({ body: { user_id: '17' } })).toBe(17);
    expect(parseUserIdFromRequest({})).toBeNull();
  });

  it('normalizes requested count within bounds', () => {
    expect(normalizeRequestedCount(undefined)).toBe(10);
    expect(normalizeRequestedCount(4)).toBe(4);
    expect(normalizeRequestedCount(99)).toBe(30);
  });
});

describe('createComiteFilmRequest', () => {
  it('throws unauthorized when user id is missing', async () => {
    const models = {
      User: { findByPk: vi.fn() },
      ModificationRequest: { findAll: vi.fn(), create: vi.fn() },
      Notification: { bulkCreate: vi.fn() },
    };

    await expect(createComiteFilmRequest({ req: { body: {} }, models })).rejects.toMatchObject({
      name: 'ComiteRequestError',
      status: 401,
      code: 'UNAUTHORIZED',
    });
  });

  it('creates a pending request and notifies admins', async () => {
    const pendingRequest = { id: 42 };
    const userFindByPk = vi.fn().mockResolvedValue({ id: 7, role: 'comite', email: 'jury@x.io' });
    const requestFindAll = vi.fn().mockResolvedValue([]);
    const requestCreate = vi.fn().mockResolvedValue(pendingRequest);
    const userFindAll = vi.fn().mockResolvedValue([{ id: 1 }, { id: 2 }]);
    const bulkCreate = vi.fn().mockResolvedValue([]);

    const payload = await createComiteFilmRequest({
      req: {
        user: { id: 7 },
        body: { requested_count: 50, note: ' plus de films ' },
      },
      models: {
        User: {
          findByPk: userFindByPk,
          findAll: userFindAll,
        },
        ModificationRequest: {
          findAll: requestFindAll,
          create: requestCreate,
        },
        Notification: {
          bulkCreate,
        },
      },
    });

    expect(userFindByPk).toHaveBeenCalledWith(7);
    expect(requestCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        entity_type: 'FILM',
        requester_user_id: 7,
      })
    );
    expect(bulkCreate).toHaveBeenCalledTimes(1);
    expect(payload).toEqual({
      pending: true,
      status: 'PENDING',
      request_id: 42,
      message: 'Votre demande a ete envoyee a l administrateur.',
    });
  });
});

describe('getLatestComiteFilmRequest', () => {
  it('returns the latest committee request payload', async () => {
    const payload = {
      request_type: COMITE_FILM_REQUEST_TYPE,
      requested_count: 8,
    };
    const result = await getLatestComiteFilmRequest({
      req: { user: { id: 9 } },
      models: {
        User: { findByPk: vi.fn().mockResolvedValue({ id: 9, role: 'jury' }) },
        ModificationRequest: {
          findAll: vi.fn().mockResolvedValue([
            {
              id: 12,
              requested_payload: JSON.stringify(payload),
            },
          ]),
        },
      },
    });

    expect(result).toEqual(
      expect.objectContaining({
        id: 12,
        requested_payload: payload,
      })
    );
  });

  it('throws not found when user has no matching request', async () => {
    await expect(
      getLatestComiteFilmRequest({
        req: { user: { id: 9 } },
        models: {
          User: { findByPk: vi.fn().mockResolvedValue({ id: 9, role: 'jury' }) },
          ModificationRequest: {
            findAll: vi.fn().mockResolvedValue([]),
          },
        },
      })
    ).rejects.toMatchObject({
      name: ComiteRequestError.name,
      status: 404,
      code: 'NOT_FOUND',
    });
  });
});
