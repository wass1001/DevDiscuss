import axios from 'axios';

// Base Axios instance — all API calls go through here
const api = axios.create({
  baseURL: '/api',   // Vite proxy forwards this to http://localhost:8000/api
  headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
});

// Automatically attach token from localStorage to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('dd_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Redirect to login on 401 (token expired)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('dd_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
