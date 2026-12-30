# F7 — API de parceiros · Plano

1. Criar `src/routes/partner.js` com `registerPartnerRoutes(app)` e o helper de auth (`X-Api-Key`).
2. Implementar `GET /api/partner/events`: `listPublishedEvents(db)` mapeado para
   `{ id, name, startsAt, priceCents, availableSeats }`.
3. Implementar `POST /api/partner/events/:eventId/purchases` com a validação em ordem
   (422 → 404 → 409) e sucesso `202 { ticketId, code, status:"pending" }`, chamando
   `createTicket(db, { eventId, buyerId: null, buyerEmail, cardNumber })` e mapeando `SOLD_OUT` → 409.
4. Implementar `GET /api/partner/tickets/:ticketId` → `{ ticketId, code, eventId, status, checkedIn }`
   (com `checkedIn` booleano) ou `404 {"error":"ticket_not_found"}`.
5. Registrar `registerPartnerRoutes(app)` em `src/app.js`.
6. Criar `tests/partner.test.js` cobrindo o contrato: auth (401), happy paths (shape exata),
   precedência de erros (422 → 404 → 409), `checkedIn` booleano, e o cross-feature F7→F2
   (ocupa vaga + `buyer_id` nulo) e F7→F1 (listagem publicada).
7. Rodar `docker-compose run --rm app node --test tests/partner.test.js` até verde.
8. Rodar `snyk_code_scan` em `src` e corrigir achados.
