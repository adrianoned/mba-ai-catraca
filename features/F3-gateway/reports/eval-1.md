# Relatório de avaliação — F3 Gateway

- Data: 2026-12-30 10:51 -03
- Commit avaliado: d64961836079d5fa58a412748cbf27fe2a47a70a
- Ferramenta: Claude Code
- Modelo: Claude Sonnet

## Veredito por item do contrato

| Item | Veredito | Evidência |
|------|----------|-----------|
| F3-C1 | PASS | `ok 1 - F3-C1: settleDueTickets aprova ingresso vencido (0001 → confirmed)` |
| F3-C2 | PASS | `ok 2 - F3-C2: settleDueTickets recusa ingresso vencido (0004 → declined)` |
| F3-C3 | PASS | `ok 3 - F3-C3: settleDueTickets não liquida ingresso com respond_at no futuro` |
| F3-C4 | PASS | `ok 4 - F3-C4: resposta tardia não muda status (cancelado continua cancelled)` |
| F3-C5 | PASS | `ok 5 - F3-C5: startGatewayPoller liquida ingressos ao longo do tempo` |

## Resumo

- Itens aprovados: 5/5
- Veredito geral: APROVADO

## Evidência bruta

```
TAP version 13
# Subtest: F3-C1: settleDueTickets aprova ingresso vencido (0001 → confirmed)
ok 1 - F3-C1: settleDueTickets aprova ingresso vencido (0001 → confirmed)
  ---
  duration_ms: 100.572924
  type: 'test'
  ...
# Subtest: F3-C2: settleDueTickets recusa ingresso vencido (0004 → declined)
ok 2 - F3-C2: settleDueTickets recusa ingresso vencido (0004 → declined)
  ---
  duration_ms: 72.443575
  type: 'test'
  ...
# Subtest: F3-C3: settleDueTickets não liquida ingresso com respond_at no futuro
ok 3 - F3-C3: settleDueTickets não liquida ingresso com respond_at no futuro
  ---
  duration_ms: 71.421068
  type: 'test'
  ...
# Subtest: F3-C4: resposta tardia não muda status (cancelado continua cancelled)
ok 4 - F3-C4: resposta tardia não muda status (cancelado continua cancelled)
  ---
  duration_ms: 71.57786
  type: 'test'
  ...
# Subtest: F3-C5: startGatewayPoller liquida ingressos ao longo do tempo
ok 5 - F3-C5: startGatewayPoller liquida ingressos ao longo do tempo
  ---
  duration_ms: 191.332729
  type: 'test'
  ...
1..5
# tests 5
# suites 0
# pass 5
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 564.615653
```
