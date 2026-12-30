# F4 — Contas & Acesso · Spec

## Escopo

Identidade e autorização. Regra do brief: **R13**.

F4 provê contas de participante, sessão e as primitivas de autorização que as outras features
(features F5/F6/F7) usam para restringir acesso. Os organizadores **não** se cadastram pelo produto:
as contas vêm da seed.

## Módulos

- `src/features/auth.js` — funções puras (recebem `db` quando precisam) para contas, senhas e sessão.
- `src/routes/auth.js` — rotas HTTP de registro/login/logout.

## Funções (`src/features/auth.js`)

| Função | Efeito |
|---|---|
| `hashPassword(password)` | `scryptSync` + salt aleatório → `{ salt, hash }` |
| `verifyPassword(password, salt, hash)` | compara com `timingSafeEqual` |
| `registerParticipant(db, { name, email, password })` | cria conta `participant`; rejeita e-mail duplicado |
| `authenticate(db, email, password)` | retorna o usuário (qualquer role) ou `null` |
| `getUserById(db, id)` | retorna o usuário ou `null` |
| `createSession(reply, userId)` | grava cookie assinado (HMAC) |
| `clearSession(reply)` | apaga o cookie |
| `getSessionUserId(request)` | valida o cookie e retorna `userId` ou `null` |
| `requireUser(request)` | `userId` → usuário, senão 401 |
| `requireOrganizer(request)` | usuário com role `organizer`, senão 401/403 |
| `requireParticipant(request)` | usuário com role `participant`, senão 401/403 |

## Sessão

Cookie `catraca_session` com o `userId` assinado por HMAC-SHA256. A chave (`SESSION_SECRET`) vem de
`process.env` ou, se ausente, é gerada aleatoriamente no boot (sessões valem por processo — suficiente
para o fluxo do avaliador, que não reinicia no meio).

## Rotas (`src/routes/auth.js`, registradas em `src/app.js`)

| Rota | Efeito |
|---|---|
| `POST /auth/register` | `{name,email,password}` → cria participante, abre sessão |
| `POST /auth/login` | `{email,password}` → autentica e abre sessão |
| `POST /auth/logout` | encerra a sessão |
| `GET /auth/me` | usuário atual (ou `null`) |

## R13 — como se distribui

F4 entrega **sessão + papel**. O isolamento "cada organizador só vê/opera os próprios eventos" é
exercitado por quem consome F4 (F6), filtrando por `organizer_id`. F4 garante a barreira de
**participante/visitante não acessa a área de organizador** via `requireOrganizer`.

## Fora do escopo desta feature

Tela de login (F5/F6), regras de negócio de eventos/ingressos, listagem de eventos do organizador.
