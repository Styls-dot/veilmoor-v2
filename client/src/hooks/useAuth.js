import { useState, useCallback } from 'react';
import { login as apiLogin, register as apiRegister } from '../api/api';

export function useAuth() {
  const [token, setToken] = useState(() => localStorage.getItem('veilmoor_token'));
  const [username, setUsername] = useState(() => localStorage.getItem('veilmoor_username'));

  const login = useCallback(async (user, pass) => {
    const data = await apiLogin(user, pass);
    localStorage.setItem('veilmoor_token', data.token);
    localStorage.setItem('veilmoor_username', data.username);
    setToken(data.token);
    setUsername(data.username);
    return data;
  }, []);

  const register = useCallback(async (user, pass) => {
    return apiRegister(user, pass);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('veilmoor_token');
    localStorage.removeItem('veilmoor_username');
    setToken(null);
    setUsername(null);
  }, []);

  return { token, username, login, register, logout, isAuthenticated: !!token };
}
