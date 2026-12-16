import 'dotenv/config';
import { createServer } from 'node:http';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { configureSocket } from './socket/index.js';
import { secret } from './utils/security.js';
import * as models from './models/index.js';
const port = Number(process.env.PORT || 8000);
const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
async function start() {
  secret();
  await connectDB();
  await Promise.all(Object.values(models).map(model => model.init()));
  const server = createServer(createApp({ clientOrigin }));
  const io = configureSocket(server, clientOrigin);
  server.listen(port, () => console.log('SmartDine API listening on port ' + port));
  let stopping = false;
  const shutdown = () => {
    if (stopping) return; stopping = true;
    io.close(async () => { await mongoose.disconnect(); process.exit(0); });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
start().catch(error => { console.error('Startup failed:', error.name, error.message); process.exit(1); });
