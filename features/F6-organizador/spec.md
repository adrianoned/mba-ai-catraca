# F6 — Organizador (gestão, check-in e painel) · Spec

## Escopo

Superfície do organizador (server-rendered, sem build). Regras: **R04, R10, R12, R13**. Consome F1
(eventos), F2 (ingressos/vagas) e F4 (sessão/isolamento).

## Módulos

- `src/features/organizer.js` — `getTicketByCode`, `checkIn`, `panel` (lógica pura, recebe `db`).
- `src/routes/organizer.js` — `registerOrganizerRoutes(app)`, registrado em `src/app.js`.

## Rotas (todas guardadas por sessão de organizador)

| Rota | Acesso | Efeito |
|---|---|---|
| `GET /organizador` | organizador | dashboard: lista eventos do próprio organizador + formulário de criação |
| `POST /organizador/eventos` | organizador | cria evento (F1) e redireciona p/ a página de gestão; erro re-renderiza o formulário |
| `GET /organizador/eventos/:id` | organizador dono | página de gestão: editar, publicar, cancelar, check-in, painel |
| `POST /organizador/eventos/:id` | organizador dono | edita (F1); erro re-renderiza com mensagem |
| `POST /organizador/eventos/:id/publicar` | organizador dono | publica (F1) |
| `POST /organizador/eventos/:id/cancelar` | organizador dono | cancela (F1) |
| `POST /organizador/eventos/:id/checkin` | organizador dono | check-in por código (R10) |

## Auth e isolamento (R13)

- Toda rota resolve o usuário via `getSessionUserId` + `getUserById`; sem usuário ou com
  `role !== 'organizer'`, redireciona para `/login`.
- Rotas `:id` carregam o evento e, se `event.organizer_id !== user.id`, respondem **404** — o
  organizador não vê nome, números nem ingressos de evento alheio (o id na URL não conta como dado).

## Criação/edição

- `startsAt` chega como `datetime-local` e é convertido para ISO; `price` chega em REAIS e vira
  `priceCents = reais * 100`; `capacity` é inteiro ≥ 1. A validação de negócio é do F1
  (`createEvent`/`updateEvent`), que rejeita data passada e lotação < 1.

## Check-in (R10)

Primeira condição verdadeira, **nesta ordem**, define a mensagem:

1. código inexistente OU `ticket.event_id !== event.id` → `Ingresso inválido para este evento`
2. `event.status === 'cancelled'` → `Evento cancelado`
3. `ticket.status !== 'confirmed'` → `Ingresso não confirmado`
4. `ticket.checked_in` verdadeiro → `Ingresso já utilizado`
5. senão → `checked_in = 1`, mensagem `Entrada liberada`

## Painel (R12)

| Rótulo | Fórmula |
|---|---|
| Confirmados | `COUNT(*)` onde `status = 'confirmed'` (inclui quem já fez check-in) |
| Pendentes | `COUNT(*)` onde `status = 'pending'` |
| Check-ins | `COUNT(*)` onde `status = 'confirmed' AND checked_in = 1` |
| Vagas disponíveis | `availableSeats(db, event.id)` (F2) |
| Receita | `SUM(price_cents)` onde `status = 'confirmed'` (snapshot do ingresso, não o preço atual) |
| Estornados | `COUNT(*)` onde `status = 'refunded'` |

## Evento cancelado (R11)

Página de gestão de evento cancelado esconde o formulário de edição e os botões publicar/cancelar;
o campo de check-in permanece (submeter mostra `Evento cancelado`). O painel continua renderizando.

## Fora do escopo desta feature

API de parceiros (F7), poller do gateway (F3), qualidade visual, cadastro de organizador.
