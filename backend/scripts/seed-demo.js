import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import QRCode from 'qrcode';
import { mkdir,writeFile } from 'node:fs/promises';
import { connectDB } from '../config/db.js';
import { Restaurant,Branch,Table,User } from '../models/index.js';
import { randomToken,digest } from '../utils/security.js';
try{
 await connectDB();
 const restaurant=await Restaurant.findOne({slug:'smartdine-demo'});
 if(!restaurant)throw Error('Provisioned demo restaurant not found.');
 const branch=await Branch.findOne({restaurant:restaurant._id,name:'Main Branch'});
 if(!branch)throw Error('Demo branch missing');
 const dir='demo-output';await mkdir(dir,{recursive:true,mode:0o700});
 if(process.argv.includes('--rotate-qr')){
  for(const table of await Table.find({restaurant:restaurant._id,branch:branch._id})){
   if(!/^[0-9]{1,5}$/.test(table.number))continue;
   const token=randomToken(),url=new URL('/menu',process.env.PUBLIC_MENU_URL||'http://localhost:5173');url.hash='qr='+token;
   await Table.updateOne({_id:table._id},{$set:{qrHash:digest(token)}});
   await QRCode.toFile(dir+'/table-'+table.number+'.png',url.href);
  }
  console.log('QR codes rotated and written to '+dir);
 }
 if(process.argv.includes('--reset-demo-passwords')){
  const output=[];
  for(const role of ['superadmin','owner','manager','kitchen','waiter','cashier']){
   const email=(role==='superadmin'?'admin':role)+'@smartdine.test';
   const filter={email,role,...(role==='superadmin'?{restaurant:{$exists:false}}:{restaurant:restaurant._id})};
   if(!await User.exists(filter))continue;
   const password=randomToken();await User.updateOne(filter,{$set:{passwordHash:await bcrypt.hash(password,12),passwordChangedAt:new Date()}});
   output.push(email+' '+password);
  }
  await writeFile(dir+'/credentials.txt',output.join('\n')+'\n',{mode:0o600});console.log('Temporary passwords written to '+dir+'/credentials.txt');
 }
 if(!process.argv.includes('--rotate-qr')&&!process.argv.includes('--reset-demo-passwords'))console.log('Use --rotate-qr or --reset-demo-passwords explicitly.');
}catch(e){console.error(e.message);process.exitCode=1;}finally{await mongoose.disconnect();}
