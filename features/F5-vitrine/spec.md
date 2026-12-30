# F5 — Vitrine & Meus ingressos · Spec

## Escopo

Superfície do participante e do visitante (server-rendered, sem build). Regras: **R06, R09, R13**.

## Módulo

`src/routes/storefront.js` — `registerStorefrontRoutes(app)`, registrado em `src/app.js`.

## Rotas

| Rota | Acesso | Efeito |
|---|---|---|
| `GET /` | público | vitrine: eventos publicados, com formulário de compra (participante) ou "Ingressos esgotados" |
| `GET/POST /registrar` | público | formulário e criação de conta de participante (usa F4) |
| `GET/POST /login` | público | formulário e autenticação (usa F4) |
| `POST /logout` | público | encerra a sessão |
| `POST /eventos/:id/comprar` | participante | cria ingresso (F2) e redireciona p/ "Meus ingressos" |
| `GET /meus-ingressos` | participante | lista os ingressos do participante (evento, status, código) |

## Comportamento

- **R02** — a vitrine lista apenas eventos `published` (não rascunho/cancelado).
- **R06** — comprar cria um ingresso `pending` (ocupa vaga) e responde na hora; o participante é
  redirecionado para "Meus ingressos", onde vê o ingresso `pending` (e, ao recarregar após o
  gateway — F3 —, `confirmed`).
- **R07** — sem vaga, a vitrine exibe **"Ingressos esgotados"**.
- **R09** — "Meus ingressos" mostra evento, status e código de cada ingresso.
- **R13** — vitrine é pública; compra e "Meus ingressos" exigem participante logado (visitante é
  redirecionado para `/login`).

## Auth

Usa as funções de F4 (`getSessionUserId`, `getUserById`, `registerParticipant`, `authenticate`,
`createSession`, `clearSession`). Não duplica lógica de senha/sessão.

## Fora do escopo desta feature

Área do organizador (F6), API de parceiros (F7), poller do gateway (F3), qualidade visual.
