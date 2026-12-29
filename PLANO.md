# Plano de execução — Catraca

> Registro do plano aprovado antes da implementação. Documenta as decisões estruturais
> e a ordem de execução. O estado real das features vive em `state.json`; este arquivo
> é a memória das decisões de arquitetura, não o tracking.

Repositório: **https://github.com/adrianoned/mba-ai-catraca**

## Decisões já tomadas

| Decisão | Escolha |
|---|---|
| Stack | Node.js 22+ (Fastify) + `better-sqlite3` (arquivo único) |
| Frontend | Server-rendered (HTML + formulários), sem build |
| Banco | SQLite via `better-sqlite3`, transações `BEGIN IMMEDIATE` |
| Modo padrão | Gateway de pagamento **simulado** (final do cartão), sem chave real |
| Orquestração | Um único serviço em Docker |
| Repositório | Público no GitHub, PRs por branch na main |

## 1. Divisão em features (7)

| ID | Feature | Regras | Provê | Consome |
|----|---------|--------|-------|---------|
| F1 | **Eventos** | R01, R02, R03, R04, R11 | Ciclo de vida do evento (draft → publicar → cancelar, editar) | — |
| F2 | **Ingressos & Vagas** | R05, R06, R07, R08, R09 | Ticket (código, status, snapshot de preço, checkedIn) + vagas + reserva atômica | F1 |
| F3 | **Gateway** | R08, R11 | Liquidação assíncrona pelo final do cartão; resposta tardia não sobrescreve | F2 |
| F4 | **Contas & Acesso** | R13 | Conta de participante, sessão, isolamento de organizador | — |
| F5 | **Vitrine & Meus ingressos** | R06, R09, R13 | Vitrine + compra + "Meus ingressos" | F1, F2, F4 |
| F6 | **Organizador (gestão/check-in/painel)** | R04, R10, R12, R13 | Página de gestão, check-in, painel | F1, F2, F4 |
| F7 | **API de parceiros** | R02, R05, R07, R08 | Contrato fixo de 3 rotas + `X-Api-Key` | F1, F2 |

**Resolução do ciclo evento↔vagas**: R03 "lotação nunca < vagas ocupadas" é **cross-feature F1×F2**.
O `editar evento` (F6) consulta `F2.vagasOcupadas` antes de deixar F1 reduzir a lotação.
O "preço vigente por compra" (R03) é snapshot do preço gravado no ticket no momento da compra (F2).

## 2. Grafo de dependências

```
F1 ──┬─► F2 ──► F3
     │
F4 ──┼─► F5 (vitrine)
     └─► F6 (organizador)
F2 ──┴─► F7 (api parceiros)
```

## 3. Waves

- **Wave 1 (paralela — wave de prova)**: `F1` + `F4` (sem dependências; ambas tocam o bootstrap do
  servidor → conflito de merge natural). Cada uma na própria branch, PRs simultâneos.
- **Wave 2**: `F2` (depende de F1).
- **Wave 3 (paralela)**: `F3` + `F5`.
- **Wave 4 (paralela)**: `F6` + `F7`.

## 4. Decisões técnicas críticas

- **R07 (concorrência)**: a compra (checar vagas → inserir ingresso `pending`) roda em transação
  síncrona `BEGIN IMMEDIATE`, **sem `await` no meio**. Node é single-thread, então as N compras
  simultâneas serializam; checagem + inserção são indivisíveis. **Prova**: rajada do passo 15
  (30 `curl -P 30` → exatamente 5×202 + 25×409) repetida em eventos novos.
- **Gateway assíncrono**: no ingresso `pending` gravamos `gatewayDecision` + `gatewayRespondsAt`
  (2–5s ou 30–40s pelo final do cartão). Um poller (`setInterval ~250ms`) liquida os vencidos.
  Como o cancelamento marca sincronamente `pending→cancelled` e `confirmed→refunded`, o poller
  só age em `status==='pending'` → resposta tardia é no-op (R11).
- **Cancelamento (R11)**: síncrono e imediato (bem dentro dos 10s), irreversível.
- **Auth (R13/F4)**: sessão em cookie, hash de senha com `scrypt` (`node:crypto`). Seed cria
  organizador A, organizador B e participante + chave de parceiro fixa documentada no README.

## 5. Estrutura do repositório

```
catraca/
  README.md · AGENTS.md · CLAUDE.md · PRD.md · PLANO.md
  docker-compose.yml · Dockerfile
  harness/          → up.sh, down.sh, gates.sh
  state.json        → estado por feature
  features/F1-eventos/        → spec.md, plan.md, contract.md, reports/
  features/F2-ingressos-vagas/ (idem)
  features/F3-gateway/         (idem)
  features/F4-contas-acesso/   (idem)
  features/F5-vitrine/         (idem)
  features/F6-organizador/     (idem)
  features/F7-api-parceiros/   (idem)
  src/              → o app (Node + SQLite)
  tests/
```

- **`up`** = `docker compose up -d --build` (migra + seed idempotente na subida).
- **`down`** = `docker compose down`.
- **`gates`** = testes (unit + integração + rajada de concorrência).
- Harness **auto-detecta** `docker compose` vs `docker-compose` (Colima local usa o segundo).

## 6. Execução em modo agente

Para cada feature: (1) **implementador** (subagente) escreve o código na branch; (2) **avaliador**
(subagente de contexto vazio, nunca o implementador) exercita o contrato e escreve o relatório
(data/commit/ferramenta/modelo/veredito/evidência). Reprovou → volta ao implementador → re-avalia.
Waves paralelas = agentes em branches simultâneas → PRs → squash-merge na main. Ao final, roda-se o
**Fluxo do avaliador inteiro** num clone limpo. `snyk_code_scan` roda no código novo gerado.

## 7. Ordem de entrega

1. **Fundação**: scaffold + PRD + AGENTS.md + harness + app skeleton + seed + README + state.json
   (fase atual) — validação local de `up`/`down`/`gates`.
2. **Wave 1 (paralela)**: F1 + F4 — implementar, avaliar, PRs.
3. **Wave 2**: F2 — implementar, avaliar, PR.
4. **Wave 3 (paralela)**: F3 + F5 — implementar, avaliar, PRs.
5. **Wave 4 (paralela)**: F6 + F7 — implementar, avaliar, PRs.
6. **Fechamento**: Fluxo do avaliador completo num clone limpo, `state.json` 100% concluído,
   README final.
