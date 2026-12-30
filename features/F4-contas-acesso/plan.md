# F4 — Contas & Acesso · Plano

1. Criar `src/features/auth.js`: `hashPassword`/`verifyPassword` (scrypt + `timingSafeEqual`).
2. Implementar `registerParticipant` (role `participant`, rejeitar e-mail duplicado).
3. Implementar `authenticate` (qualquer role) e `getUserById`.
4. Implementar sessão: `SESSION_SECRET` (env ou aleatório), cookie HMAC, `createSession`,
   `clearSession`, `getSessionUserId`.
5. Implementar `requireUser`/`requireOrganizer`/`requireParticipant` (status 401/403 com corpo JSON).
6. Criar `src/routes/auth.js`: `registerAuthRoutes(app)` com as 4 rotas.
7. Registrar em `src/app.js` (`registerAuthRoutes(app)`).
8. Criar `tests/auth.test.js` cobrindo o contrato (ver `contract.md`).
9. Rodar `node --test tests/auth.test.js` e garantir 100% verde.
