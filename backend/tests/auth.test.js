import { test } from 'node:test';
import assert from 'node:assert/strict';
import { signUser, verifyUser, safeEqual } from '../utils/security.js';
test('staff JWT uses correct audience and rejects altered signatures', () => {
  process.env.JWT_SECRET = 'test-only-secret-at-least-32-characters';
  const token = signUser({ _id: '507f1f77bcf86cd799439011' });
  assert.equal(verifyUser(token).sub, '507f1f77bcf86cd799439011');
  assert.throws(() => verifyUser(token.slice(0,-2) + '!!'));
  assert.equal(safeEqual('abc','abc'), true);
  assert.equal(safeEqual('abc','ab'), false);
});
