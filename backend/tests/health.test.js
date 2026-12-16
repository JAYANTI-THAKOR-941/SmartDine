import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../app.js';

test('health reports database unavailable before connection; unknown routes return 404', async () => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    const response = await fetch(base + '/api/health');
    assert.equal(response.status, 503);
    assert.equal((await response.json()).database, 'disconnected');
    assert.equal((await fetch(base + '/api/unknown')).status, 404);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
