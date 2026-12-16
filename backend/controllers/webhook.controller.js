import crypto from 'node:crypto';
import { Payment,Order } from '../models/index.js';
import { safeEqual } from '../utils/security.js';
import { HttpError } from '../utils/errors.js';
import { transaction } from '../services/transactions.js';
import { markPaid } from '../services/payment.service.js';
import { publish } from '../services/events.js';
export function verifyWebhook(body,signature,secret){
 return Buffer.isBuffer(body)&&typeof signature==='string'&&/^[a-f0-9]{64}$/.test(signature)&&safeEqual(crypto.createHmac('sha256',secret).update(body).digest('hex'),signature);
}
export async function paymentWebhook(req,res){
 const secret=process.env.RAZORPAY_WEBHOOK_SECRET;
 if(!secret)throw new HttpError(503,'Webhook not configured');
 if(!verifyWebhook(req.body,req.get('x-razorpay-signature'),secret))throw new HttpError(400,'Invalid webhook signature');
 let event;try{event=JSON.parse(req.body.toString('utf8'));}catch{throw new HttpError(400,'Invalid webhook JSON');}
 if(event.event!=='payment.captured')return res.json({received:true});
 const remote=event.payload?.payment?.entity;
 if(!remote||remote.status!=='captured'||remote.currency!=='INR'||typeof remote.id!=='string'||typeof remote.order_id!=='string'||!Number.isSafeInteger(remote.amount))throw new HttpError(400,'Invalid captured payment');
 const result=await transaction(async db=>{
  const payment=await Payment.findOne({method:'razorpay',gatewayOrderId:remote.order_id}).session(db);
  if(!payment)throw new HttpError(503,'Payment not matched; retry or reconcile');
  if(payment.amount!==remote.amount||payment.status==='paid'&&payment.gatewayPaymentId!==remote.id)throw new HttpError(409,'Payment mismatch');
  const order=await Order.findOne({_id:payment.order,restaurant:payment.restaurant}).session(db);
  if(!order||order.total!==remote.amount||order.status!=='served')throw new HttpError(409,'Order mismatch; reconcile manually');
  const changed=payment.status!=='paid';
  payment.gatewayPaymentId=remote.id;
  await markPaid(order,payment,db);
  return {restaurant:order.restaurant,id:order.id,changed};
 });
 if(result.changed)publish(result.restaurant,'orders:changed',{id:result.id});
 res.json({received:true});
}
