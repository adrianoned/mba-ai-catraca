import { randomInt, randomUUID } from 'node:crypto';
import { getEvent } from './events.js';

// F2 — Ingressos & Vagas (R05, R06, R07, R08, R09).
// A reserva de vaga é atômica: `createTicket` roda checagem + inserção na mesma transação síncrona.

const nowIso = () => new Date().toISOString();

// Alfabeto sem caracteres ambíguos (0/O, 1/I removidos).
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateCode() {
  let code = '';
  for (let i = 0; i < 8; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return code;
}

// Decisão + atraso do gateway simulado pelo final do cartão. F2 agenda a resposta (grava no
// ingresso); a entrega assíncrona (poller) é de F3, que consome esta mesma função.
export function gatewayPlan(cardLast4) {
  switch (cardLast4) {
    case '0001': return { decision: 'approve', delayMs: 3000 };
    case '0002': return { decision: 'decline', delayMs: 3000 };
    case '0003': return { decision: 'approve', delayMs: 35000 };
    case '0004': return { decision: 'decline', delayMs: 35000 };
    default: return { decision: 'decline', delayMs: 3000 };
  }
}

export function occupiedSeats(db, eventId) {
  return db
    .prepare("SELECT COUNT(*) AS c FROM tickets WHERE event_id = ? AND status IN ('pending','confirmed')")
    .get(eventId).c;
}

export function availableSeats(db, eventId) {
  const event = getEvent(db, eventId);
  if (!event) throw new Error('evento não encontrado');
  if (event.status === 'cancelled') return 0; // R05
  return event.capacity - occupiedSeats(db, eventId);
}

export function getTicket(db, ticketId) {
  return db.prepare('SELECT * FROM tickets WHERE id = ?').get(ticketId) ?? null;
}

export function listTicketsByBuyer(db, buyerId) {
  return db.prepare('SELECT * FROM tickets WHERE buyer_id = ? ORDER BY created_at DESC').all(buyerId);
}

export function createTicket(db, { eventId, buyerId = null, buyerEmail = null, cardNumber }) {
  if (typeof cardNumber !== 'string' || !/^\d{16}$/.test(cardNumber)) {
    throw new Error('cartão deve ter 16 dígitos');
  }
  const event = getEvent(db, eventId);
  if (!event) throw new Error('evento não encontrado');
  if (event.status !== 'published') throw new Error('evento não disponível'); // rascunho ou cancelado

  const cardLast4 = cardNumber.slice(-4);
  const plan = gatewayPlan(cardLast4);
  const id = randomUUID();
  const now = Date.now();

  const insert = db.transaction(() => {
    // R07: checar vaga e inserir são indivisíveis — transação síncrona, sem `await` no meio.
    if (occupiedSeats(db, eventId) >= event.capacity) {
      const err = new Error('sold_out');
      err.code = 'SOLD_OUT';
      throw err;
    }
    let code = generateCode();
    for (let i = 0; i < 10 && db.prepare('SELECT 1 FROM tickets WHERE code = ?').get(code); i++) {
      code = generateCode();
    }
    db.prepare(
      `INSERT INTO tickets (id, event_id, buyer_id, buyer_email, code, status, price_cents, card_last4, gateway_decision, gateway_responds_at, created_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?)`
    ).run(
      id, eventId, buyerId, buyerEmail, code, event.price_cents, cardLast4, plan.decision,
      new Date(now + plan.delayMs).toISOString(), new Date(now).toISOString()
    );
  });
  insert();

  return getTicket(db, id);
}

export function confirmTicket(db, ticketId) {
  const ticket = getTicket(db, ticketId);
  if (!ticket) throw new Error('ticket não encontrado');
  if (ticket.status !== 'pending') return ticket; // resposta tardia não muda (R11, com F3)
  db.prepare("UPDATE tickets SET status = 'confirmed', settled_at = ? WHERE id = ?").run(nowIso(), ticketId);
  return getTicket(db, ticketId);
}

export function declineTicket(db, ticketId) {
  const ticket = getTicket(db, ticketId);
  if (!ticket) throw new Error('ticket não encontrado');
  if (ticket.status !== 'pending') return ticket; // resposta tardia não muda (R11, com F3)
  db.prepare("UPDATE tickets SET status = 'declined', settled_at = ? WHERE id = ?").run(nowIso(), ticketId);
  return getTicket(db, ticketId);
}
