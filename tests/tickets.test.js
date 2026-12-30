import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createDb } from '../src/db.js';
import { buildApp } from '../src/app.js';
import { createEvent, publishEvent, updateEvent, cancelEvent } from '../src/features/events.js';
import {
  createTicket,
  getTicket,
  occupiedSeats,
  availableSeats,
  confirmTicket,
  declineTicket,
} from '../src/features/tickets.js';

const future = () => new Date(Date.now() + 86400000).toISOString();

function organizerId(db) {
  return db.prepare("SELECT id FROM users WHERE role = 'organizer' LIMIT 1").get().id;
}

function publishedEvent(db, capacity = 5, priceCents = 1000) {
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity,
    priceCents,
  });
  publishEvent(db, ev.id);
  return ev;
}

// Fixture: insere ingresso em estado arbitrário (para testar contabilidade, não a criação).
function seedTicket(db, { eventId, status = 'pending', priceCents = 1000 }) {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO tickets (id, event_id, code, status, price_cents, card_last4, gateway_decision, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, eventId, `CODE-${id.slice(0, 8)}`, status, priceCents, '0001', 'approve', new Date().toISOString());
  return id;
}

test('F2-C1: ocupadas = pending+confirmed; disponíveis = lotação − ocupadas; cancelado = 0', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db, 3);
  seedTicket(db, { eventId: ev.id, status: 'confirmed' });
  seedTicket(db, { eventId: ev.id, status: 'pending' });
  seedTicket(db, { eventId: ev.id, status: 'declined' }); // não conta
  assert.equal(occupiedSeats(db, ev.id), 2);
  assert.equal(availableSeats(db, ev.id), 1);
  cancelEvent(db, ev.id);
  assert.equal(availableSeats(db, ev.id), 0);
  db.close();
});

test('F2-C2: createTicket cria ingresso pending que ocupa vaga imediatamente', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db, 5);
  const t = createTicket(db, { eventId: ev.id, buyerEmail: 'a@b.com', cardNumber: '4000000000000001' });
  assert.equal(t.status, 'pending');
  assert.equal(occupiedSeats(db, ev.id), 1);
  assert.equal(availableSeats(db, ev.id), 4);
  db.close();
});

test('F2-C3: cada createTicket = exatamente 1 ingresso', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db, 5);
  createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
  const count = db.prepare('SELECT COUNT(*) AS c FROM tickets WHERE event_id = ?').get(ev.id).c;
  assert.equal(count, 1);
  db.close();
});

test('F2-C4: createTicket sem vaga lança SOLD_OUT', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db, 1);
  createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
  assert.throws(
    () => createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' }),
    (err) => err.code === 'SOLD_OUT'
  );
  db.close();
});

test('F2-C5: 30 compras simultâneas sobre lotação 5 → exatamente 5 OK e 25 sold_out', async () => {
  const app = buildApp({ dbPath: ':memory:' });
  const db = app.db;
  const ev = publishedEvent(db, 5);

  app.post('/test/purchase', async (req, reply) => {
    try {
      const t = createTicket(db, { eventId: ev.id, buyerEmail: req.body.buyerEmail, cardNumber: req.body.cardNumber });
      return reply.code(201).send({ ticketId: t.id, status: t.status });
    } catch (err) {
      if (err.code === 'SOLD_OUT') return reply.code(409).send({ error: 'sold_out' });
      throw err;
    }
  });

  const requests = Array.from({ length: 30 }, (_, i) =>
    app.inject({
      method: 'POST',
      url: '/test/purchase',
      payload: JSON.stringify({ buyerEmail: `carga${i}@example.com`, cardNumber: '4000000000000001' }),
      headers: { 'content-type': 'application/json' },
    })
  );
  const results = await Promise.all(requests);
  const ok = results.filter((r) => r.statusCode === 201).length;
  const soldOut = results.filter((r) => r.statusCode === 409).length;
  assert.equal(ok, 5);
  assert.equal(soldOut, 25);
  assert.equal(occupiedSeats(db, ev.id), 5);
  await app.close();
});

test('F2-C6: confirmTicket → confirmed; declineTicket → declined e libera a vaga', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db, 2);
  const a = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
  const b = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000002' });
  assert.equal(availableSeats(db, ev.id), 0);

  confirmTicket(db, a.id);
  assert.equal(getTicket(db, a.id).status, 'confirmed');

  declineTicket(db, b.id);
  assert.equal(getTicket(db, b.id).status, 'declined');
  assert.equal(occupiedSeats(db, ev.id), 1); // a vaga de b foi liberada
  assert.equal(availableSeats(db, ev.id), 1);
  db.close();
});

test('F2-C7: códigos de ingresso únicos e com 8 caracteres', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db, 100);
  const codes = new Set();
  for (let i = 0; i < 50; i++) {
    const t = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
    assert.equal(t.code.length, 8);
    codes.add(t.code);
  }
  assert.equal(codes.size, 50);
  db.close();
});

test('F2-C8: createTicket em evento rascunho ou cancelado lança erro', () => {
  const db = createDb(':memory:');
  const draft = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Rascunho',
    startsAt: future(),
    location: 'Bar',
    capacity: 5,
    priceCents: 1000,
  });
  assert.throws(() => createTicket(db, { eventId: draft.id, cardNumber: '4000000000000001' }), /não disponível/);

  const ev = publishedEvent(db, 5);
  cancelEvent(db, ev.id);
  assert.throws(() => createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' }), /não disponível/);
  db.close();
});

test('F2-C9: createTicket grava o preço vigente (snapshot) no ingresso', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db, 5, 10000);
  const t1 = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
  assert.equal(t1.price_cents, 10000);

  updateEvent(db, ev.id, { priceCents: 15000 });
  const t2 = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
  assert.equal(t2.price_cents, 15000);
  db.close();
});
