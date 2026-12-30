# F2 — Ingressos & Vagas · Plano

1. Criar `src/features/tickets.js` com `generateCode` e `gatewayPlan`.
2. Implementar `createTicket`: validar evento (existe, `published`), cartão (16 dígitos), e em
   `db.transaction` checar `occupiedSeats` vs `capacity` e inserir `pending` (com snapshot de preço,
   `card_last4`, `gateway_decision`, `gateway_responds_at`).
3. Implementar `getTicket`, `listTicketsByBuyer`, `occupiedSeats`, `availableSeats`.
4. Implementar `confirmTicket`/`declineTicket` (só a partir de `pending`).
5. Criar `tests/tickets.test.js` cobrindo o contrato, incluindo a **rajada de concorrência**
   (30 compras simultâneas sobre lotação 5 → exatamente 5 OK e 25 `sold_out`) via `app.inject`.
6. Rodar `node --test tests/tickets.test.js` e garantir 100% verde.
