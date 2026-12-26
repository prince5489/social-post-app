import { useState } from 'react';
import { api, AuthContext } from './session';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return localStorage.getItem('token') ? JSON.parse(localStorage.getItem('user')) : null;
    } catch {
      return null;
    }
  });

  // Login handler
  const login = async (email, password) => {
    try {
      const response = await api.post(
        '/auth/login',
        { email, password }
      );
      const data = response.data;
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({ id: data._id, username: data.username, email: data.email }));
      setUser({ id: data._id, username: data.username, email: data.email });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check your credentials.',
      };
    }
  };

  // Signup handler
  const signup = async (username, email, password) => {
    try {
      const response = await api.post(
        '/auth/signup',
        { username, email, password }
      );
      const data = response.data;
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify({ id: data._id, username: data.username, email: data.email }));
      setUser({ id: data._id, username: data.username, email: data.email });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Signup failed. Please try again.',
      };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const value = {
    user,
    loading: false,
    login,
    signup,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
