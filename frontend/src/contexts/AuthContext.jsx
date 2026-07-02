import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem('jwt') || null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch current user if token exists
  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const data = await api.getCurrentUser();
          setUser(data.user);
        } catch (err) {
          console.error('Failed to fetch current user', err);
          // token might be invalid
          logout();
        }
      }
      setLoading(false);
    };
    fetchUser();
  }, [token]);

  const login = async (email, password) => {
    const response = await api.login({ email, password });
    const { token: receivedToken, user: loggedUser } = response;
    localStorage.setItem('jwt', receivedToken);
    setToken(receivedToken);
    setUser(loggedUser);
    navigate('/');
  };

  const signup = async (name, email, password) => {
    await api.signup({ name, email, password });
    // After successful signup, redirect to login page
    navigate('/login');
  };

  const logout = () => {
    localStorage.removeItem('jwt');
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  const value = {
    token,
    user,
    loading,
    isAuthenticated: !!token,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
