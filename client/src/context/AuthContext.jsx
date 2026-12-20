import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('degreePathUser')); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('degreePathToken')));

  useEffect(() => {
    if (!localStorage.getItem('degreePathToken')) return;
    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, []);

  function saveSession({ token, user: nextUser }) {
    localStorage.setItem('degreePathToken', token);
    localStorage.setItem('degreePathUser', JSON.stringify(nextUser));
    setUser(nextUser);
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    saveSession(data);
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data);
  }

  function logout() {
    localStorage.removeItem('degreePathToken');
    localStorage.removeItem('degreePathUser');
    setUser(null);
    setLoading(false);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
