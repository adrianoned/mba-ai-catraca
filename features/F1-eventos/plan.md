# F1 — Eventos · Plano

1. Criar `src/features/events.js` com os helpers de validação e as 7 operações listadas na spec.
2. Implementar `createEvent`: validar campos, inserir `draft` com `randomUUID()`, `created_at`/`updated_at`.
3. Implementar `getEvent`, `getEventsByOrganizer`, `listPublishedEvents` (query simples).
4. Implementar `updateEvent`: rejeitar evento `cancelled`; validar data futura (R01); validar
   lotação × vagas ocupadas (R03); atualizar campos e `updated_at`.
5. Implementar `publishEvent`: rejeitar `cancelled`; `draft` → `published`.
6. Implementar `cancelEvent`: rejeitar se não `published`; em transação, marcar `cancelled` +
   `cancelled_at`, virar ingressos `confirmed→refunded` e `pending→cancelled`.
7. Criar `tests/events.test.js` cobrindo o contrato (ver `contract.md`).
8. Rodar `node --test tests/events.test.js` e garantir 100% verde.
