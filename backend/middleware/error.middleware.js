import { ZodError } from 'zod';
export function notFound(_req, res) { res.status(404).json({ message: 'Route not found' }); }
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ZodError) return res.status(400).json({ message: 'Validation failed', issues: error.issues.map(x => ({ path: x.path, message: x.message })) });
  if (error.code === 11000) return res.status(409).json({ message: 'Duplicate or conflicting record' });
  if (['ValidationError','CastError','StrictModeError'].includes(error.name)) return res.status(400).json({ message: 'Invalid record' });
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500;
  if (status >= 500) console.error('Request failed:', error.name);
  res.status(status).json({ message: status >= 500 ? 'Internal server error' : error.message });
}
