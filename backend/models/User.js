import { model, ref } from './shared.js';
export default model('User', {
  name: { type: String, required: true, trim: true, maxlength: 120 },
  email: { type: String, required: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['superadmin','owner','manager','kitchen','waiter','cashier'], required: true },
  restaurant: ref('Restaurant', false),
  active: { type: Boolean, default: true }, passwordChangedAt: Date
}, [[{ email: 1 }, { unique: true }]], 'users');
