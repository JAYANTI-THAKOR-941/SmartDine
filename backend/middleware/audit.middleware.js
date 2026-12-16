import { AuditLog } from '../models/index.js';
export function auditMutations(req,res,next){
 if(!['POST','PUT','PATCH','DELETE'].includes(req.method))return next();
 const path=req.path;
 res.once('finish',()=>{if(req.user&&res.statusCode<500){AuditLog.create({actor:req.user._id,restaurant:req.user.restaurant,method:req.method,path,status:res.statusCode}).catch(()=>console.error('Audit write failed'));}});
 next();
}
