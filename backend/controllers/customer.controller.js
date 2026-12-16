import { Table, TableSession, Restaurant, Branch, Category, FoodItem, Order, OrderItem, StaffRequest, Feedback, Invoice, Coupon } from '../models/index.js';
import { randomToken, digest } from '../utils/security.js';
import { requireValue, HttpError } from '../utils/errors.js';
import { transaction } from '../services/transactions.js';
import { notifyOrder } from '../services/notifications.js';
import { publish } from '../services/events.js';
import { limit } from '../middleware/validate.middleware.js';
export async function enter(req, res) {
  const table = requireValue(await Table.findOne({ qrHash: digest(req.body.qrToken), active: true }), 404, 'QR code invalid');
  requireValue(await Restaurant.exists({ _id: table.restaurant, active: true }), 404, 'Restaurant unavailable');
  requireValue(await Branch.exists({ _id: table.branch, active: true }), 404, 'Branch unavailable');
  // One shared token per session, derived using the server secret and session ID.
  const session = requireValue(await TableSession.findOne({ table: table._id, status: 'open', expiresAt: { $gt: new Date() } }), 409, 'Ask staff to open your table session');
  const { diningToken } = await import('../services/session-token.js');
  const token = diningToken(session.id);
  requireValue(await TableSession.findOneAndUpdate({ _id: session._id, status: 'open', expiresAt: { $gt: new Date() } }, { tokenHash: digest(token) }), 409, 'Session unavailable');
  res.json({ sessionToken: token, table: table.number, expiresAt: session.expiresAt });
}
export async function menu(req, res) {
  const restaurant = req.session.restaurant;
  const categories = await Category.find({ restaurant, active: true }).sort({ name: 1 });
  const items = await FoodItem.find({ restaurant, available: true, category: { $in: categories.map(x => x._id) } }).select('-recipe').sort({ name: 1 }).limit(500);
  res.json({ categories, items });
}
export async function order(req, res) {
  const s = req.session;
  const result = await transaction(async db => {
    const existing = await Order.findOne({ session: s._id, requestId: req.body.requestId }).session(db);
    if (existing) return { order: existing, created: false };
    // Write-lock the dining session against concurrent close.
    requireValue(await TableSession.findOneAndUpdate({ _id: s._id, status: 'open', expiresAt: { $gt: new Date() } }, { $set: { updatedAt: new Date() } }, { session: db, new: true }), 409, 'Session closed');
    const items = await FoodItem.find({ restaurant: s.restaurant, available: true, _id: { $in: req.body.items.map(i => i.foodItem) } }).session(db);
    const map = new Map(items.map(i => [i.id, i]));
    const lines = req.body.items.map(i => {
      const item = requireValue(map.get(i.foodItem), 400, 'Food item unavailable');
      return { restaurant: s.restaurant, foodItem: item._id, name: item.name, unitPrice: item.price, quantity: i.quantity, total: item.price * i.quantity, category: item.category };
    });
    const cats = await Category.countDocuments({ restaurant: s.restaurant, active: true, _id: { $in: [...new Set(lines.map(i => String(i.category)))] } }).session(db);
    if (cats !== new Set(lines.map(i => String(i.category))).size) throw new HttpError(400, 'Food category unavailable');
    const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
    let discount=0;let couponCode;
    if(req.body.couponCode){const coupon=requireValue(await Coupon.findOne({restaurant:s.restaurant,code:req.body.couponCode,active:true,$or:[{expiresAt:{$exists:false}},{expiresAt:{$gt:new Date()}}]}).session(db),400,'Coupon invalid or expired');if(subtotal<coupon.minimum)throw new HttpError(400,'Coupon minimum order not met');discount=Math.floor(subtotal*coupon.percent/100);couponCode=coupon.code;}
    const total=subtotal-discount;
    if (total > 1000000000) throw new HttpError(400, 'Order exceeds maximum total');
    const [created] = await Order.create([{ restaurant: s.restaurant, branch: s.branch, table: s.table, session: s._id, requestId: req.body.requestId, subtotal, discount, couponCode, total, notes: req.body.notes }], { session: db });
    await OrderItem.insertMany(lines.map(({ category, ...line }) => ({ ...line, order: created._id })), { session: db });
    return { order: created, created: true };
  });
  if (result.created) { publish(s.restaurant, 'orders:changed', { id: result.order.id }); void notifyOrder(result.order).catch(()=>console.error('Notification failed')); }
  res.status(result.created ? 201 : 200).json(result.order);
}
export async function orders(req, res) { res.json(await Order.find({ session: req.session._id }).sort({ createdAt: -1 }).limit(limit(req))); }
export async function orderDetails(req, res) {
  const order = requireValue(await Order.findOne({ _id: req.params.id, session: req.session._id }), 404, 'Order not found');
  res.json({ order, items: await OrderItem.find({ order: order._id, restaurant: req.session.restaurant }), invoice: await Invoice.findOne({ order: order._id }) });
}
export async function staffRequest(req, res) {
  const s = req.session;
  const request = await StaffRequest.findOneAndUpdate({ session: s._id, kind: req.body.kind, status: 'pending' }, { $setOnInsert: { restaurant: s.restaurant, branch: s.branch, table: s.table } }, { new: true, upsert: true, runValidators: true });
  publish(s.restaurant, 'requests:changed', { id: request.id });
  res.status(201).json(request);
}
export async function feedback(req, res) {
  const order = requireValue(await Order.findOne({ _id: req.body.order, session: req.session._id, status: 'served', paymentStatus: 'paid' }), 409, 'Completed paid order required');
  res.status(201).json(await Feedback.create({ ...req.body, restaurant: order.restaurant }));
}
