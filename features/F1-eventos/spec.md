# F1 — Eventos · Spec

## Escopo

O agregado **Evento** e seu ciclo de vida. Regras do brief: **R01, R02, R03, R11**.

F1 é um módulo de **domínio puro** (sem HTTP). As superfícies que expõem o evento (vitrine, área do
organizador, API de parceiros) consomem este módulo em waves posteriores.

## Módulo

`src/features/events.js` — funções puras que recebem a conexão `db` (better-sqlite3) como primeiro
argumento e operam a tabela `events`.

## Operações

| Função | Efeito |
|---|---|
| `createEvent(db, { organizerId, name, startsAt, location, capacity, priceCents })` | valida R01 e cria em `draft` |
| `getEvent(db, eventId)` | retorna o evento ou `null` |
| `getEventsByOrganizer(db, organizerId)` | eventos do organizador |
| `listPublishedEvents(db)` | eventos `published` e não cancelados |
| `updateEvent(db, eventId, { name?, startsAt?, location?, capacity?, priceCents? })` | valida R01/R03 e atualiza |
| `publishEvent(db, eventId)` | `draft` → `published` |
| `cancelEvent(db, eventId)` | `published` → `cancelled` (irreversível), vira os ingressos |

## Modelo de dados (tabela `events`, já criada na fundação)

`id`, `organizer_id`, `name`, `starts_at` (ISO 8601), `location`, `capacity` (INT ≥ 1),
`price_cents` (INT > 0), `status` (`draft|published|cancelled`), `cancelled_at`, `created_at`,
`updated_at`.

## Validações

- **R01** — `name` e `location` não vazios; `startsAt` interpretável como data **futura**; `capacity`
  inteiro ≥ 1; `priceCents` inteiro > 0. Vale na criação e na edição.
- **R02** — todo evento nasce `draft`; `listPublishedEvents` retorna apenas `status = 'published'`.
- **R03** — ao editar, reduzir `capacity` para um valor menor que as vagas ocupadas
  (`tickets` `pending` + `confirmed` do evento) é **rejeitado**; aumentar é aceito. Mudança de preço
  é sempre aceita (o preço vigente é gravado como snapshot no ingresso, em F2).
- **R11** — cancelar só vale para evento `published`; é irreversível (não edita, não publica, não
  cancela de novo); ao cancelar, na **mesma transação**, ingressos `confirmed` → `refunded` e
  `pending` → `cancelled`, e `cancelled_at` é preenchido.

## Transações e concorrência

Todas as escritas usam `db.transaction(...)` (better-sqlite3 síncrono). A contagem de vagas ocupadas
e a atualização de lotação ocorrem dentro da mesma transação, sem `await` no meio.

## Fora do escopo desta feature

Rotas HTTP do organizador (F6), vitrine (F5), API de parceiros (F7), criação de ingresso (F2) e
liquidação do gateway (F3).
