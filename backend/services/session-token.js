import crypto from 'node:crypto';
import { secret } from '../utils/security.js';
export function diningToken(sessionId) { return crypto.createHmac('sha256', secret()).update('dining-session:' + sessionId).digest('hex'); }
