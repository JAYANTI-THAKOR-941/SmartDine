import { model, tenant } from './shared.js';
export default model('Category', {
  restaurant: tenant(), name: { type: String, required: true }, active: { type: Boolean, default: true }
}, [[{ restaurant: 1, name: 1 }, { unique: true }]], 'categories');
