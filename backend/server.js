import 'dotenv/config';
import { createServer } from 'node:http';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';

const port = Number(process.env.PORT || 8000);
const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

async function start() {
  await connectDB();
  const server = createServer(createApp({ clientOrigin }));
  const io = new Server(server, {
    cors: { origin: clientOrigin, methods: ['GET', 'POST'] },
  });
  // No order events or private restaurant rooms until authentication is implemented.
  server.listen(port, () => console.log('SmartDine API listening on port ' + port));
  let stopping = false;
  const shutdown = () => {
    if (stopping) return;
    stopping = true;
    io.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch(error => {
  console.error('Startup failed:', error.message);
  process.exit(1);
});
