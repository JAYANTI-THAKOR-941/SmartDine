import { model, tenant } from './shared.js';
export default model('Branch', {
  restaurant: tenant(), name: { type: String, required: true }, address: { type: String, default: '' },
  active: { type: Boolean, default: true }
}, [[{ restaurant: 1, name: 1 }, { unique: true }]], 'branches');
