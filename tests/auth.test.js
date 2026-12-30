import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { buildApp } from '../src/app.js';
import { createDb } from '../src/db.js';
import { registerParticipant, authenticate } from '../src/features/auth.js';
import { SEED } from '../src/config.js';

// Senhas de teste geradas em runtime (nada hardcoded; as credenciais da seed vêm do config).
const pw = () => randomBytes(8).toString('hex');

const json = (payload) => ({
  payload: JSON.stringify(payload),
  headers: { 'content-type': 'application/json' },
});

const buildTestApp = () => buildApp({ dbPath: ':memory:' });

async function login(app, email, password) {
  return app.inject({ method: 'POST', url: '/auth/login', ...json({ email, password }) });
}

function sessionCookie(res) {
  const c = res.cookies?.find((c) => c.name === 'catraca_session');
  return c ? `${c.name}=${c.value}` : undefined;
}

test('F4-C1: registerParticipant cria conta de participante', () => {
  const db = createDb(':memory:');
  const u = registerParticipant(db, { name: 'Ana', email: 'ana@example.com', password: pw() });
  assert.equal(u.role, 'participant');
  assert.equal(u.email, 'ana@example.com');
  db.close();
});

test('F4-C2: registerParticipant rejeita e-mail duplicado', () => {
  const db = createDb(':memory:');
  const email = 'ana@example.com';
  registerParticipant(db, { name: 'Ana', email, password: pw() });
  assert.throws(() => registerParticipant(db, { name: 'Ana 2', email, password: pw() }), /cadastrado/);
  db.close();
});

test('F4-C3: authenticate aceita credenciais da seed (organizador não se cadastra)', () => {
  const db = createDb(':memory:');
  const org = SEED.organizers[0];
  const user = authenticate(db, org.email, org.password);
  assert.ok(user);
  assert.equal(user.role, 'organizer');
  db.close();
});

test('F4-C4: authenticate rejeita senha errada', () => {
  const db = createDb(':memory:');
  const org = SEED.organizers[0];
  assert.equal(authenticate(db, org.email, pw() + 'x'), null);
  db.close();
});

test('F4-C5: POST /auth/register cria conta e abre sessão', async () => {
  const app = buildTestApp();
  const res = await app.inject({
    method: 'POST',
    url: '/auth/register',
    ...json({ name: 'Ana', email: 'ana@example.com', password: pw() }),
  });
  assert.equal(res.statusCode, 201);
  assert.ok(sessionCookie(res)?.includes('catraca_session='));
  await app.close();
});

test('F4-C6: POST /auth/login autentica participante e organizador', async () => {
  const app = buildTestApp();
  const rp = await login(app, SEED.participant.email, SEED.participant.password);
  assert.equal(rp.statusCode, 200);
  assert.ok(sessionCookie(rp)?.includes('catraca_session='));

  const ro = await login(app, SEED.organizers[0].email, SEED.organizers[0].password);
  assert.equal(ro.statusCode, 200);
  await app.close();
});

test('F4-C7: POST /auth/logout limpa o cookie (cliente volta a anônimo)', async () => {
  const app = buildTestApp();
  const res = await login(app, SEED.participant.email, SEED.participant.password);
  const cookie = sessionCookie(res);

  const before = await app.inject({ method: 'GET', url: '/auth/me', headers: { cookie } });
  assert.equal(before.json().email, SEED.participant.email);

  const logout = await app.inject({ method: 'POST', url: '/auth/logout', headers: { cookie } });
  assert.equal(logout.statusCode, 200);
  // a resposta instrui o cliente a apagar o cookie de sessão
  assert.ok(logout.cookies?.some((c) => c.name === 'catraca_session'));

  // sem o cookie, o usuário é anônimo
  const after = await app.inject({ method: 'GET', url: '/auth/me' });
  assert.equal(after.json(), null);
  await app.close();
});

test('F4-C8: requireOrganizer bloqueia participante e visitante', async () => {
  const app = buildTestApp();
  const visitor = await app.inject({ method: 'GET', url: '/auth/check/organizer' });
  assert.equal(visitor.statusCode, 401);

  const res = await login(app, SEED.participant.email, SEED.participant.password);
  const participant = await app.inject({
    method: 'GET',
    url: '/auth/check/organizer',
    headers: { cookie: sessionCookie(res) },
  });
  assert.equal(participant.statusCode, 403);
  await app.close();
});

test('F4-C9: requireParticipant bloqueia organizador e visitante', async () => {
  const app = buildTestApp();
  const visitor = await app.inject({ method: 'GET', url: '/auth/check/participant' });
  assert.equal(visitor.statusCode, 401);

  const res = await login(app, SEED.organizers[0].email, SEED.organizers[0].password);
  const organizer = await app.inject({
    method: 'GET',
    url: '/auth/check/participant',
    headers: { cookie: sessionCookie(res) },
  });
  assert.equal(organizer.statusCode, 403);
  await app.close();
});

test('F4-C10: sessão retorna userId com cookie válido e null sem cookie', async () => {
  const app = buildTestApp();
  const res = await login(app, SEED.participant.email, SEED.participant.password);
  const userId = res.json().id;

  const withCookie = await app.inject({
    method: 'GET',
    url: '/auth/me',
    headers: { cookie: sessionCookie(res) },
  });
  assert.equal(withCookie.json().id, userId);

  const withoutCookie = await app.inject({ method: 'GET', url: '/auth/me' });
  assert.equal(withoutCookie.json(), null);
  await app.close();
});
