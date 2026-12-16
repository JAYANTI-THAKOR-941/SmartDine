import { model, tenant, ref, money } from './shared.js';
export default model('Invoice', {
  restaurant: tenant(), order: ref('Order'), payment: ref('Payment'),
  number: { type: String, required: true }, total: money(), issuedAt: { type: Date, default: Date.now }
}, [[{ order: 1 }, { unique: true }], [{ restaurant: 1, number: 1 }, { unique: true }]], 'invoices');
