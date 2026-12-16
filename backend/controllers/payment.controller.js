import { Payment, Invoice, Order } from '../models/index.js';
import { gateway, validSignature, markPaid, payable } from '../services/payment.service.js';
import { transaction } from '../services/transactions.js';
import { requireValue, HttpError } from '../utils/errors.js';
import { publish } from '../services/events.js';
export async function cash(req, res) {
  const result = await transaction(async db => {
    const order = await payable({ _id: req.params.id, restaurant: req.tenant }, db);
    let payment = await Payment.findOne({ order: order._id }).session(db);
    if (payment && payment.method !== 'cash') throw new HttpError(409, 'Online payment exists; reconcile before accepting cash');
    if (!payment) [payment] = await Payment.create([{ restaurant: req.tenant, order: order._id, amount: order.total, method: 'cash' }], { session: db });
    return markPaid(order, payment, db);
  });
  publish(req.tenant, 'orders:changed', { id: req.params.id }); res.json(result);
}
export async function startOnline(req, res) {
  const client = gateway();
  const order = await payable({ _id: req.params.id, session: req.session._id });
  if (order.paymentStatus === 'paid' || order.total < 100) throw new HttpError(409, 'Order is paid or below minimum online payment');
  let payment = await Payment.findOne({ order: order._id });
  if (!payment) {
    // Reserve a unique local payment before contacting the gateway. Ambiguous
    // gateway failures require operator reconciliation, not an automatic second charge.
    payment = await Payment.create({ restaurant: order.restaurant, order: order._id, amount: order.total, method: 'razorpay' });
    const remote = await client.orders.create({ amount: order.total, currency: 'INR', receipt: order.id });
    payment.gatewayOrderId = remote.id; await payment.save();
  }
  if (payment.method !== 'razorpay' || payment.status !== 'pending' || !payment.gatewayOrderId) throw new HttpError(409, 'Payment unavailable or awaiting reconciliation');
  res.json({ key: process.env.RAZORPAY_KEY_ID, orderId: payment.gatewayOrderId, amount: payment.amount, currency: 'INR' });
}
export async function verifyOnline(req, res) {
  const client = gateway();
  const order = await payable({ _id: req.params.id, session: req.session._id });
  const proof = req.body;
  const payment = requireValue(await Payment.findOne({ order: order._id, method: 'razorpay', gatewayOrderId: proof.razorpay_order_id }), 404, 'Payment not found');
  if (!validSignature(payment.gatewayOrderId, proof.razorpay_payment_id, proof.razorpay_signature)) throw new HttpError(400, 'Invalid payment signature');
  const remote = await client.payments.fetch(proof.razorpay_payment_id);
  if (remote.status !== 'captured' || remote.order_id !== payment.gatewayOrderId || remote.amount !== payment.amount || remote.currency !== 'INR') throw new HttpError(409, 'Payment not captured or amount mismatch');
  const result = await transaction(async db => {
    const current = await payable({ _id: order._id, session: req.session._id }, db);
    const record = requireValue(await Payment.findOne({ _id: payment._id, order: current._id }).session(db), 404, 'Payment not found');
    if (record.status === 'paid' && record.gatewayPaymentId !== remote.id) throw new HttpError(409, 'Different payment already recorded');
    record.gatewayPaymentId = remote.id;
    return markPaid(current, record, db);
  });
  publish(order.restaurant, 'orders:changed', { id: order.id }); res.json(result);
}
