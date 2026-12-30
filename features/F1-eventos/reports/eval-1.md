# Relatório de avaliação — F1 Eventos

- Data: 2026-12-30 08:41 -03
- Commit avaliado: 607be1f647931dbce328d36a98ae0ee98d6ecc00
- Ferramenta: Claude Code
- Modelo: Claude Sonnet

## Veredito por item do contrato

| Item | Veredito | Evidência |
|------|----------|-----------|
| F1-C1 | PASS | `ok 1 - F1-C1: createEvent rejeita data de início no passado` |
| F1-C2 | PASS | `ok 2 - F1-C2: createEvent rejeita lotação < 1 e preço <= 0` |
| F1-C3 | PASS | `ok 3 - F1-C3: evento nasce rascunho e não aparece na listagem publicada` |
| F1-C4 | PASS | `ok 4 - F1-C4: publishEvent torna o evento visível na listagem publicada` |
| F1-C5 | PASS | `ok 5 - F1-C5: updateEvent rejeita data de início no passado` |
| F1-C6 | PASS | `ok 6 - F1-C6: updateEvent rejeita reduzir lotação abaixo das vagas ocupadas e aceita aumentar` |
| F1-C7 | PASS | `ok 7 - F1-C7: updateEvent de preço é aceita e persiste o novo preço` |
| F1-C8 | PASS | `ok 8 - F1-C8: cancelEvent é irreversível (editar/publicar/cancelar de novo falham)` |
| F1-C9 | PASS | `ok 9 - F1-C9: cancelEvent vira confirmado→refunded e pendente→cancelled` |
| F1-C10 | PASS | `ok 10 - F1-C10: getEvent retorna os campos do evento` |

## Resumo

- Itens aprovados: 10/10
- Veredito geral: APROVADO

## Evidência bruta

```
TAP version 13
# Subtest: F1-C1: createEvent rejeita data de início no passado
ok 1 - F1-C1: createEvent rejeita data de início no passado
  ---
  duration_ms: 575.396936
  type: 'test'
  ...
# Subtest: F1-C2: createEvent rejeita lotação < 1 e preço <= 0
ok 2 - F1-C2: createEvent rejeita lotação < 1 e preço <= 0
  ---
  duration_ms: 310.160573
  type: 'test'
  ...
# Subtest: F1-C3: evento nasce rascunho e não aparece na listagem publicada
ok 3 - F1-C3: evento nasce rascunho e não aparece na listagem publicada
  ---
  duration_ms: 213.040945
  type: 'test'
  ...
# Subtest: F1-C4: publishEvent torna o evento visível na listagem publicada
ok 4 - F1-C4: publishEvent torna o evento visível na listagem publicada
  ---
  duration_ms: 211.483187
  type: 'test'
  ...
# Subtest: F1-C5: updateEvent rejeita data de início no passado
ok 5 - F1-C5: updateEvent rejeita data de início no passado
  ---
  duration_ms: 230.850503
  type: 'test'
  ...
# Subtest: F1-C6: updateEvent rejeita reduzir lotação abaixo das vagas ocupadas e aceita aumentar
ok 6 - F1-C6: updateEvent rejeita reduzir lotação abaixo das vagas ocupadas e aceita aumentar
  ---
  duration_ms: 226.958231
  type: 'test'
  ...
# Subtest: F1-C7: updateEvent de preço é aceita e persiste o novo preço
ok 7 - F1-C7: updateEvent de preço é aceita e persiste o novo preço
  ---
  duration_ms: 212.122315
  type: 'test'
  ...
# Subtest: F1-C8: cancelEvent é irreversível (editar/publicar/cancelar de novo falham)
ok 8 - F1-C8: cancelEvent é irreversível (editar/publicar/cancelar de novo falham)
  ---
  duration_ms: 171.529837
  type: 'test'
  ...
# Subtest: F1-C9: cancelEvent vira confirmado→refunded e pendente→cancelled
ok 9 - F1-C9: cancelEvent vira confirmado→refunded e pendente→cancelled
  ---
  duration_ms: 162.096076
  type: 'test'
  ...
# Subtest: F1-C10: getEvent retorna os campos do evento
ok 10 - F1-C10: getEvent retorna os campos do evento
  ---
  duration_ms: 176.661324
  type: 'test'
  ...
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 3098.772465
```
