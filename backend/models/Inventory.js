import { model, tenant, ref } from './shared.js';
export default model('Inventory', {
  restaurant: tenant(), branch: ref('Branch'), name: { type: String, required: true },
  unit: { type: String, required: true }, quantity: { type: Number, required: true, min: 0 }, reorderLevel: { type: Number, min: 0, default: 0 }
}, [[{ restaurant: 1, branch: 1, name: 1 }, { unique: true }]], 'inventory');
