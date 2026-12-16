import bcrypt from 'bcryptjs';
import { User,PasswordReset } from '../models/index.js';
import { randomToken,digest } from '../utils/security.js';
import { HttpError } from '../utils/errors.js';
import { transaction } from '../services/transactions.js';
import { mailConfigured,sendMail } from '../services/mail.js';
export async function forgot(req,res){
 if(!mailConfigured()||!process.env.PASSWORD_RESET_URL)throw new HttpError(503,'Password reset email is not configured');
 const user=await User.findOne({email:req.body.email,active:true});
 if(user&&!user.email.endsWith('.test')){
  const token=randomToken();
  await PasswordReset.create({user:user._id,tokenHash:digest(token),expiresAt:new Date(Date.now()+15*60000)});
  const url=new URL(process.env.PASSWORD_RESET_URL);url.hash='token='+token;
  void sendMail(user.email,'SmartDine password reset','Use this link within 15 minutes: '+url.href+'\nIgnore this email if you did not request it.').catch(()=>console.error('Password reset delivery failed'));
 }
 res.json({message:'If an eligible account exists, a reset email will be sent.'});
}
export async function reset(req,res){
 const passwordHash=await bcrypt.hash(req.body.password,12);
 await transaction(async db=>{
  const record=await PasswordReset.findOneAndDelete({tokenHash:digest(req.body.token),expiresAt:{$gt:new Date()}},{session:db});
  if(!record)throw new HttpError(400,'Reset link invalid or expired');
  const result=await User.updateOne({_id:record.user,active:true},{$set:{passwordHash,passwordChangedAt:new Date()}},{session:db});
  if(!result.modifiedCount)throw new HttpError(400,'Reset link invalid or expired');
  await PasswordReset.deleteMany({user:record.user},{session:db});
 });
 res.json({message:'Password reset. Sign in with your new password.'});
}
