import { model } from './shared.js';
export default model('Restaurant', {
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, lowercase: true, trim: true },
  address: { type: String, default: '' }, phone: { type: String, default: '' },
  currency: { type: String, enum: ['INR'], default: 'INR' },
  active: { type: Boolean, default: true }
}, [[{ slug: 1 }, { unique: true }]], 'restaurants');
