import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('listing leads does not run extra queries for each lead', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  for (let i = 0; i < 50; i++) {
    t.db.exec("INSERT INTO leads (name, email, message, owner_id) VALUES ('A', 'a@mail.example', 'Hi', 1)");
  }
  let queries = 0;
  const prepare = t.db.prepare.bind(t.db);
  t.db.prepare = (sql) => {
    queries += 1;
    return prepare(sql);
  };

  const res = await t.request('/api/leads', { userId: 1 });
  await t.close();

  assert.equal(res.body.length, 50);
  assert.equal(queries, 2); // one for the user, one for the list
});