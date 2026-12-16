import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canTransition } from '../services/order-state.js';
test('kitchen prepares and waiter serves in sequence', () => {
  assert.equal(canTransition('kitchen','pending','accepted'), true);
  assert.equal(canTransition('kitchen','accepted','preparing'), true);
  assert.equal(canTransition('kitchen','preparing','ready'), true);
  assert.equal(canTransition('waiter','ready','served'), true);
  assert.equal(canTransition('waiter','pending','served'), false);
  assert.equal(canTransition('kitchen','ready','served'), false);
  assert.equal(canTransition('owner','served','cancelled'), false);
});
