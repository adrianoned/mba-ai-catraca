# Catraca

Venda de ingressos para eventos pequenos (shows em bar, workshops, meetups). MVP construído em
**modo agente** com Spec-Driven Development: cada feature tem spec, plano e contrato, e é avaliada
por um agente separado do implementador.

## Como rodar

Pré-requisitos: **Docker** (com Compose), **Git**. O runtime do produto roda em container
(Node.js 22), então você não precisa de Node instalado.

| Ação | Comando |
|---|---|
| Subir (build + seed, a partir de um clone limpo) | `./harness/up.sh` |
| Derrubar (encerra tudo o que a subida iniciou) | `./harness/down.sh` |
| Rodar os gates (testes automatizados) | `./harness/gates.sh` |

O `up` sobe o produto com a seed carregada, sem nenhum outro passo. O `down` para o container e
libera a porta. O `gates` roda os testes e passa na `main`.

## Endereços

| O quê | Endereço |
|---|---|
| Produto (`$WEB`) | `http://localhost:3000` |
| API de parceiros (`$API`) | `http://localhost:3000/api/partner` |

## Credenciais

Contas da seed (idempotente — a seed pode rodar de novo sem erro):

| Conta | E-mail | Senha |
|---|---|---|
| Organizador A | `organizador.a@catraca.dev` | `senha-a` |
| Organizador B | `organizador.b@catraca.dev` | `senha-b` |
| Participante | `participante@catraca.dev` | `senha-p` |

Chave da API de parceiros (cabeçalho `X-Api-Key`): **`chave-parceiro-catraca`**

## Mapa dos artefatos

| Artefato | Onde |
|---|---|
| PRD (features, grafo, waves, critérios) | [`PRD.md`](./PRD.md) |
| Plano de execução / decisões | [`PLANO.md`](./PLANO.md) |
| Estado do projeto | [`state.json`](./state.json) |
| Porta de entrada dos agentes | [`AGENTS.md`](./AGENTS.md) |
| Feature F1 — Eventos | [`features/F1-eventos/`](./features/F1-eventos/) (spec, plan, contract, reports) |
| Feature F2 — Ingressos & Vagas | [`features/F2-ingressos-vagas/`](./features/F2-ingressos-vagas/) |
| Feature F3 — Gateway | [`features/F3-gateway/`](./features/F3-gateway/) |
| Feature F4 — Contas & Acesso | [`features/F4-contas-acesso/`](./features/F4-contas-acesso/) |
| Feature F5 — Vitrine & Meus ingressos | [`features/F5-vitrine/`](./features/F5-vitrine/) |
| Feature F6 — Organizador | [`features/F6-organizador/`](./features/F6-organizador/) |
| Feature F7 — API de parceiros | [`features/F7-api-parceiros/`](./features/F7-api-parceiros/) |

### PRs da wave paralela

Wave 1 (F1 + F4) — cada feature na própria branch, PRs simultâneos:

| PR | Feature | Branch | Status |
|----|---------|--------|--------|
| [#1](https://github.com/adrianoned/mba-ai-catraca/pull/1) | F1 — Eventos | `feature/F1-eventos` | MERGED |
| [#2](https://github.com/adrianoned/mba-ai-catraca/pull/2) | F4 — Contas & Acesso | `feature/F4-contas-acesso` | MERGED |

Prova da concorrência (primeiro commit de cada PR anterior ao último commit do outro): o commit
inicial de F1 (`6af7a7f`) é anterior ao último de F4 (`4edde6b`), e o inicial de F4 (`f54244d`) é
anterior ao último de F1 (`2e108cd`).

Wave 2 (F2):

| PR | Feature | Branch | Status |
|----|---------|--------|--------|
| [#3](https://github.com/adrianoned/mba-ai-catraca/pull/3) | F2 — Ingressos & Vagas | `feature/F2-ingressos-vagas` | MERGED |

Wave 3 (F3 + F5):

| PR | Feature | Branch | Status |
|----|---------|--------|--------|
| [#4](https://github.com/adrianoned/mba-ai-catraca/pull/4) | F5 — Vitrine & Meus ingressos | `feature/F5-vitrine` | MERGED |
| [#5](https://github.com/adrianoned/mba-ai-catraca/pull/5) | F3 — Gateway | `feature/F3-gateway` | MERGED |

Wave 4 (F6 + F7):

| PR | Feature | Branch | Status |
|----|---------|--------|--------|
| [#7](https://github.com/adrianoned/mba-ai-catraca/pull/7) | F6 — Organizador | `feature/F6-organizador` | MERGED |
| [#8](https://github.com/adrianoned/mba-ai-catraca/pull/8) | F7 — API de parceiros | `feature/F7-api-parceiros` | MERGED |

Prova da concorrência (primeiro commit de cada PR anterior ao último commit do outro): o commit
inicial de F6 (`a110d4a`) é anterior ao último de F7 (`7c2f323`), e o inicial de F7 (`0db6cac`) é
anterior ao último de F6 (`dc522f1`).

## Decisões

### Stack e por quê

Node.js 22 (Fastify) + **SQLite** (`better-sqlite3`). O avaliador garante apenas Docker + Git +
Node.js LTS, então nada roda fora de container. SQLite evita um segundo serviço e, por ser
**síncrono**, dá a primitiva de concorrência do R07 de graça (o event loop do Node serializa as
escritas). Frontend server-rendered (HTML + formulários) — nenhum critério avalia design.

### Como R07 foi garantida sob concorrência

A compra é uma única transação síncrona `BEGIN IMMEDIATE`, sem `await` entre checar as vagas
(`pending` + `confirmed`) e inserir o ingresso `pending`. Como o Node é single-thread, as N compras
simultâneas serializam nessa seção crítica; a checagem + inserção são indivisíveis, então as vagas
ocupadas nunca passam da lotação. **Prova**: a rajada de 30 compras simultâneas (passo 15 do fluxo
do avaliador) resulta em exatamente 5×`202` e 25×`409`, repetida em eventos novos.

### Como a resposta assíncrona do gateway foi implementada

No ingresso `pending` gravamos `gateway_decision` (aprova/recusa pelo final do cartão) e
`gateway_responds_at` (2–5s ou 30–40s). Um poller (`setInterval`) liquida os ingressos vencidos.
Como o cancelamento do evento marca sincronamente `pending→cancelled` e `confirmed→refunded`, o
poller só age em `status === 'pending'` — uma resposta tardia do gateway é um no-op (R11).

### Como a avaliação foi isolada do implementador

Cada feature é avaliada por um agente com **contexto vazio** (outra sessão), nunca pelo que
implementou. O relatório registra data, commit avaliado, ferramenta e modelo, e o veredito de cada
item do contrato com evidência (saída de comando, resposta HTTP, screenshot). Item reprovado volta
para correção e nova avaliação. O relatório é imutável após o commit.

## Regras de entrega

- Um projeto por repositório; tudo na branch `main`.
- Os PRs da wave paralela continuam visíveis no GitHub (as branches podem ser apagadas após o merge).
