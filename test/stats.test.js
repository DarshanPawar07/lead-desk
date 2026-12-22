import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { startTestServer } from './helpers.js';

test('a second copy of the API reports the same "leads today"', async () => {
  const t = await startTestServer();
  await t.request('/api/leads', { method: 'POST', body: { name: 'A', email: 'a@mail.example', message: 'Hi' } });

  const server = createApp({ db: t.db }).listen(0); // like another Lambda copy
  await new Promise((resolve) => server.once('listening', resolve));
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api/stats`);
  const stats = await res.json();
  server.close();
  await t.close();

  assert.equal(stats.leadsToday, 1);
});