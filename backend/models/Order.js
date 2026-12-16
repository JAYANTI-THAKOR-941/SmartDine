import { model, tenant, ref, money } from './shared.js';
export default model('Order', {
  restaurant: tenant(), branch: ref('Branch'), table: ref('Table'), session: ref('TableSession'),
  requestId: { type: String, required: true },
  status: { type: String, enum: ['pending','accepted','preparing','ready','served','cancelled'], default: 'pending' },
  paymentStatus: { type: String, enum: ['unpaid','paid'], default: 'unpaid' },
  subtotal: money(false), discount: { ...money(false), default: 0 }, couponCode: String, stockDeducted:{type:Boolean,default:false}, total: money(), notes: { type: String, default: '' }
}, [[{ session: 1, requestId: 1 }, { unique: true }], [{ restaurant: 1, createdAt: -1 }, {}]], 'orders');
