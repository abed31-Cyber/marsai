const parseErrorMessage = async (response) => {
  let message = `HTTP ${response.status}`;

  try {
    const errorPayload = await response.json();
    message = errorPayload?.message || errorPayload?.error || message;
  } catch {
    // no-op
  }

  return message;
};

const fetchJson = async (url, { authHeaders = {}, headers = {}, ...options } = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...authHeaders,
      ...headers,
    },
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  if (response.status === 204) return null;
  return response.json();
};

export const fetchAdminStats = (authHeaders) =>
  fetchJson("/api/admin/stats", { authHeaders });

export const fetchAdminModerationCollection = (authHeaders, entity, { includeDeleted, limit }) =>
  fetchJson(
    `/api/admin/moderation/${entity}?include_deleted=${includeDeleted ? "true" : "false"}&limit=${
      Number(limit) || 100
    }`,
    { authHeaders }
  );

export const deleteModerationItem = (authHeaders, entity, id) =>
  fetchJson(`/api/admin/moderation/${entity}/${id}`, {
    authHeaders,
    method: "DELETE",
  });

export const restoreModerationItem = (authHeaders, entity, id) =>
  fetchJson(`/api/admin/moderation/${entity}/${id}/restore`, {
    authHeaders,
    method: "POST",
  });

export const fetchPendingModificationRequests = (authHeaders, { status = "PENDING", limit = 100 } = {}) =>
  fetchJson(`/api/admin/modification-requests?status=${encodeURIComponent(status)}&limit=${Number(limit) || 100}`, {
    authHeaders,
  });

export const reviewModificationRequest = (authHeaders, requestId, payload) =>
  fetchJson(`/api/admin/modification-requests/${requestId}/review`, {
    authHeaders,
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload || {}),
  });
