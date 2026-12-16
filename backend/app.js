import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import healthRouter from './routes/health.routes.js';
import auth from './routes/auth.routes.js';
import admin from './routes/admin.routes.js';
import restaurant from './routes/restaurant.routes.js';
import customer from './routes/customer.routes.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';
export function createApp({ clientOrigin = 'http://localhost:5173' } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: clientOrigin, allowedHeaders: ['Content-Type','Authorization','X-Session-Token'] }));
  app.use(express.json({ limit: '128kb' }));
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));
  app.use('/api', rateLimit({ windowMs: 60000, limit: 300, standardHeaders: 'draft-7', legacyHeaders: false }));
  app.use('/api/health', healthRouter);
  app.use('/api/auth', auth);
  app.use('/api/admin', admin);
  app.use('/api/restaurant', restaurant);
  app.use('/api/customer', customer);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
