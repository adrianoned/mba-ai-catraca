# F6 — Organizador · Plano

1. Criar `src/features/organizer.js` com:
   - `getTicketByCode(db, code)` (`SELECT * FROM tickets WHERE code = ?`).
   - `checkIn(db, event, code)` aplicando as mensagens de R10 na ordem definida e marcando
     `checked_in = 1` só no caso de sucesso.
   - `panel(db, eventId)` com os números de R12 (somas direto dos status de F2).
2. Criar `src/routes/organizer.js` com `registerOrganizerRoutes(app)`:
   - helpers `esc`/`page`, resolução de organizador (redirect `/login`), carga do evento com
     checagem de propriedade (404), renderização do dashboard e da página de gestão.
   - rotas `GET/POST /organizador`, `GET/POST /organizador/eventos/:id`,
     `POST .../publicar`, `POST .../cancelar`, `POST .../checkin`.
   - conversão `datetime-local → ISO` e `reais → priceCents` nos formulários.
3. Registrar `registerOrganizerRoutes(app)` em `src/app.js`.
4. Criar `tests/organizer.test.js` cobrindo o contrato (criação incl. data passada; publicar/
   cancelar/editar; mensagens de R10 na ordem; números do painel; isolamento R13).
5. Rodar `node --test tests/organizer.test.js` e garantir 100% verde.
6. Rodar `snyk_code_scan` em `src` e corrigir achados até zerar.
