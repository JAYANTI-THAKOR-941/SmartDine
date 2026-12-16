import bcrypt from 'bcryptjs';
import { Restaurant, User, Subscription } from '../models/index.js';
import { transaction } from '../services/transactions.js';
import { limit } from '../middleware/validate.middleware.js';
import { requireValue } from '../utils/errors.js';
export async function onboard(req, res) {
  const { restaurant, owner } = req.body;
  const passwordHash = await bcrypt.hash(owner.password, 12);
  const result = await transaction(async session => {
    const [created] = await Restaurant.create([restaurant], { session });
    const [user] = await User.create([{ name: owner.name, email: owner.email, passwordHash, restaurant: created._id, role: 'owner' }], { session });
    return { restaurant: created, owner: { id: user.id, email: user.email, name: user.name } };
  });
  res.status(201).json(result);
}
export async function listRestaurants(req, res) { res.json(await Restaurant.find().sort({ createdAt: -1 }).limit(limit(req))); }
export async function updateRestaurant(req, res) {
  res.json(requireValue(await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }), 404, 'Restaurant not found'));
}
export async function setSubscription(req, res) {
  requireValue(await Restaurant.exists({ _id: req.params.id }), 404, 'Restaurant not found');
  res.json(await Subscription.findOneAndUpdate({ restaurant: req.params.id }, { $set: req.body }, { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }));
}
export async function listSubscriptions(req, res) { res.json(await Subscription.find().sort({ createdAt: -1 }).limit(limit(req))); }
