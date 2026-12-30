const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

const TOKEN_KEY = 'ecowaste_access_token';
const USER_KEY = 'ecowaste_user';
export const AUTH_CHANGE_EVENT = 'ecowaste-auth-change';

function parseJwtPayload(token) {
  try {
    const [, payload] = token.split('.');
    if (!payload) return null;
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function getToken() {
  const token = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const payload = parseJwtPayload(token);
  if (payload?.exp && payload.exp * 1000 <= Date.now()) {
    clearToken();
    return null;
  }
  return token;
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function getStoredUser() {
  if (!getToken()) return null;
  const raw = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  const payload = parseJwtPayload(getToken());
  return payload ? { email: payload.email, role: payload.role } : null;
}

export function saveToken(token, keepLoggedIn = false, user = null) {
  sessionStorage.setItem(TOKEN_KEY, token);
  if (user) {
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  if (keepLoggedIn) {
    localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearToken() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke backend. Pastikan NestJS berjalan pada port 3001.');
  }
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message;
    throw new Error(message || `Permintaan gagal (${response.status}).`);
  }
  return payload;
}

export const register = (payload) => request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
export const login = (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
export const getProfile = () => request('/auth/profile');
export const getWasteTypes = () => request('/waste-types');
export const getBanks = () => request('/banks');
export const getMyBanks = () => request('/banks/mine');
export const createBank = (payload) => request('/banks', { method: 'POST', body: JSON.stringify(payload) });
export const deleteBank = (id) => request(`/banks/${encodeURIComponent(id)}`, { method: 'DELETE' });
export const getBankById = (id) => request(`/banks/${encodeURIComponent(id)}`);
export const getPickupRequests = () => request('/pickup-requests');
export const getMyPickupRequests = () => request('/pickup-requests/mine');
export const getUserPickupRequests = () => request('/pickup-requests/user');
export const updatePickupStatus = (id, status) =>
  request(`/pickup-requests/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
export const createPickupRequest = (payload) => request('/pickup-requests', { method: 'POST', body: JSON.stringify(payload) });
export const getDeposits = () => request('/deposits?sort=date&order=desc');
export const getMyDeposits = () => request('/deposits/mine');
export const getUserDeposits = () => request('/deposits/user');
export const createDeposit = (payload) => { const { totalValue, ...data } = payload; return request('/deposits', { method: 'POST', body: JSON.stringify(data) }); };
export const parseAiTask = (text) => request('/ai/parse-task', { method: 'POST', body: JSON.stringify({ text }) });
export const chatWithAi = (text) => request('/ai/chat', { method: 'POST', body: JSON.stringify({ text }) });
