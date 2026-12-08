const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const buildHeaders = (token) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

const requestJson = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  let data = null;

  try {
    data = await response.json();
  } catch {
    data = { success: false, message: 'Invalid response from server.' };
  }

  return {
    ok: response.ok,
    status: response.status,
    cacheHeader: response.headers.get('X-Cache'),
    data,
  };
};

export const loginUser = (credentials) =>
  requestJson('/api/v1/auth/login', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(credentials),
  });

export const registerUser = (payload) =>
  requestJson('/api/v1/auth/register', {
    method: 'POST',
    headers: buildHeaders(),
    body: JSON.stringify(payload),
  });

export const fetchHubs = () =>
  requestJson('/api/v1/hubs', {
    method: 'GET',
    headers: buildHeaders(),
  });

export const toggleHubStatus = (hubId, token) =>
  requestJson(`/api/v1/hubs/${hubId}`, {
    method: 'PATCH',
    headers: buildHeaders(token),
  });

export const bookParcel = (payload, token) =>
  requestJson('/api/v1/parcels', {
    method: 'POST',
    headers: buildHeaders(token),
    body: JSON.stringify(payload),
  });

export const fetchMyParcels = (token) =>
  requestJson('/api/v1/parcels/my', {
    method: 'GET',
    headers: buildHeaders(token),
  });

export const fetchAllParcels = (token) =>
  requestJson('/api/v1/parcels', {
    method: 'GET',
    headers: buildHeaders(token),
  });

export const cancelParcel = (parcelId, token) =>
  requestJson(`/api/v1/parcels/${parcelId}/cancel`, {
    method: 'PATCH',
    headers: buildHeaders(token),
  });

export const updateParcelStatus = (parcelId, status, token) =>
  requestJson(`/api/v1/parcels/${parcelId}/status`, {
    method: 'PATCH',
    headers: buildHeaders(token),
    body: JSON.stringify({ status }),
  });
