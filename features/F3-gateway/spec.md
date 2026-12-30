# F3 — Gateway · Spec

## Escopo

A **entrega assíncrona** da resposta do gateway simulado. Regras: **R08, R11**.

F2 já agenda a resposta (grava `gateway_decision` e `gateway_responds_at` no ingresso `pending`).
F3 entrega essa resposta: um poller liquida os ingressos vencidos, respeitando que uma resposta
tardia (após o cancelamento do evento) não muda o status.

## Módulo

`src/features/gateway.js`.

| Função | Efeito |
|---|---|
| `settleDueTickets(db)` | liquida os ingressos `pending` com `gateway_responds_at <= now` (aprova/recusa) |
| `startGatewayPoller(db, { intervalMs })` | inicia `setInterval` que chama `settleDueTickets` |

## Regras

- **R08** — `gateway_decision === 'approve'` → `confirmTicket`; `'decline'` → `declineTicket`.
- **R11** — a resposta tardia não muda status: `settleDueTickets` só considera ingressos ainda
  `pending` (e `confirmTicket`/`declineTicket` de F2 também só transitam a partir de `pending`).
  Como `cancelEvent` já moveu `pending→cancelled`, um ingresso cancelado jamais é ressuscitado.

## Integração

O poller é iniciado no entrypoint (`src/index.js`), não em `buildApp`, para que os testes não tenham
background settlement. `intervalMs` padrão 250ms (dentro da tolerância de "até 10 segundos" do R11).

## Fora do escopo desta feature

Decisão/atraso por cartão (F2 `gatewayPlan`), rotas de compra (F5/F7), cancelamento (F1).
