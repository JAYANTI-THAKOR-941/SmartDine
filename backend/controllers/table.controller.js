import QRCode from 'qrcode';
import { Table, Branch, TableSession, Order } from '../models/index.js';
import { randomToken, digest } from '../utils/security.js';
import { requireValue, HttpError } from '../utils/errors.js';
import { limit } from '../middleware/validate.middleware.js';
import { transaction } from '../services/transactions.js';
async function qrPayload(token) {
  const url = new URL('/menu', process.env.PUBLIC_MENU_URL || 'http://localhost:5173');
  // Fragment avoids exposing the QR token to the web server in the URL.
  url.hash = 'qr=' + token;
  return { qrToken: token, menuUrl: url.href, qrImage: await QRCode.toDataURL(url.href) };
}
export async function createTable(req, res) {
  requireValue(await Branch.exists({ _id: req.body.branch, restaurant: req.tenant, active: true }), 404, 'Branch not found');
  const token = randomToken();
  const qr = await qrPayload(token);
  const table = await Table.create({ ...req.body, restaurant: req.tenant, qrHash: digest(token) });
  const { qrHash, ...safe } = table.toObject();
  res.status(201).json({ table: safe, ...qr });
}
export async function listTables(req, res) { res.json(await Table.find({ restaurant: req.tenant }).limit(limit(req))); }
export async function updateTable(req, res) {
  res.json(requireValue(await Table.findOneAndUpdate({ _id: req.params.id, restaurant: req.tenant }, req.body, { new: true, runValidators: true }), 404, 'Table not found'));
}
export async function rotateQr(req, res) {
  const token = randomToken();
  const qr = await qrPayload(token);
  requireValue(await Table.findOneAndUpdate({ _id: req.params.id, restaurant: req.tenant }, { qrHash: digest(token) }), 404, 'Table not found');
  res.json(qr);
}
export async function openSession(req, res) {
  const token = randomToken();
  const session = await transaction(async db => {
    const table = requireValue(await Table.findOne({ _id: req.params.id, restaurant: req.tenant, active: true }).session(db), 404, 'Table not found');
    requireValue(await Branch.exists({ _id: table.branch, restaurant: req.tenant, active: true }).session(db), 409, 'Branch inactive');
    // Staff explicitly opens each dining session. An expired session must be closed first.
    const [created] = await TableSession.create([{ restaurant: req.tenant, branch: table.branch, table: table._id, tokenHash: digest(token), expiresAt: new Date(Date.now() + 8*3600000) }], { session: db });
    return created;
  });
  res.status(201).json({ id: session.id, expiresAt: session.expiresAt });
}
export async function closeSession(req, res) {
  await transaction(async db => {
    const s = requireValue(await TableSession.findOneAndUpdate({ _id: req.params.id, restaurant: req.tenant, status: 'open' }, { status: 'closed' }, { session: db, new: true }), 404, 'Open session not found');
    if (await Order.exists({ session: s._id, status: { $ne: 'cancelled' }, $or: [{ paymentStatus: 'unpaid' }, { status: { $ne: 'served' } }] }).session(db)) throw new HttpError(409, 'Complete service and payments before closing the session');
  });
  res.json({ closed: true });
}
export async function listSessions(req, res) { res.json(await TableSession.find({ restaurant: req.tenant, status: 'open' }).limit(limit(req))); }
