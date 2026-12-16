import bcrypt from 'bcryptjs';
import { User, Restaurant } from '../models/index.js';
import { limit } from '../middleware/validate.middleware.js';
import { requireValue } from '../utils/errors.js';
export async function restaurant(req, res) { res.json(await Restaurant.findById(req.tenant)); }
export async function createStaff(req, res) {
  const { name, email, password, role } = req.body;
  const user = await User.create({ restaurant: req.tenant, name, email, passwordHash: await bcrypt.hash(password, 12), role });
  res.status(201).json({ id: user.id, name, email, role });
}
export async function listStaff(req, res) { res.json(await User.find({ restaurant: req.tenant }).sort({ createdAt: -1 }).limit(limit(req))); }
export async function updateStaff(req, res) {
  res.json(requireValue(await User.findOneAndUpdate({ _id: req.params.id, restaurant: req.tenant, role: { $in: ['manager','kitchen','waiter','cashier'] } }, req.body, { new: true, runValidators: true }), 404, 'Staff not found'));
}
