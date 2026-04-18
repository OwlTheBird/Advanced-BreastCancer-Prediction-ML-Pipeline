import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Response interceptor for unified error shape ──
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      error.message = 'Request timed out. Is the backend server running?';
    }
    if (!error.response) {
      error.message = 'Network error — cannot reach the API server.';
    }
    return Promise.reject(error);
  },
);

// ── Endpoints ──
export const healthCheck = () => api.get('/health');
export const predictClassification = (data) => api.post('/predict/classification', data);
export const predictClustering = (data) => api.post('/predict/clustering', data);

export default api;
