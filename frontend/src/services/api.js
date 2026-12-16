import axios from 'axios';
import { handleFallbackRequest } from './mockFallback';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('skypulse_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  async (response) => {
    // If hosted as static frontend (e.g. Vercel without backend), /api returns index.html
    if (typeof response.data === 'string' && response.data.includes('<!doctype html>')) {
      return handleFallbackRequest(response.config);
    }
    return response;
  },
  async (error) => {
    // Fallback when no backend server is reachable
    if (!error.response || error.response.status === 404 || error.response.status >= 502) {
      const contentType = error.response?.headers?.['content-type'] || '';
      const isHtml =
        typeof error.response?.data === 'string' &&
        (contentType.includes('text/html') || error.response.data.includes('<html'));
      if (!error.response || isHtml || error.response.status >= 502) {
        return handleFallbackRequest(error.config);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
