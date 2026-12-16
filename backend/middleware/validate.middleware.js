import { z } from 'zod';
export const id = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid ID');
export const text = (max = 120) => z.string().trim().min(1).max(max);
export const optionalText = (max = 500) => z.string().trim().max(max).optional();
export const password = z.string().min(12).max(72).refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Password is too long');
export const price = z.number().int().min(0).max(10000000);
export const body = schema => (req, _res, next) => { req.body = schema.parse(req.body); next(); };
export const pathId = (req, _res, next) => { id.parse(req.params.id); next(); };
export function limit(req) {
  const value = Number(req.query.limit ?? 50);
  return Number.isInteger(value) && value > 0 ? Math.min(value, 100) : 50;
}
