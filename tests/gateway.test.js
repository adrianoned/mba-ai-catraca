import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDb } from '../src/db.js';
import { createEvent, publishEvent, cancelEvent } from '../src/features/events.js';
import { createTicket, getTicket } from '../src/features/tickets.js';
import { settleDueTickets, startGatewayPoller } from '../src/features/gateway.js';

const future = () => new Date(Date.now() + 86400000).toISOString();

function organizerId(db) {
  return db.prepare("SELECT id FROM users WHERE role = 'organizer' LIMIT 1").get().id;
}

function publishedEvent(db, capacity = 10) {
  const ev = createEvent(db, {
    organizerId: organizerId(db),
    name: 'Show',
    startsAt: future(),
    location: 'Bar',
    capacity,
    priceCents: 1000,
  });
  publishEvent(db, ev.id);
  return ev;
}

function makeDue(db, ticketId) {
  db.prepare('UPDATE tickets SET gateway_responds_at = ? WHERE id = ?').run(
    new Date(Date.now() - 1000).toISOString(),
    ticketId
  );
}

test('F3-C1: settleDueTickets aprova ingresso vencido (0001 → confirmed)', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db);
  const t = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
  makeDue(db, t.id);
  settleDueTickets(db);
  assert.equal(getTicket(db, t.id).status, 'confirmed');
  db.close();
});

test('F3-C2: settleDueTickets recusa ingresso vencido (0004 → declined)', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db);
  const t = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000004' });
  makeDue(db, t.id);
  settleDueTickets(db);
  assert.equal(getTicket(db, t.id).status, 'declined');
  db.close();
});

test('F3-C3: settleDueTickets não liquida ingresso com respond_at no futuro', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db);
  const t = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' }); // +3s
  settleDueTickets(db);
  assert.equal(getTicket(db, t.id).status, 'pending');
  db.close();
});

test('F3-C4: resposta tardia não muda status (cancelado continua cancelled)', () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db);
  const t = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
  cancelEvent(db, ev.id); // pending → cancelled
  assert.equal(getTicket(db, t.id).status, 'cancelled');
  makeDue(db, t.id);
  settleDueTickets(db);
  assert.equal(getTicket(db, t.id).status, 'cancelled'); // não foi confirmado
  db.close();
});

test('F3-C5: startGatewayPoller liquida ingressos ao longo do tempo', async () => {
  const db = createDb(':memory:');
  const ev = publishedEvent(db);
  const t = createTicket(db, { eventId: ev.id, cardNumber: '4000000000000001' });
  makeDue(db, t.id);
  const timer = startGatewayPoller(db, { intervalMs: 20 });
  await new Promise((resolve) => setTimeout(resolve, 120));
  clearInterval(timer);
  assert.equal(getTicket(db, t.id).status, 'confirmed');
  db.close();
});
