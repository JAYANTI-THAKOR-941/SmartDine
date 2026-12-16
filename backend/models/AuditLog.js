import { model, ref } from './shared.js';
export default model('AuditLog',{restaurant:ref('Restaurant',false),actor:ref('User'),method:String,path:String,status:Number},[[{restaurant:1,createdAt:-1},{}]],'auditlogs');
