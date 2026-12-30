# F4 — Contas & Acesso · Contrato

Contrato exercitado pelo avaliador (agente separado do implementador). Itens verificáveis por
**comando** (`node --test`) e por **resposta HTTP** (`app.inject`, no container).

## Pré-requisitos de ambiente

- Repositório clonado; dependências instaladas (ambiente padrão do projeto via `./harness/up.sh`).
- A seed (2 organizadores + 1 participante) já está carregada pelo `createDb`.

## Itens verificáveis

| ID | Item | Comando / observação | Critério PRD |
|----|------|----------------------|--------------|
| F4-C1 | `registerParticipant` cria conta com nome, e-mail e senha (role `participant`) | teste registra e lê no banco | F4-A1 (R13) |
| F4-C2 | `registerParticipant` rejeita e-mail duplicado | teste registra duas vezes | F4-A1 (R13) |
| F4-C3 | Organizador **não** se cadastra pelo produto; `authenticate` aceita as credenciais da seed | teste autentica `organizador.a@catraca.dev` | F4-A1 (R13) |
| F4-C4 | `authenticate` aceita senha correta e rejeita senha errada | teste com senha certa/errada | F4-A1 (R13) |
| F4-C5 | `POST /auth/register` cria conta e abre sessão (cookie `catraca_session`) | `app.inject` + `set-cookie` | F4-A1 (R13) |
| F4-C6 | `POST /auth/login` autentica (participante e organizador) e abre sessão | `app.inject` | F4-A1 (R13) |
| F4-C7 | `POST /auth/logout` encerra a sessão | `app.inject` + cookie | F4-A1 (R13) |
| F4-C8 | `requireOrganizer` bloqueia participante e visitante | teste/rota de guarda → 401/403 | F4-A2/F4-A3 (R13) |
| F4-C9 | `requireParticipant` bloqueia organizador e visitante | teste/rota de guarda → 401/403 | F4-A3 (R13) |
| F4-C10 | `getSessionUserId` retorna `null` sem cookie e o `userId` com cookie válido | teste de sessão | F4-A2 (R13) |

## Observações

- O critério cross-feature F6→F4 ("um organizador só vê os próprios eventos, pela lista e pelo URL
  direto") é exercitado no contrato de F6, quando a área do organizador se encontrar com F4.
- As rotas de guarda usadas em C8/C9 são rotas de teste expostas apenas nos testes (não afetam o
  produto).
