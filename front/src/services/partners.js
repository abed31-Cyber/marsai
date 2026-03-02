const BASE = '/api/partners';

const handleResponse = async (res) => {
  if (!res.ok) {
    const text = await res.text();
    let msg;
    try { msg = JSON.parse(text)?.error || text; } catch { msg = text; }
    throw new Error(msg || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
};

export const getAllPartners = async () => {
  const res = await fetch(BASE);
  return handleResponse(res);
};

export const getPartnerById = async (id) => {
  const res = await fetch(`${BASE}/${id}`);
  return handleResponse(res);
};

export const createPartner = async (data) => {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

export const updatePartner = async (id, data) => {
  const res = await fetch(`${BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handleResponse(res);
};

export const deletePartner = async (id) => {
  const res = await fetch(`${BASE}/${id}`, { method: 'DELETE' });
  return handleResponse(res);
};
