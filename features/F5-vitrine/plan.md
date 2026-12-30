# F5 — Vitrine & Meus ingressos · Plano

1. Criar `src/routes/storefront.js` com `registerStorefrontRoutes(app)` e helpers de HTML (`esc`, `page`).
2. Implementar `GET /` (vitrine) listando eventos publicados com `availableSeats` e formulário de
   compra quando há vaga e o usuário é participante.
3. Implementar registro (`GET/POST /registrar`) e login (`GET/POST /login`) com redirect e cookie.
4. Implementar `POST /logout`.
5. Implementar `POST /eventos/:id/comprar` (participante → `createTicket` → redirect) e
   `GET /meus-ingressos` (lista evento/status/código).
6. Registrar em `src/app.js`.
7. Criar `tests/storefront.test.js` cobrindo o contrato (via `app.inject` com cookie de sessão).
8. Rodar `node --test tests/storefront.test.js`.
