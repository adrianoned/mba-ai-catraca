import { listPublishedEvents, getEvent } from '../features/events.js';
import { createTicket, getTicket, availableSeats } from '../features/tickets.js';
import { PARTNER_API_KEY } from '../config.js';

// F7 — API de parceiros (R02, R05, R07, R08, R13). Contrato fixo, JSON, autenticado por chave.

// E-mail com formato mínimo: `algo@dominio.tld`, sem espaços/arroba repetido.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// PreHandler de auth compartilhado pelas 3 rotas (R13).
const requireApiKey = (req, reply, done) => {
  if (req.headers['x-api-key'] !== PARTNER_API_KEY) {
    reply.code(401).send({ error: 'unauthorized' });
    return; // resposta já enviada; não segue para o handler
  }
  done();
};

export function registerPartnerRoutes(app) {
  const db = app.db;

  // R02/R05 — lista publicados (não cancelados) com vagas disponíveis.
  app.get('/api/partner/events', { preHandler: requireApiKey }, async (_req, _reply) => {
    return listPublishedEvents(db).map((e) => ({
      id: e.id,
      name: e.name,
      startsAt: e.starts_at,
      priceCents: e.price_cents,
      availableSeats: availableSeats(db, e.id),
    }));
  });

  // R06/R07 — compra de 1 ingresso, validação em ordem fixa (corpo → evento → vaga).
  app.post(
    '/api/partner/events/:eventId/purchases',
    { preHandler: requireApiKey },
    async (req, reply) => {
      const body = req.body ?? {};
      const { buyerEmail, cardNumber } = body;

      // 1. Corpo inválido (F7-A3): campo ausente, e-mail malformado ou cartão ≠ 16 dígitos.
      if (typeof buyerEmail !== 'string' || !EMAIL_RE.test(buyerEmail)) {
        return reply.code(422).send({ error: 'invalid_request' });
      }
      if (typeof cardNumber !== 'string' || !/^\d{16}$/.test(cardNumber)) {
        return reply.code(422).send({ error: 'invalid_request' });
      }

      // 2. Evento inexistente, rascunho ou cancelado (F7-A3).
      const event = getEvent(db, req.params.eventId);
      if (!event || event.status !== 'published') {
        return reply.code(404).send({ error: 'event_not_available' });
      }

      // 3. Sem vaga → 409 sold_out (F7-A3); senão cria e responde 202 (F7-A2).
      let ticket;
      try {
        ticket = createTicket(db, {
          eventId: req.params.eventId,
          buyerId: null, // compra de parceiro não vincula a participante
          buyerEmail,
          cardNumber,
        });
      } catch (err) {
        if (err.code === 'SOLD_OUT') return reply.code(409).send({ error: 'sold_out' });
        throw err;
      }

      return reply.code(202).send({ ticketId: ticket.id, code: ticket.code, status: 'pending' });
    }
  );

  // R09 — consulta de ingresso de qualquer canal.
  app.get('/api/partner/tickets/:ticketId', { preHandler: requireApiKey }, async (req, reply) => {
    const ticket = getTicket(db, req.params.ticketId);
    if (!ticket) return reply.code(404).send({ error: 'ticket_not_found' });
    return {
      ticketId: ticket.id,
      code: ticket.code,
      eventId: ticket.event_id,
      status: ticket.status,
      checkedIn: ticket.checked_in === 1,
    };
  });
}
