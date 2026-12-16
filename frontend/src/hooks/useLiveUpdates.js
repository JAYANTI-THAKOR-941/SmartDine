import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { API_BASE } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
export function useLiveUpdates(refresh, events = 'orders:changed,requests:changed') {
  const { token } = useAuth();
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    if (!token) return;
    const socket = io(API_BASE || window.location.origin, { auth: { token }, reconnectionDelayMax: 10000 });
    let timer;
    const onConnect = () => { setConnected(true); refresh(); };
    const onDisconnect = reason => { setConnected(false); if (reason === 'io server disconnect') timer = setTimeout(() => socket.connect(), 1500); };
    socket.on('connect', onConnect); socket.on('disconnect', onDisconnect);
    socket.on('connect_error', () => setConnected(false));
    const names = events.split(',');
    names.forEach(name => socket.on(name, refresh));
    return () => { clearTimeout(timer); socket.removeAllListeners(); socket.disconnect(); };
  }, [token, refresh, events]);
  return connected;
}
