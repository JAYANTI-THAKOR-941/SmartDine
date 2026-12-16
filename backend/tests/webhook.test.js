import { test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { verifyWebhook } from '../controllers/webhook.controller.js';
test('webhook requires exact signed raw body',()=>{
 const secret='test-webhook-secret',body=Buffer.from('{"event":"payment.captured"}');
 const signature=crypto.createHmac('sha256',secret).update(body).digest('hex');
 assert.equal(verifyWebhook(body,signature,secret),true);
 assert.equal(verifyWebhook(Buffer.from('{"event": "payment.captured"}'),signature,secret),false);
 assert.equal(verifyWebhook(body,'invalid',secret),false);
});
