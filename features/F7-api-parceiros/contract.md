# F7 — API de parceiros · Contrato

Contrato exercitado pelo avaliador (agente separado do implementador). Itens verificáveis por
**comando** (`node --test`) e por **resposta HTTP** (`app.inject`).

## Pré-requisitos de ambiente

- Repositório clonado; ambiente padrão (Docker + Compose, `docker-compose` nesta máquina).
- F1 e F2 já na `main` (fornecem eventos e ingressos/vagas).
- Chave de parceiro: `PARTNER_API_KEY` (de `src/config.js`, documentada no README).

## Itens verificáveis

| ID | Item | Comando / observação | Critério PRD |
|----|------|----------------------|--------------|
| F7-C1 | Sem `X-Api-Key` → `401 {"error":"unauthorized"}` nas 3 rotas | `app.inject` sem o cabeçalho | F7-A5 (R13) |
| F7-C2 | `X-Api-Key` inválida → `401 {"error":"unauthorized"}` nas 3 rotas | `app.inject` com chave errada | F7-A5 (R13) |
| F7-C3 | `GET /api/partner/events` lista publicados (não rascunho/cancelado) com `{ id, name, startsAt, priceCents, availableSeats }` | assert na lista JSON | F7-A1 (R02/R05) + F7→F1 |
| F7-C4 | `POST .../purchases` → `202 { ticketId, code, status:"pending" }` com shape exata | assert no JSON | F7-A2 (R06) |
| F7-C5 | `GET /api/partner/tickets/:id` → `{ ticketId, code, eventId, status, checkedIn }`, `checkedIn` booleano | ticket com `checked_in` 0 e 1 | F7-A4 (R09) |
| F7-C6 | Compra via API ocupa vaga (`availableSeats` cai) e grava `buyer_id` nulo | assert no banco | F7-A2 (R06) + F7→F2 |
| F7-C7 | `GET /api/partner/tickets/:id` retorna ingresso de qualquer canal (inclusive com `buyer_id`) | ticket criado com `buyerId` | F7-A4 (R09) |
| F7-C8 | Corpo inválido (campo ausente, e-mail malformado, cartão ≠ 16 dígitos) → `422 {"error":"invalid_request"}` | `app.inject` com bodies inválidos | F7-A3 (R07) |
| F7-C9 | Evento inexistente/rascunho/cancelado → `404 {"error":"event_not_available"}` | `app.inject` com `eventId` inválido | F7-A3 (R07) |
| F7-C10 | Sem vaga → `409 {"error":"sold_out"}` | evento lotado | F7-A3 (R07) |
| F7-C11 | Precedência dos erros: 422 antes de 404 antes de 409 | bodies/eventos combinados | F7-A3 (R07) |
| F7-C12 | `GET /api/partner/tickets/:id` inexistente → `404 {"error":"ticket_not_found"}` | `app.inject` | F7-A4 (R09) |

## Observações

- O critério cross-feature F7→F1 (a listagem reflete os publicados/não cancelados de F1 com
  `availableSeats` correto) é coberto por F7-C3.
- O critério cross-feature F7→F2 (compra pela API ocupa vaga e vale como a da vitrine) é coberto por
  F7-C6 (vaga + `buyer_id` nulo) e F7-C7 (ingresso de qualquer canal).
- A confirmação assíncrona do gateway (F3) está fora do escopo: aqui a compra responde `pending` na
  hora, sem esperar o gateway.
