import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';
import { createDb, seed } from '../src/db.js';

test('healthz responde 200', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const res = await app.inject({ method: 'GET', url: '/healthz' });
  assert.equal(res.statusCode, 200);
  await app.close();
});

test('seed cria 2 organizadores e 1 participante', () => {
  const db = createDb(':memory:');
  const orgs = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'organizer'").get().c;
  const parts = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'participant'").get().c;
  assert.equal(orgs, 2);
  assert.equal(parts, 1);
  db.close();
});

test('seed é idempotente (roda de novo sem erro e sem duplicar)', () => {
  const db = createDb(':memory:');
  seed(db);
  const total = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  assert.equal(total, 3);
  db.close();
});
