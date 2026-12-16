import crypto from 'node:crypto';
import PDFDocument from 'pdfkit';
import { Coupon, Invoice, Order, OrderItem, Restaurant, Payment, AuditLog } from '../models/index.js';
import { HttpError,requireValue } from '../utils/errors.js';
import { limit } from '../middleware/validate.middleware.js';
export async function coupons(req,res){res.json(await Coupon.find({restaurant:req.tenant}).sort({createdAt:-1}).limit(limit(req)));}
export async function createCoupon(req,res){res.status(201).json(await Coupon.create({...req.body,restaurant:req.tenant}));}
export async function updateCoupon(req,res){res.json(requireValue(await Coupon.findOneAndUpdate({_id:req.params.id,restaurant:req.tenant},req.body,{new:true,runValidators:true}),404,'Coupon not found'));}
export async function imageSignature(req,res){
 const {CLOUDINARY_CLOUD_NAME:cloud,CLOUDINARY_API_KEY:key,CLOUDINARY_API_SECRET:secret}=process.env;
 if(!cloud||!key||!secret)throw new HttpError(503,'Image upload is not configured');
 const timestamp=Math.floor(Date.now()/1000),folder='smartdine/'+req.tenant;
 const signature=crypto.createHash('sha1').update('folder='+folder+'&timestamp='+timestamp+secret).digest('hex');
 res.json({cloud,key,timestamp,folder,signature});
}
export async function receipt(req,res){
 const filter=req.tenant?{_id:req.params.id,restaurant:req.tenant}:{_id:req.params.id,session:req.session._id};
 const order=requireValue(await Order.findOne(filter),404,'Order not found');
 const invoice=requireValue(await Invoice.findOne({order:order._id,restaurant:order.restaurant}),404,'Receipt not found');
 const [items,restaurant,payment]=await Promise.all([OrderItem.find({order:order._id,restaurant:order.restaurant}),Restaurant.findById(order.restaurant),Payment.findOne({order:order._id,status:'paid'})]);
 if(!payment)throw new HttpError(409,'Payment not recorded');
 const fmt=n=>'INR '+(n/100).toFixed(2);
 const doc=new PDFDocument({margin:48,size:'A4'});
 res.setHeader('Content-Type','application/pdf');res.setHeader('Content-Disposition','attachment; filename="smartdine-receipt.pdf"');doc.pipe(res);
 doc.fontSize(24).fillColor('#17382c').text(restaurant?.name||'SmartDine');doc.moveDown(.5).fontSize(13).fillColor('#222222').text('PAYMENT RECEIPT (not a GST tax invoice)');
 doc.fontSize(10).text(invoice.number).text(new Date(invoice.issuedAt).toISOString());doc.moveDown();
 for(const item of items)doc.text(item.quantity+' x '+item.name+'   '+fmt(item.total));
 doc.moveDown().text('Subtotal: '+fmt(order.subtotal??order.total)).text('Discount: '+fmt(order.discount||0)).fontSize(15).text('Paid: '+fmt(invoice.total)).fontSize(10).text('Method: '+payment.method);doc.end();
}
export async function report(req,res){
 const start=new Date(String(req.query.start||'')),end=new Date(String(req.query.end||''));
 if(!Number.isFinite(+start)||!Number.isFinite(+end)||end<=start||end-start>367*86400000)throw new HttpError(400,'Choose a valid date range of up to 366 days');
 const rows=await Payment.aggregate([{$match:{restaurant:req.tenant,status:'paid',$or:[{paidAt:{$gte:start,$lt:end}},{paidAt:{$exists:false},updatedAt:{$gte:start,$lt:end}}]}},{$group:{_id:{$dateToString:{format:'%Y-%m-%d',date:{$ifNull:['$paidAt','$updatedAt']},timezone:'Asia/Kolkata'}},revenue:{$sum:'$amount'},payments:{$sum:1}}},{$sort:{_id:1}}]);
 res.json({timezone:'Asia/Kolkata',rows,total:rows.reduce((n,r)=>n+r.revenue,0)});
}
export async function audit(req,res){res.json(await AuditLog.find({restaurant:req.tenant}).sort({createdAt:-1}).limit(limit(req)));}
