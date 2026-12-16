import Razorpay from 'razorpay';
import crypto from 'node:crypto';
import { safeEqual } from '../utils/security.js';
import { HttpError, requireValue } from '../utils/errors.js';
import { Order, Payment, Invoice } from '../models/index.js';
export function gateway() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) throw new HttpError(503, 'Online payments not configured');
  return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
}
export function validSignature(order, payment, signature) {
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(order + '|' + payment).digest('hex');
  return safeEqual(expected, signature);
}
export async function markPaid(order, payment, db) {
  if (order.status === 'cancelled') throw new HttpError(409, 'Order cancelled');
  if(payment.status!=='paid'){payment.status='paid';payment.paidAt=new Date();await payment.save({session:db});}
  else if(payment.isModified('gatewayPaymentId'))await payment.save({session:db});
  if(order.paymentStatus!=='paid'){order.paymentStatus='paid';await order.save({session:db});}
  const invoice = await Invoice.findOneAndUpdate({ order: order._id }, { $setOnInsert: { restaurant: order.restaurant, payment: payment._id, number: 'SD-' + order.id.toUpperCase(), total: order.total, issuedAt: new Date() } }, { upsert: true, new: true, session: db, runValidators: true });
  return { payment, invoice };
}
export async function payable(filter, db) {
  const order = requireValue(await Order.findOne(filter).session(db || null), 404, 'Order not found');
  if (order.status !== 'served') throw new HttpError(409, 'Only served orders are payable');
  return order;
}
