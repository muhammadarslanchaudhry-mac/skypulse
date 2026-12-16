import axios from 'axios';
import { handleFallbackRequest } from './mockFallback';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const isStaticVercelWithoutBackend = () =>
  typeof window !== 'undefined' &&
  window.location.hostname.endsWith('vercel.app') &&
  !import.meta.env.VITE_API_URL;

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
  if (isStaticVercelWithoutBackend()) {
    config.adapter = async (cfg) => {
      const res = await handleFallbackRequest(cfg);
      return {
        data: res.data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: cfg,
      };
    };
  }
  return config;
});

api.interceptors.response.use(
  async (response) => {
    if (
      typeof response.data === 'string' &&
      response.data.toLowerCase().includes('<html')
    ) {
      return handleFallbackRequest(response.config);
    }
    return response;
  },
  async (error) => {
    const status = error.response?.status;
    if (!error.response || status === 404 || status === 405 || status >= 502) {
      const contentType = error.response?.headers?.['content-type'] || '';
      const isHtml =
        typeof error.response?.data === 'string' &&
        contentType.toLowerCase().includes('text/html');
      if (!error.response || status === 405 || isHtml || status >= 502) {
        return handleFallbackRequest(error.config);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
