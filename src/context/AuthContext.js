import React, { createContext, useEffect, useMemo, useState } from 'react';

const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
const port = typeof window !== 'undefined' ? window.location.port : '3000';
const baseOverride = (typeof window !== 'undefined' && window.__ENV && window.__ENV.API_BASE_URL) || process.env.REACT_APP_API_URL;
const API_BASE = baseOverride
  ? (baseOverride.startsWith('http') ? baseOverride : `${origin.replace(/\/$/, '')}${baseOverride}`)
  : (port === '3000' ? `http://${hostname}:8000/api` : `${origin}/api`);

export const AuthContext = createContext({
  user: null,
  token: null,
  login: async () => {},
  logout: () => {},
  register: async () => {},
  requestOtp: async () => {},
  verifyOtp: async () => {},
});

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!token) { setUser(null); return; }
    fetch(`${API_BASE}/auth/profile/`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setUser(data || null))
      .catch(() => setUser(null));
  }, [token]);

  const login = async (username, password) => {
    const res = await fetch(`${API_BASE}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) throw new Error('Invalid credentials');
    const data = await res.json();
    localStorage.setItem('token', data.access);
    setToken(data.access);
  };

  const register = async (username, email, password) => {
    const res = await fetch(`${API_BASE}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password }),
    });
    if (!res.ok) throw new Error('Registration failed');
    return res.json();
  };

  const requestOtp = async (phone) => {
    const res = await fetch(`${API_BASE}/auth/request-otp/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    });
    if (!res.ok) throw new Error('Failed to request OTP');
    return res.json();
  };

  const verifyOtp = async (phone, code) => {
    const res = await fetch(`${API_BASE}/auth/verify-otp/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, code }),
    });
    if (!res.ok) throw new Error('Invalid OTP');
    const data = await res.json();
    localStorage.setItem('token', data.access);
    setToken(data.access);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ user, token, login, logout, register, requestOtp, verifyOtp }), [user, token]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}