import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_API || 'http://127.0.0.1:5174',
});

api.interceptors.request.use((config) => {
  const t = localStorage.getItem('access_token');
  if (t) {
    config.headers.Authorization = `Bearer ${t}`;
  }
  return config;
});

export default api;

/** Human-readable message from an API failure (Nest validation, HTTP status, or network). */
export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data && typeof data === 'object' && 'message' in data) {
      const msg = (data as { message: unknown }).message;
      if (typeof msg === 'string') return msg;
      if (Array.isArray(msg)) {
        return msg.filter((m): m is string => typeof m === 'string').join(', ');
      }
    }
    const status = error.response?.status;
    if (status === 401) return 'Session expired. Please sign in again.';
    if (status === 403) return 'You do not have permission for this action.';
    if (status === 404) return 'Resource not found.';
    if (status != null && status >= 500) {
      return 'Server error. Please try again later.';
    }
    return error.message || 'Request failed';
  }
  return 'Something went wrong';
}

export function getStoredUser(): {
  id: number;
  username: string;
  fullname: string | null;
  role: 'USER' | 'ADMIN';
} | null {
  try {
    const raw = localStorage.getItem('observer_user');
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setStoredUser(
  user: { id: number; username: string; fullname: string | null; role: string } | null,
) {
  if (!user) {
    localStorage.removeItem('observer_user');
    return;
  }
  localStorage.setItem('observer_user', JSON.stringify(user));
}
