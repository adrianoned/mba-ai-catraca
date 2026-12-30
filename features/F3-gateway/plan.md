# F3 — Gateway · Plano

1. Criar `src/features/gateway.js` com `settleDueTickets` e `startGatewayPoller`.
2. `settleDueTickets`: selecionar `pending` com `gateway_responds_at <= now`; para cada, se ainda
   `pending`, aplicar `approve→confirmTicket` / `decline→declineTicket`.
3. `startGatewayPoller`: `setInterval` + `unref()`.
4. Iniciar o poller em `src/index.js` (não em `buildApp`).
5. Criar `tests/gateway.test.js` cobrindo o contrato.
6. Rodar `node --test tests/gateway.test.js`.
