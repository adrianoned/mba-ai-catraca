// F6 — Organizador: check-in (R10) e painel (R12), sobre os módulos de F1/F2/F4.
// Módulo de domínio puro: recebe a conexão `db` (better-sqlite3) como primeiro argumento.

export function getTicketByCode(db, code) {
  return db.prepare('SELECT * FROM tickets WHERE code = ?').get(code) ?? null;
}

// R10 — a primeira condição verdadeira, na ordem, define a mensagem.
export function checkIn(db, event, code) {
  const ticket = getTicketByCode(db, code);
  if (!ticket || ticket.event_id !== event.id) return 'Ingresso inválido para este evento';
  if (event.status === 'cancelled') return 'Evento cancelado';
  if (ticket.status !== 'confirmed') return 'Ingresso não confirmado';
  if (ticket.checked_in) return 'Ingresso já utilizado';

  db.prepare('UPDATE tickets SET checked_in = 1 WHERE id = ?').run(ticket.id);
  return 'Entrada liberada';
}

// R12 — números do painel, somados diretamente dos status de F2.
// Receita usa o `price_cents` do ingresso (snapshot da compra), nunca o preço atual do evento.
export function panel(db, eventId) {
  return db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM tickets WHERE event_id = ? AND status = 'confirmed') AS confirmed,
         (SELECT COUNT(*) FROM tickets WHERE event_id = ? AND status = 'pending') AS pending,
         (SELECT COUNT(*) FROM tickets WHERE event_id = ? AND status = 'confirmed' AND checked_in = 1) AS checked_in,
         (SELECT COUNT(*) FROM tickets WHERE event_id = ? AND status = 'refunded') AS refunded,
         COALESCE((SELECT SUM(price_cents) FROM tickets WHERE event_id = ? AND status = 'confirmed'), 0) AS revenue_cents
      `
    )
    .get(eventId, eventId, eventId, eventId, eventId);
}
