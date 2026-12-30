# F7 — API de parceiros · Spec

## Escopo

API externa de **contrato fixo**, JSON, autenticada por chave. Regras: **R02, R05, R07, R08, R13**.
Contraste com a vitrine (F5, server-rendered): aqui a superfície é JSON puro para sistemas externos.

## Módulo

`src/routes/partner.js` — `registerPartnerRoutes(app)`, registrado em `src/app.js`.

## Rotas

| Rota | Acesso | Efeito |
|---|---|---|
| `GET /api/partner/events` | `X-Api-Key` | lista eventos publicados e não cancelados, com `availableSeats` |
| `POST /api/partner/events/:eventId/purchases` | `X-Api-Key` | compra de 1 ingresso (nasce `pending`, ocupa vaga) |
| `GET /api/partner/tickets/:ticketId` | `X-Api-Key` | consulta um ingresso de qualquer canal |

## Auth (R13)

Toda rota exige o cabeçalho `X-Api-Key` igual a `PARTNER_API_KEY` (de `src/config.js`). Sem chave
ou com chave inválida → `401 {"error":"unauthorized"}`.

## Comportamento

- **R02** — `GET /api/partner/events` reflete exatamente `listPublishedEvents(db)` (publicados e não
  cancelados), cada item `{ id, name, startsAt, priceCents, availableSeats }`. `startsAt` vem de
  `starts_at`, `priceCents` de `price_cents`, `availableSeats` de `availableSeats(db, event.id)` (R05).
- **R06** — `POST .../purchases` cria **um** ingresso, `pending`, que **já ocupa vaga** e responde na
  hora (sem esperar o gateway): `202 { ticketId, code, status:"pending" }`. A compra de parceiro **não**
  vincula a um participante (`buyerId: null`), mas vale para lotação, painel, check-in e cancelamento
  exatamente como a da vitrine.
- **R07** — ordem de validação da compra (fixa):
  1. corpo inválido (campo ausente, e-mail malformado ou `cardNumber` ≠ 16 dígitos) → `422
     {"error":"invalid_request"}`;
  2. evento inexistente, rascunho ou cancelado → `404 {"error":"event_not_available"}`;
  3. sem vaga → `409 {"error":"sold_out"}`.
  A validação de e-mail é responsabilidade de F7; a checagem de vaga usa `createTicket` (F2), com o
  erro `SOLD_OUT` mapeado para `409`.
- **R09** — `GET /api/partner/tickets/:ticketId` retorna `{ ticketId, code, eventId, status,
  checkedIn }`, com `checkedIn` booleano (`ticket.checked_in === 1`). O ingresso pode ter vindo de
  qualquer canal (vitrine ou API). Inexistente → `404 {"error":"ticket_not_found"}`.

## Consumo (fronteiras)

- **F1** (`listPublishedEvents`, `getEvent`): listagem publicada; validação de disponibilidade.
- **F2** (`createTicket`, `getTicket`, `availableSeats`): criação/consulta de ingresso e vagas.

## Fora do escopo desta feature

Área do organizador (F6), poller do gateway (F3), compra múltipla por chamada, fuso horário.
