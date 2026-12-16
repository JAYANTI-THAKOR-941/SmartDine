import { model, ref } from './shared.js';
export default model('PasswordReset',{user:ref('User'),tokenHash:{type:String,required:true,select:false},expiresAt:{type:Date,required:true}},[[{tokenHash:1},{unique:true}],[{expiresAt:1},{expireAfterSeconds:0}]],'passwordresets');
