import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { runDigest } from '../server/lib/digest.js';

process.env.TZ = 'UTC'; // like Lambda; on an IST laptop the bug is hidden

test('summary includes a lead received just after midnight IST', async () => {
  const db = openDb();
  migrate(db);
  // 19:00 UTC on 9 March is 00:30 IST on 10 March
  db.exec("INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@mail.example', 'Hi', '2026-03-09T19:00:00.000Z')");

  const result = await runDigest(db, { send: async () => {} }, new Date('2026-03-11T09:00:00+05:30'));

  assert.equal(result.count, 1);
});