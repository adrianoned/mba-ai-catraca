import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildApp } from '../src/app.js';
import { createEvent, publishEvent, cancelEvent } from '../src/features/events.js';
import { createTicket, availableSeats } from '../src/features/tickets.js';
import { PARTNER_API_KEY } from '../src/config.js';

const future = () => new Date(Date.now() + 86400000).toISOString();

// Header de auth (por padrão a chave correta).
const key = (extra = {}) => ({ 'x-api-key': PARTNER_API_KEY, ...extra });

const get = (url, headers = key()) => ({ method: 'GET', url, headers });

const post = (url, body, headers = key({ 'content-type': 'application/json' })) => ({
  method: 'POST',
  url,
  payload: JSON.stringify(body),
  headers,
});

function organizerId(db) {
  return db.prepare("SELECT id FROM users WHERE role = 'organizer' LIMIT 1").get().id;
}

function publishedEvent(db, { name = 'Show', capacity = 5, priceCents = 10000 } = {}) {
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name,
    startsAt: future(),
    location: 'Bar',
    capacity,
    priceCents,
  });
  publishEvent(db, ev.id);
  return ev;
}

const VALID_BODY = { buyerEmail: 'parceiro@example.com', cardNumber: '4000000000000001' };

// --- Auth (R13 / F7-A5) ---

test('F7-C1: sem X-Api-Key → 401 unauthorized nas 3 rotas', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db);

  const cases = [
    { method: 'GET', url: '/api/partner/events' },
    {
      method: 'POST',
      url: `/api/partner/events/${ev.id}/purchases`,
      payload: JSON.stringify(VALID_BODY),
      headers: { 'content-type': 'application/json' },
    },
    { method: 'GET', url: '/api/partner/tickets/nao-existe' },
  ];
  for (const c of cases) {
    const res = await app.inject(c);
    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.json(), { error: 'unauthorized' });
  }
  await app.close();
});

test('F7-C2: X-Api-Key inválida → 401 unauthorized nas 3 rotas', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db);

  const cases = [
    { method: 'GET', url: '/api/partner/events', headers: { 'x-api-key': 'chave-errada' } },
    {
      method: 'POST',
      url: `/api/partner/events/${ev.id}/purchases`,
      payload: JSON.stringify(VALID_BODY),
      headers: { 'content-type': 'application/json', 'x-api-key': 'chave-errada' },
    },
    { method: 'GET', url: '/api/partner/tickets/nao-existe', headers: { 'x-api-key': 'chave-errada' } },
  ];
  for (const c of cases) {
    const res = await app.inject(c);
    assert.equal(res.statusCode, 401);
    assert.deepEqual(res.json(), { error: 'unauthorized' });
  }
  await app.close();
});

// --- Happy paths (shape exata) ---

test('F7-C3: GET /api/partner/events lista publicados com availableSeats (shape exata)', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const pub = publishedEvent(db, { name: 'Evento A', capacity: 3, priceCents: 12345 });
  // rascunho e cancelado não aparecem
  createEvent(db, { organizerId: organizerId(db), name: 'Rascunho', startsAt: future(), location: 'Bar', capacity: 5, priceCents: 1000 });
  const canc = publishedEvent(db, { name: 'Cancelado', capacity: 5 });
  cancelEvent(db, canc.id);

  const res = await app.inject(get('/api/partner/events'));
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.length, 1);
  assert.deepEqual(body[0], {
    id: pub.id,
    name: 'Evento A',
    startsAt: pub.starts_at,
    priceCents: 12345,
    availableSeats: 3,
  });
  await app.close();
});

test('F7-C4: POST compra → 202 com ticketId, code e status pending (shape exata)', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db, { capacity: 5 });

  const res = await app.inject(post(`/api/partner/events/${ev.id}/purchases`, VALID_BODY));
  assert.equal(res.statusCode, 202);
  const body = res.json();
  assert.equal(typeof body.ticketId, 'string');
  assert.match(body.code, /^[A-Z2-9]{8}$/);
  assert.equal(body.status, 'pending');
  assert.deepEqual(Object.keys(body).sort(), ['code', 'status', 'ticketId']);
  await app.close();
});

test('F7-C5: GET ticket → shape exata e checkedIn booleano', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db);
  const t = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });

  let res = await app.inject(get(`/api/partner/tickets/${t.id}`));
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), {
    ticketId: t.id,
    code: t.code,
    eventId: ev.id,
    status: 'pending',
    checkedIn: false,
  });

  db.prepare('UPDATE tickets SET checked_in = 1 WHERE id = ?').run(t.id);
  res = await app.inject(get(`/api/partner/tickets/${t.id}`));
  assert.equal(res.statusCode, 200);
  assert.equal(res.json().checkedIn, true);
  await app.close();
});

// --- Cross-feature F7→F2 (R06) ---

test('F7-C6: compra via API ocupa vaga e grava buyer_id nulo', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db, { capacity: 2 });
  assert.equal(availableSeats(db, ev.id), 2);

  const res = await app.inject(post(`/api/partner/events/${ev.id}/purchases`, VALID_BODY));
  assert.equal(res.statusCode, 202);
  const { ticketId } = res.json();
  assert.equal(availableSeats(db, ev.id), 1);

  const row = db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticketId);
  assert.equal(row.buyer_id, null);
  assert.equal(row.status, 'pending');
  await app.close();
});

test('F7-C7: GET ticket funciona para ingresso de qualquer canal (com buyer_id)', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db);
  const buyer = db.prepare("SELECT id FROM users WHERE role = 'participant' LIMIT 1").get().id;
  const t = createTicket(db, { eventId: ev.id, buyerId: buyer, buyerEmail: 'participante@catraca.dev', cardNumber: '4000000000000001' });

  const res = await app.inject(get(`/api/partner/tickets/${t.id}`));
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.eventId, ev.id);
  assert.equal(body.status, 'pending');
  assert.equal(body.checkedIn, false);
  await app.close();
});

// --- Erros da compra, na ordem (R07 / F7-A3) ---

test('F7-C8: corpo inválido → 422 invalid_request', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db);

  const badBodies = [
    { buyerEmail: 'a@b.com' }, // cardNumber ausente
    { cardNumber: '4000000000000001' }, // buyerEmail ausente
    { buyerEmail: 'nao-email', cardNumber: '4000000000000001' }, // e-mail malformado
    { buyerEmail: 'a@b.com', cardNumber: '1234' }, // cartão curto
    { buyerEmail: 'a@b.com', cardNumber: '40000000000000011' }, // 17 dígitos
    { buyerEmail: 'a@b.com', cardNumber: '400000000000000x' }, // não-numérico
  ];
  for (const body of badBodies) {
    const res = await app.inject(post(`/api/partner/events/${ev.id}/purchases`, body));
    assert.equal(res.statusCode, 422);
    assert.deepEqual(res.json(), { error: 'invalid_request' });
  }
  await app.close();
});

test('F7-C9: evento inexistente/rascunho/cancelado → 404 event_not_available', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const draft = createEvent(db, { organizerId: organizerId(db), name: 'Rascunho', startsAt: future(), location: 'Bar', capacity: 5, priceCents: 1000 });
  const canc = publishedEvent(db, { name: 'Cancelado' });
  cancelEvent(db, canc.id);

  for (const id of [draft.id, canc.id, 'nao-existe']) {
    const res = await app.inject(post(`/api/partner/events/${id}/purchases`, VALID_BODY));
    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.json(), { error: 'event_not_available' });
  }
  await app.close();
});

test('F7-C10: sem vaga → 409 sold_out', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db, { capacity: 1 });
  createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' }); // ocupa a única vaga

  const res = await app.inject(post(`/api/partner/events/${ev.id}/purchases`, VALID_BODY));
  assert.equal(res.statusCode, 409);
  assert.deepEqual(res.json(), { error: 'sold_out' });
  await app.close();
});

test('F7-C11: precedência dos erros (422 → 404 → 409)', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db, { capacity: 1 });
  createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' }); // lota o evento

  // corpo inválido + evento lotado → 422 (corpo checado antes da vaga)
  let res = await app.inject(post(`/api/partner/events/${ev.id}/purchases`, { buyerEmail: 'a@b.com', cardNumber: 'x' }));
  assert.equal(res.statusCode, 422);

  // corpo inválido + evento inexistente → 422 (corpo antes do evento)
  res = await app.inject(post('/api/partner/events/nao-existe/purchases', { buyerEmail: 'a@b.com', cardNumber: 'x' }));
  assert.equal(res.statusCode, 422);

  // corpo válido + evento inexistente → 404 (evento antes da vaga)
  res = await app.inject(post('/api/partner/events/nao-existe/purchases', VALID_BODY));
  assert.equal(res.statusCode, 404);

  // corpo válido + evento publicado lotado → 409
  res = await app.inject(post(`/api/partner/events/${ev.id}/purchases`, VALID_BODY));
  assert.equal(res.statusCode, 409);

  await app.close();
});

// --- GET ticket inexistente (R09 / F7-A4) ---

test('F7-C12: GET ticket inexistente → 404 ticket_not_found', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const res = await app.inject(get('/api/partner/tickets/nao-existe'));
  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.json(), { error: 'ticket_not_found' });
  await app.close();
});
