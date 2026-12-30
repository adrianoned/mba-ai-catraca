import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';
import { createDb } from '../src/db.js';
import { createEvent, publishEvent, cancelEvent } from '../src/features/events.js';
import { SEED } from '../src/config.js';

const future = () => new Date(Date.now() + 86400000).toISOString();

const form = (obj) => ({
  payload: new URLSearchParams(obj).toString(),
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
});

function sessionCookie(res) {
  const c = res.cookies?.find((c) => c.name === 'catraca_session');
  return c ? `${c.name}=${c.value}` : undefined;
}

function organizerId(db) {
  return db.prepare("SELECT id FROM users WHERE role = 'organizer' LIMIT 1").get().id;
}

function publishedEvent(db, { name = 'Show', capacity = 5 } = {}) {
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name,
    startsAt: future(),
    location: 'Bar',
    capacity,
    priceCents: 10000,
  });
  publishEvent(db, ev.id);
  return ev;
}

async function loginParticipant(app) {
  const res = await app.inject({
    method: 'POST',
    url: '/login',
    ...form({ email: SEED.participant.email, password: SEED.participant.password }),
  });
  return sessionCookie(res);
}

test('F5-C1: vitrine lista eventos publicados e não lista rascunho/cancelado', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const pub = publishedEvent(db, { name: 'Evento Publicado' });
  createEvent(db, { organizerId: organizerId(db), name: 'Rascunho', startsAt: future(), location: 'Bar', capacity: 5, priceCents: 1000 });
  const canc = publishedEvent(db, { name: 'Vai Cancelar' });
  cancelEvent(db, canc.id);

  const res = await app.inject({ method: 'GET', url: '/' });
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /Evento Publicado/);
  assert.doesNotMatch(res.body, /Rascunho/);
  assert.doesNotMatch(res.body, /Vai Cancelar/);
  await app.close();
});

test('F5-C2: vitrine é pública (visitante sem login acessa)', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  publishedEvent(db);
  const res = await app.inject({ method: 'GET', url: '/' });
  assert.equal(res.statusCode, 200);
  await app.close();
});

test('F5-C3: participante compra e o ingresso pending aparece em "Meus ingressos"', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const ev = publishedEvent(db);
  const cookie = await loginParticipant(app);

  const buy = await app.inject({
    method: 'POST',
    url: `/eventos/${ev.id}/comprar`,
    ...form({ cardNumber: '4000000000000001' }),
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
  });
  assert.equal(buy.statusCode, 302);

  const mine = await app.inject({ method: 'GET', url: '/meus-ingressos', headers: { cookie } });
  assert.equal(mine.statusCode, 200);
  assert.match(mine.body, /pending/);
  await app.close();
});

test('F5-C4: "Meus ingressos" mostra evento, status e código', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const ev = publishedEvent(db, { name: 'Evento X' });
  const cookie = await loginParticipant(app);

  await app.inject({ method: 'POST', url: `/eventos/${ev.id}/comprar`, ...form({ cardNumber: '4000000000000001' }), headers: { 'content-type': 'application/x-www-form-urlencoded', cookie } });
  const mine = await app.inject({ method: 'GET', url: '/meus-ingressos', headers: { cookie } });

  assert.match(mine.body, /Evento X/);
  assert.match(mine.body, /pending/);
  assert.match(mine.body, /código:/); // o código de 8 caracteres está presente
  await app.close();
});

test('F5-C5: sem vaga, a vitrine exibe "Ingressos esgotados"', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const ev = publishedEvent(db, { capacity: 1 });
  const cookie = await loginParticipant(app);
  await app.inject({ method: 'POST', url: `/eventos/${ev.id}/comprar`, ...form({ cardNumber: '4000000000000001' }), headers: { 'content-type': 'application/x-www-form-urlencoded', cookie } });

  const res = await app.inject({ method: 'GET', url: '/' });
  assert.match(res.body, /Ingressos esgotados/);
  await app.close();
});

test('F5-C6: visitante não acessa "Meus ingressos" (redirecionado para login)', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const res = await app.inject({ method: 'GET', url: '/meus-ingressos' });
  assert.equal(res.statusCode, 302);
  assert.equal(res.headers.location, '/login');
  await app.close();
});

test('F5-C7: registro via interface cria conta e abre sessão', async () => {
  const db = createDb(':memory:');
  const app = buildApp({ db });
  const res = await app.inject({
    method: 'POST',
    url: '/registrar',
    ...form({ name: 'Nova', email: 'nova@example.com', password: 'senha-nova' }),
  });
  assert.equal(res.statusCode, 302);
  assert.ok(sessionCookie(res)?.includes('catraca_session='));
  await app.close();
});
