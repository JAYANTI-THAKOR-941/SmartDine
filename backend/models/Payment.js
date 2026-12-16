import { model, tenant, ref, money } from './shared.js';
export default model('Payment', {
  restaurant: tenant(), order: ref('Order'), amount: money(),
  method: { type: String, enum: ['cash','razorpay'], required: true },
  status: { type: String, enum: ['pending','paid','failed'], default: 'pending' },
  gatewayOrderId: String, gatewayPaymentId: String, paidAt: Date
}, [[{ order: 1 }, { unique: true }], [{ gatewayOrderId: 1 }, { unique: true, sparse: true }], [{ gatewayPaymentId: 1 }, { unique: true, sparse: true }]], 'payments');
