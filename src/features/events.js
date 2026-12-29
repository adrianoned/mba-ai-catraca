import { randomUUID } from 'node:crypto';

// F1 — Eventos: agregado de evento e ciclo de vida (R01, R02, R03, R11).
// Módulo de domínio puro: recebe a conexão `db` (better-sqlite3) como primeiro argumento.

const nowIso = () => new Date().toISOString();

function isFuture(startsAt) {
  const t = Date.parse(startsAt);
  return !Number.isNaN(t) && t > Date.now();
}

// Vagas ocupadas = ingressos pendentes + confirmados (R05). Usado pela validação de lotação (R03).
function occupiedSeats(db, eventId) {
  const row = db
    .prepare("SELECT COUNT(*) AS c FROM tickets WHERE event_id = ? AND status IN ('pending','confirmed')")
    .get(eventId);
  return row.c;
}

function validate({ name, location, startsAt, capacity, priceCents }) {
  if (typeof name !== 'string' || !name.trim()) throw new Error('name é obrigatório');
  if (typeof location !== 'string' || !location.trim()) throw new Error('location é obrigatório');
  if (!isFuture(startsAt)) throw new Error('startsAt deve ser uma data futura');
  if (!Number.isInteger(capacity) || capacity < 1) throw new Error('capacity deve ser inteiro >= 1');
  if (!Number.isInteger(priceCents) || priceCents <= 0) throw new Error('priceCents deve ser inteiro > 0');
}

export function createEvent(db, { organizerId, name, startsAt, location, capacity, priceCents }) {
  validate({ name, location, startsAt, capacity, priceCents });

  const id = randomUUID();
  const now = nowIso();
  db.prepare(
    `INSERT INTO events (id, organizer_id, name, starts_at, location, capacity, price_cents, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?)`
  ).run(id, organizerId, name.trim(), startsAt, location.trim(), capacity, priceCents, now, now);

  return getEvent(db, id);
}

export function getEvent(db, eventId) {
  return db.prepare('SELECT * FROM events WHERE id = ?').get(eventId) ?? null;
}

export function getEventsByOrganizer(db, organizerId) {
  return db
    .prepare('SELECT * FROM events WHERE organizer_id = ? ORDER BY created_at DESC')
    .all(organizerId);
}

export function listPublishedEvents(db) {
  return db.prepare("SELECT * FROM events WHERE status = 'published' ORDER BY starts_at ASC").all();
}

export function updateEvent(db, eventId, fields) {
  const event = getEvent(db, eventId);
  if (!event) throw new Error('evento não encontrado');
  if (event.status === 'cancelled') throw new Error('evento cancelado não pode ser editado');

  const next = {
    name: fields.name !== undefined ? fields.name : event.name,
    location: fields.location !== undefined ? fields.location : event.location,
    startsAt: fields.startsAt !== undefined ? fields.startsAt : event.starts_at,
    capacity: fields.capacity !== undefined ? fields.capacity : event.capacity,
    priceCents: fields.priceCents !== undefined ? fields.priceCents : event.price_cents,
  };
  validate(next);

  // R03: a lotação nunca pode ficar menor que as vagas ocupadas.
  if (next.capacity < occupiedSeats(db, eventId)) {
    throw new Error('lotação não pode ficar menor que as vagas ocupadas');
  }

  db.prepare(
    'UPDATE events SET name = ?, starts_at = ?, location = ?, capacity = ?, price_cents = ?, updated_at = ? WHERE id = ?'
  ).run(next.name.trim(), next.startsAt, next.location.trim(), next.capacity, next.priceCents, nowIso(), eventId);

  return getEvent(db, eventId);
}

export function publishEvent(db, eventId) {
  const event = getEvent(db, eventId);
  if (!event) throw new Error('evento não encontrado');
  if (event.status === 'cancelled') throw new Error('evento cancelado não pode ser publicado');
  if (event.status === 'published') return event; // idempotente

  db.prepare("UPDATE events SET status = 'published', updated_at = ? WHERE id = ?").run(nowIso(), eventId);
  return getEvent(db, eventId);
}

export function cancelEvent(db, eventId) {
  const event = getEvent(db, eventId);
  if (!event) throw new Error('evento não encontrado');
  if (event.status === 'cancelled') throw new Error('evento já cancelado');
  if (event.status !== 'published') throw new Error('apenas evento publicado pode ser cancelado');

  const now = nowIso();
  const tx = db.transaction(() => {
    db.prepare("UPDATE events SET status = 'cancelled', cancelled_at = ?, updated_at = ? WHERE id = ?").run(
      now, now, eventId
    );
    // R11: confirmado → estornado; pendente → cancelado. Como a resposta tardia do gateway (F3)
    // só age em status='pending', esses ingressos não mudam depois.
    db.prepare("UPDATE tickets SET status = 'refunded' WHERE event_id = ? AND status = 'confirmed'").run(eventId);
    db.prepare("UPDATE tickets SET status = 'cancelled' WHERE event_id = ? AND status = 'pending'").run(eventId);
  });
  tx();

  return getEvent(db, eventId);
}
