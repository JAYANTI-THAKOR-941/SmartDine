import { model, tenant, money } from './shared.js';
export default model('Coupon',{restaurant:tenant(),code:{type:String,required:true},percent:{type:Number,required:true,min:1,max:90},minimum:money(),active:{type:Boolean,default:true},expiresAt:Date},[[{restaurant:1,code:1},{unique:true}]],'coupons');
