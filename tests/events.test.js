import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createDb } from '../src/db.js';
import {
  createEvent,
  getEvent,
  listPublishedEvents,
  updateEvent,
  publishEvent,
  cancelEvent,
} from '../src/features/events.js';

const future = (days = 30) => new Date(Date.now() + days * 86400000).toISOString();
const past = () => new Date(Date.now() - 86400000).toISOString();

function organizerId(db) {
  return db.prepare("SELECT id FROM users WHERE role = 'organizer' LIMIT 1").get().id;
}

function insertTicket(db, { eventId, status = 'confirmed' }) {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO tickets (id, event_id, code, status, price_cents, card_last4, gateway_decision, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, eventId, `CODE-${id.slice(0, 8)}`, status, 10000, '0001', 'approve', new Date().toISOString());
  return id;
}

test('F1-C1: createEvent rejeita data de início no passado', () => {
  const db = createDb(':memory:');
  assert.throws(
    () =>
      createEvent(db, {
        organizerId: organizerId(db),
        name: 'Show',
        startsAt: past(),
        location: 'Bar',
        capacity: 10,
        priceCents: 1000,
      }),
    /data futura/
  );
  db.close();
});

test('F1-C2: createEvent rejeita lotação < 1 e preço <= 0', () => {
  const db = createDb(':memory:');
  const base = { organizerId: organizerId(db), name: 'Show', startsAt: future(), location: 'Bar' };
  assert.throws(() => createEvent(db, { ...base, capacity: 0, priceCents: 1000 }), /capacity/);
  assert.throws(() => createEvent(db, { ...base, capacity: 10, priceCents: 0 }), /priceCents/);
  db.close();
});

test('F1-C3: evento nasce rascunho e não aparece na listagem publicada', () => {
  const db = createDb(':memory:');
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity: 10,
    priceCents: 1000,
  });
  assert.equal(ev.status, 'draft');
  assert.equal(listPublishedEvents(db).some((e) => e.id === ev.id), false);
  db.close();
});

test('F1-C4: publishEvent torna o evento visível na listagem publicada', () => {
  const db = createDb(':memory:');
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity: 10,
    priceCents: 1000,
  });
  publishEvent(db, ev.id);
  assert.equal(listPublishedEvents(db).some((e) => e.id === ev.id), true);
  db.close();
});

test('F1-C5: updateEvent rejeita data de início no passado', () => {
  const db = createDb(':memory:');
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity: 10,
    priceCents: 1000,
  });
  assert.throws(() => updateEvent(db, ev.id, { startsAt: past() }), /data futura/);
  db.close();
});

test('F1-C6: updateEvent rejeita reduzir lotação abaixo das vagas ocupadas e aceita aumentar', () => {
  const db = createDb(':memory:');
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity: 2,
    priceCents: 1000,
  });
  insertTicket(db, { eventId: ev.id, status: 'confirmed' });
  insertTicket(db, { eventId: ev.id, status: 'pending' });
  // ocupadas = 2; reduzir para 1 deve falhar
  assert.throws(() => updateEvent(db, ev.id, { capacity: 1 }), /vagas ocupadas/);
  // aumentar para 3 deve passar
  const updated = updateEvent(db, ev.id, { capacity: 3 });
  assert.equal(updated.capacity, 3);
  db.close();
});

test('F1-C7: updateEvent de preço é aceita e persiste o novo preço', () => {
  const db = createDb(':memory:');
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity: 10,
    priceCents: 1000,
  });
  const updated = updateEvent(db, ev.id, { priceCents: 15000 });
  assert.equal(updated.price_cents, 15000);
  db.close();
});

test('F1-C8: cancelEvent é irreversível (editar/publicar/cancelar de novo falham)', () => {
  const db = createDb(':memory:');
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity: 10,
    priceCents: 1000,
  });
  publishEvent(db, ev.id);
  cancelEvent(db, ev.id);
  assert.throws(() => updateEvent(db, ev.id, { name: 'Outro' }), /cancelado/);
  assert.throws(() => publishEvent(db, ev.id), /cancelado/);
  assert.throws(() => cancelEvent(db, ev.id), /cancelado/);
  assert.equal(listPublishedEvents(db).some((e) => e.id === ev.id), false);
  db.close();
});

test('F1-C9: cancelEvent vira confirmado→refunded e pendente→cancelled', () => {
  const db = createDb(':memory:');
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity: 10,
    priceCents: 1000,
  });
  publishEvent(db, ev.id);
  insertTicket(db, { eventId: ev.id, status: 'confirmed' });
  insertTicket(db, { eventId: ev.id, status: 'pending' });
  cancelEvent(db, ev.id);
  const statuses = db
    .prepare('SELECT status, COUNT(*) AS c FROM tickets WHERE event_id = ? GROUP BY status')
    .all(ev.id);
  const map = Object.fromEntries(statuses.map((s) => [s.status, s.c]));
  assert.equal(map.refunded, 1);
  assert.equal(map.cancelled, 1);
  db.close();
});

test('F1-C10: getEvent retorna os campos do evento', () => {
  const db = createDb(':memory:');
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity: 10,
    priceCents: 1000,
  });
  const got = getEvent(db, ev.id);
  assert.equal(got.name, 'Show');
  assert.equal(got.location, 'Bar');
  assert.equal(got.capacity, 10);
  assert.equal(got.price_cents, 1000);
  assert.equal(got.status, 'draft');
  assert.ok(got.starts_at);
  db.close();
});
