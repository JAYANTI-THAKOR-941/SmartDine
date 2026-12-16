import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { HttpError } from '../utils/errors.js';
export async function changePassword(req,res){
 const user=await User.findById(req.user._id).select('+passwordHash');
 if(!user||!(await bcrypt.compare(req.body.currentPassword,user.passwordHash)))throw new HttpError(400,'Current password is incorrect');
 const passwordHash=await bcrypt.hash(req.body.password,12);
 const result=await User.updateOne({_id:user._id,passwordHash:user.passwordHash},{$set:{passwordHash,passwordChangedAt:new Date()}});
 if(!result.modifiedCount)throw new HttpError(409,'Password changed; try again');
 res.json({message:'Password changed. Sign in again.'});
}
