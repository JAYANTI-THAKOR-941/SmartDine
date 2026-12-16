import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { signUser } from '../utils/security.js';
import { HttpError } from '../utils/errors.js';
import { Restaurant } from '../models/index.js';
export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) throw new HttpError(401, 'Invalid email or password');
  if (user.role !== 'superadmin' && !(await Restaurant.exists({ _id: user.restaurant, active: true }))) throw new HttpError(403, 'Restaurant unavailable');
  res.json({ token: signUser(user), user: { id: user.id, name: user.name, role: user.role, restaurant: user.restaurant } });
}
export function me(req, res) { res.json({ user: req.user }); }
