import axios from 'axios';
import { API_ORIGIN } from "../utils";

const api = axios.create({ baseURL: `${API_ORIGIN}/api` });

// Send the login token with every request
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the token has expired, end the session and go to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.includes('/auth/');
    if (error.response?.status === 401 && !isAuthCall) {
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      window.location.assign('/login');
    }
    return Promise.reject(error);
  }
);

export default api;