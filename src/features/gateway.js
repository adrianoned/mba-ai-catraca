import { getTicket, confirmTicket, declineTicket } from './tickets.js';

// F3 — Gateway: liquidação assíncrona simulada (R08, R11).
// F2 agenda a resposta (gateway_decision + gateway_responds_at); este módulo entrega.

export function settleDueTickets(db) {
  const now = new Date().toISOString();
  const due = db
    .prepare(
      "SELECT id FROM tickets WHERE status = 'pending' AND gateway_responds_at IS NOT NULL AND gateway_responds_at <= ?"
    )
    .all(now);

  for (const { id } of due) {
    const ticket = getTicket(db, id);
    if (!ticket || ticket.status !== 'pending') continue; // R11: resposta tardia não muda status
    if (ticket.gateway_decision === 'approve') confirmTicket(db, id);
    else declineTicket(db, id);
  }

  return due.length;
}

export function startGatewayPoller(db, { intervalMs = 250 } = {}) {
  const timer = setInterval(() => settleDueTickets(db), intervalMs);
  timer.unref?.(); // o servidor (não o timer) mantém o processo vivo
  return timer;
}
