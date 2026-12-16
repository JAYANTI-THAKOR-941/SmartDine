import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { z } from 'zod';
import { password } from '../middleware/validate.middleware.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/index.js';
try {
  const config = z.object({ email: z.string().email().transform(v => v.toLowerCase()), name: z.string().min(1).max(120), password }).parse({ email: process.env.ADMIN_EMAIL, name: process.env.ADMIN_NAME || 'SmartDine Admin', password: process.env.ADMIN_PASSWORD });
  await connectDB(); await User.init();
  if (await User.exists({ role: 'superadmin' })) throw new Error('A superadmin already exists; refusing to create another');
  await User.create({ name: config.name, email: config.email, passwordHash: await bcrypt.hash(config.password, 12), role: 'superadmin' });
  console.log('Superadmin created. Remove ADMIN_PASSWORD from your environment.');
} catch (error) {
  console.error('Admin setup failed:', error.name === 'ZodError' ? 'Invalid ADMIN_* configuration' : error.message);
  process.exitCode = 1;
} finally { await mongoose.disconnect(); }
