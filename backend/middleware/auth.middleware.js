import { User, Restaurant, TableSession } from '../models/index.js';
import { verifyUser, digest } from '../utils/security.js';
import { HttpError, requireValue } from '../utils/errors.js';
export async function resolveUser(token) {
  let payload;
  try { payload = verifyUser(token); } catch { throw new HttpError(401, 'Invalid or expired access token'); }
  const user = requireValue(await User.findOne({ _id: payload.sub, active: true }), 401, 'Account unavailable');
  if (user.passwordChangedAt && payload.iat * 1000 <= user.passwordChangedAt.getTime()) throw new HttpError(401, 'Password changed; sign in again');
  if (user.role !== 'superadmin') requireValue(await Restaurant.exists({ _id: user.restaurant, active: true }), 403, 'Restaurant unavailable');
  return user;
}
export async function authenticate(req, _res, next) {
  const value = req.get('authorization') || '';
  if (!value.startsWith('Bearer ')) throw new HttpError(401, 'Bearer access token required');
  req.user = await resolveUser(value.slice(7));
  next();
}
export function roles(...allowed) {
  return (req, _res, next) => {
    if (!allowed.includes(req.user?.role)) throw new HttpError(403, 'Permission denied');
    next();
  };
}
export function tenantScope(req, _res, next) {
  if (req.user.role === 'superadmin' || !req.user.restaurant) throw new HttpError(403, 'Restaurant staff account required');
  req.tenant = req.user.restaurant;
  next();
}
export async function customerSession(req, _res, next) {
  const token = req.get('x-session-token');
  if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new HttpError(401, 'Valid dining session required');
  req.session = requireValue(await TableSession.findOne({ tokenHash: digest(token), status: 'open', expiresAt: { $gt: new Date() } }), 401, 'Dining session expired');
  requireValue(await Restaurant.exists({ _id: req.session.restaurant, active: true }), 403, 'Restaurant unavailable');
  next();
}
