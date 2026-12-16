import { Order, OrderItem, Payment, StaffRequest, Feedback, Invoice, Subscription } from '../models/index.js';
import { requireValue, HttpError } from '../utils/errors.js';
import { limit } from '../middleware/validate.middleware.js';
import { canTransition } from '../services/order-state.js';
import { transaction } from '../services/transactions.js';
import { deductStock } from '../services/stock.js';
import { publish } from '../services/events.js';
export async function listOrders(req, res) {
  const filter = { restaurant: req.tenant };
  if (req.user.role === 'kitchen') filter.status = { $in: ['pending','accepted','preparing','ready'] };
  res.json(await Order.find(filter).sort({ createdAt: -1 }).limit(limit(req)));
}
export async function detail(req, res) {
  const order = requireValue(await Order.findOne({ _id: req.params.id, restaurant: req.tenant }), 404, 'Order not found');
  res.json({ order, items: await OrderItem.find({ restaurant: req.tenant, order: order._id }) });
}
export async function updateStatus(req, res) {
  const updated = await transaction(async db => {
    const order = requireValue(await Order.findOne({ _id: req.params.id, restaurant: req.tenant }).session(db), 404, 'Order not found');
    if (!canTransition(req.user.role, order.status, req.body.status)) throw new HttpError(409, 'Invalid order transition');
    if (req.body.status === 'cancelled' && (order.paymentStatus === 'paid' || await Payment.exists({ order: order._id }).session(db))) throw new HttpError(409, 'Payment exists; manual reconciliation required');
    if(req.body.status==='preparing')await deductStock(order,db);
    order.status = req.body.status; await order.save({ session: db });
    return order;
  });
  publish(req.tenant, 'orders:changed', { id: updated.id });
  res.json(updated);
}
export async function requests(req, res) { res.json(await StaffRequest.find({ restaurant: req.tenant, status: 'pending' }).sort({ createdAt: 1 }).limit(limit(req))); }
export async function resolveRequest(req, res) {
  const request = requireValue(await StaffRequest.findOneAndUpdate({ _id: req.params.id, restaurant: req.tenant, status: 'pending' }, { status: 'resolved' }, { new: true }), 404, 'Request not found');
  publish(req.tenant, 'requests:changed', { id: request.id });
  res.json(request);
}
export async function feedbackList(req, res) { res.json(await Feedback.find({ restaurant: req.tenant }).sort({ createdAt: -1 }).limit(limit(req))); }
export async function invoices(req, res) { res.json(await Invoice.find({ restaurant: req.tenant }).sort({ createdAt: -1 }).limit(limit(req))); }
export async function subscription(req, res) { res.json(await Subscription.findOne({ restaurant: req.tenant })); }
export async function dashboard(req, res) {
  const today = new Date(); today.setUTCHours(0,0,0,0);
  const [counts, revenue, requests] = await Promise.all([
    Order.aggregate([{ $match: { restaurant: req.tenant, createdAt: { $gte: today } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Payment.aggregate([{ $match: { restaurant: req.tenant, status: 'paid', $or:[{paidAt:{$gte:today}},{paidAt:{$exists:false},updatedAt:{$gte:today}}] } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    StaffRequest.countDocuments({ restaurant: req.tenant, status: 'pending' })
  ]);
  res.json({ dateUTC: today, orderCounts: counts, paidRevenuePaise: revenue[0]?.total || 0, pendingRequests: requests });
}
