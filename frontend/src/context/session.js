import { createContext, useContext } from 'react';
import axios from 'axios';

// Create API Client with auto base URL
export const api = axios.create({
  timeout: 20000,
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? 'https://social-post-app-938t.onrender.com/api' : 'http://localhost:5002/api'),
});

// Axios Request Interceptor to inject JWT
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Network outages should not look like invalid credentials.
api.interceptors.response.use(undefined, error => {
  if (!error.response && !axios.isCancel(error)) {
    error.message = 'Couldn’t reach the server. Please try again in a moment.';
  }
  return Promise.reject(error);
});

export const AuthContext = createContext(null);

// Hook for using authentication context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
