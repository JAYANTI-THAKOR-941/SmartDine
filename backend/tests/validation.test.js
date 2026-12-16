import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schemas } from '../validators/schemas.js';
test('order rejects client prices, duplicate items and excessive quantities', () => {
  const id = '507f1f77bcf86cd799439011';
  const requestId = '550e8400-e29b-41d4-a716-446655440000';
  assert.equal(schemas.order.safeParse({ requestId, items: [{ foodItem: id, quantity: 1 }] }).success, true);
  assert.equal(schemas.order.safeParse({ requestId, items: [{ foodItem: id, quantity: 1, price: 1 }] }).success, false);
  assert.equal(schemas.order.safeParse({ requestId, items: [{ foodItem: id, quantity: 1 }, { foodItem: id, quantity: 1 }] }).success, false);
  assert.equal(schemas.order.safeParse({ requestId, items: [{ foodItem: id, quantity: 31 }] }).success, false);
});
