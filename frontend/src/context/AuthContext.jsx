import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api.js';
const AuthContext = createContext(null);
const KEY = 'smartdine.staff';
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY) || '');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');
  const logout = useCallback(() => { sessionStorage.removeItem(KEY); setToken(''); setUser(null); setLoading(false); setError(''); }, []);
  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setLoading(true); setError('');
    api('/auth/me', { token, signal: controller.signal }).then(data => setUser(data.user))
      .catch(err => { if (err.name !== 'AbortError') { if (err.status === 401 || err.status === 403) logout(); else setError(err.message); } })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, logout]);
  const login = useCallback(async credentials => {
    const data = await api('/auth/login', { method: 'POST', body: credentials });
    sessionStorage.setItem(KEY, data.token); setToken(data.token); setUser(data.user); return data.user;
  }, []);
  const request = useCallback(async (path, options = {}) => {
    try { return await api(path, { ...options, token }); }
    catch (err) { if (err.status === 401) logout(); throw err; }
  }, [token, logout]);
  const value = useMemo(() => ({ token, user, loading, error, login, logout, request }), [token, user, loading, error, login, logout, request]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
