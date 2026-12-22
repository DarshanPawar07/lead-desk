import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a sales manager cannot see or change Accounts leads', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  t.db.exec("INSERT INTO leads (id, name, email, message, team) VALUES (1, 'A', 'a@mail.example', 'Hi', 'accounts')");

  const list = await t.request('/api/leads', { userId: 2 });
  const one = await t.request('/api/leads/1', { userId: 2 });
  const note = await t.request('/api/leads/1/notes', { method: 'POST', userId: 2, body: { text: 'x' } });
  await t.close();

  assert.equal(list.body.length, 0);
  assert.equal(one.status, 404);
  assert.equal(note.status, 404);
});