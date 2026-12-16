import { model, tenant, ref } from './shared.js';
export default model('Table', {
  restaurant: tenant(), branch: ref('Branch'), number: { type: String, required: true },
  capacity: { type: Number, min: 1, max: 100, default: 4 },
  qrHash: { type: String, required: true, select: false }, active: { type: Boolean, default: true }
}, [[{ restaurant: 1, branch: 1, number: 1 }, { unique: true }], [{ qrHash: 1 }, { unique: true }]], 'tables');
