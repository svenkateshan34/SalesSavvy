import axios from 'axios';
import { createPagesDemoAdapter } from './pagesDemoAdapter';

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
export const isPagesDemoMode =
  import.meta.env.VITE_PAGES_DEMO === 'true' && !rawApiBase;

const api = axios.create({
  baseURL: rawApiBase ? `${rawApiBase}/api` : '/api',
  headers: {
    'Content-Type': 'application/json'
  },
  ...(isPagesDemoMode ? { adapter: createPagesDemoAdapter() } : {})
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ss_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const path = window.location.pathname;
      if (!path.includes('/login') && !path.includes('/register')) {
        localStorage.removeItem('ss_token');
        localStorage.removeItem('ss_user');
      }
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data?.fieldErrors) {
    const details = Object.entries(data.fieldErrors)
      .map(([field, msg]) => `${field}: ${msg}`)
      .join(', ');
    if (details) return details;
  }
  return data?.message || err?.message || fallback;
}

export default api;
