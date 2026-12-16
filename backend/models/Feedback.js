import { model, tenant, ref } from './shared.js';
export default model('Feedback', {
  restaurant: tenant(), order: ref('Order'), rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
  comment: { type: String, default: '', maxlength: 1000 }
}, [[{ order: 1 }, { unique: true }]], 'feedback');
