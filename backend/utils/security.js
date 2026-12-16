import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
export const randomToken = () => crypto.randomBytes(32).toString('hex');
export const digest = value => crypto.createHash('sha256').update(value).digest('hex');
export function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw new Error('JWT_SECRET must contain at least 32 characters');
  return value;
}
export function signUser(user) {
  return jwt.sign({}, secret(), { subject: String(user._id), expiresIn: process.env.JWT_EXPIRES_IN || '8h', algorithm: 'HS256', issuer: 'smartdine', audience: 'smartdine-staff' });
}
export function verifyUser(token) {
  return jwt.verify(token, secret(), { algorithms: ['HS256'], issuer: 'smartdine', audience: 'smartdine-staff' });
}
export function safeEqual(a, b) {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
