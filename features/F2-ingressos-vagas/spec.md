# F2 — Ingressos & Vagas · Spec

## Escopo

O ingresso e a contabilidade de vagas, incluindo a **reserva atômica** de vaga. Regras: **R05, R06,
R07, R08, R09**. É o coração transacional do produto (a garantia de lotação sob concorrência mora aqui).

## Módulo

`src/features/tickets.js` — funções puras que recebem a conexão `db` como primeiro argumento.

## Operações

| Função | Efeito |
|---|---|
| `createTicket(db, { eventId, buyerId?, buyerEmail?, cardNumber })` | valida evento + cartão, e em **transação atômica** reserva a vaga (insere `pending`) |
| `getTicket(db, ticketId)` | retorna o ingresso ou `null` |
| `listTicketsByBuyer(db, buyerId)` | ingressos de um comprador |
| `confirmTicket(db, ticketId)` | `pending` → `confirmed` (só se ainda `pending`) |
| `declineTicket(db, ticketId)` | `pending` → `declined` (só se ainda `pending`; libera vaga automaticamente) |
| `occupiedSeats(db, eventId)` | `pending` + `confirmed` |
| `availableSeats(db, eventId)` | `capacity` − ocupadas (zero em evento cancelado) |
| `gatewayPlan(cardLast4)` | decisão + atraso do gateway simulado pelo final do cartão |

## Modelo de dados (tabela `tickets`)

`id`, `event_id`, `buyer_id` (null p/ API), `buyer_email`, `code` (único), `status`
(`pending|confirmed|declined|cancelled|refunded`), `checked_in`, `price_cents` (snapshot),
`card_last4`, `gateway_decision`, `gateway_responds_at`, `created_at`, `settled_at`.

## Regras

- **R05** — ocupadas = `pending` + `confirmed`; disponíveis = lotação − ocupadas; evento cancelado → 0.
- **R06** — cada `createTicket` cria **um** ingresso, `pending`, que **já ocupa vaga** e retorna na
  hora (sem esperar o gateway). Snapshot do preço vigente (`event.price_cents`) no ingresso.
- **R07** — sem vaga, lança erro `SOLD_OUT`. A checagem de vaga + inserção ocorrem na **mesma
  transação síncrona** (`db.transaction`), sem `await` no meio: o event loop single-thread do Node
  serializa as escritas, então as vagas nunca passam da lotação, mesmo sob compras simultâneas.
- **R08** — `confirmTicket`/`declineTicket` só transitam a partir de `pending` (a recusa "libera" a
  vaga porque `occupiedSeats` ignora `declined`).
- **R09** — código único de 8 caracteres (alfabeto sem ambíguos), com `UNIQUE` no banco + retry.

## Gateway (fronteira com F3)

`gatewayPlan(cardLast4)` devolve `{ decision, delayMs }`:
`0001` aprova (3s), `0002` recusa (3s), `0003` aprova (35s), `0004` recusa (35s), outros recusam (3s).
`createTicket` **agenda** a resposta gravando `gateway_decision` + `gateway_responds_at`
(= `now + delayMs`). A **entrega assíncrona** (poller) é de F3, que consumirá esta função.

## Fora do escopo desta feature

Rotas de compra (vitrine F5 / API F7), poller do gateway (F3), check-in e painel (F6).
