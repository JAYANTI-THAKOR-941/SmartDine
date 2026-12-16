import { Server } from 'socket.io';
import { resolveUser } from '../middleware/auth.middleware.js';
import { setSocketServer, restaurantRoom } from '../services/events.js';
export function configureSocket(server, origin) {
  const io = new Server(server, { cors: { origin, methods: ['GET','POST'] }, maxHttpBufferSize: 10000, allowRequest: (req, done) => done(null, !req.headers.origin || req.headers.origin === origin) });
  io.use(async (socket, next) => {
    try {
      const user = await resolveUser(socket.handshake.auth?.token || '');
      if (user.role === 'superadmin' || !user.restaurant) return next(new Error('Restaurant staff required'));
      socket.data.user = user;
      next();
    } catch { next(new Error('Unauthorized')); }
  });
  io.on('connection', socket => {
    socket.join(restaurantRoom(String(socket.data.user.restaurant)));
    // Reconnect periodically to recheck account status and token expiration.
    const timer = setTimeout(() => socket.disconnect(true), 5 * 60 * 1000);
    socket.on('disconnect', () => clearTimeout(timer));
  });
  setSocketServer(io);
  return io;
}
