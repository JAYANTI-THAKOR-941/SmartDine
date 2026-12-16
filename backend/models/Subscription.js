import { model, tenant } from './shared.js';
export default model('Subscription', {
  restaurant: tenant(), plan: { type: String, enum: ['basic','professional','enterprise'], required: true },
  status: { type: String, enum: ['trial','active','expired','cancelled'], required: true },
  startsAt: { type: Date, required: true }, endsAt: { type: Date, required: true }
}, [[{ restaurant: 1 }, { unique: true }]], 'subscriptions');
