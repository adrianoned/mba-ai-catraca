# Relatório de avaliação — F5 Vitrine & Meus ingressos

- Data: 2026-12-30 10:17 -03
- Commit avaliado: ab03ef2c4c965828b06ca36d510628cd5996bd78
- Ferramenta: Claude Code
- Modelo: Claude Sonnet

## Veredito por item do contrato

| Item | Veredito | Evidência |
|------|----------|-----------|
| F5-C1 | PASS | `ok 1 - F5-C1: vitrine lista eventos publicados e não lista rascunho/cancelado` |
| F5-C2 | PASS | `ok 2 - F5-C2: vitrine é pública (visitante sem login acessa)` |
| F5-C3 | PASS | `ok 3 - F5-C3: participante compra e o ingresso pending aparece em "Meus ingressos"` |
| F5-C4 | PASS | `ok 4 - F5-C4: "Meus ingressos" mostra evento, status e código` |
| F5-C5 | PASS | `ok 5 - F5-C5: sem vaga, a vitrine exibe "Ingressos esgotados"` |
| F5-C6 | PASS | `ok 6 - F5-C6: visitante não acessa "Meus ingressos" (redirecionado para login)` |
| F5-C7 | PASS | `ok 7 - F5-C7: registro via interface cria conta e abre sessão` |

## Resumo

- Itens aprovados: 7/7
- Veredito geral: APROVADO

## Evidência bruta

```
TAP version 13
# {"level":30,"time":1798636634581,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","req":{"method":"GET","url":"/","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# Subtest: F5-C1: vitrine lista eventos publicados e não lista rascunho/cancelado
ok 1 - F5-C1: vitrine lista eventos publicados e não lista rascunho/cancelado
  ---
  duration_ms: 281.523295
  type: 'test'
  ...
# {"level":30,"time":1798636634681,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","req":{"method":"GET","url":"/","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# Subtest: F5-C2: vitrine é pública (visitante sem login acessa)
ok 2 - F5-C2: vitrine é pública (visitante sem login acessa)
  ---
  duration_ms: 95.731971
  type: 'test'
  ...
# {"level":30,"time":1798636634781,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798636634584,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","res":{"statusCode":200},"responseTime":2.3290549999999826,"msg":"request completed"}
# {"level":30,"time":1798636634681,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","res":{"statusCode":200},"responseTime":0.24783500000000913,"msg":"request completed"}
# {"level":30,"time":1798636634819,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","res":{"statusCode":302},"responseTime":36.974797999999964,"msg":"request completed"}
# {"level":30,"time":1798636634820,"pid":13,"hostname":"8a549eee1f52","reqId":"req-2","req":{"method":"POST","url":"/eventos/0720fb9a-ed39-43b3-8bb9-1cb5bd3f98ab/comprar","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# Subtest: F5-C3: participante compra e o ingresso pending aparece em "Meus ingressos"
ok 3 - F5-C3: participante compra e o ingresso pending aparece em "Meus ingressos"
  ---
  duration_ms: 141.443026
  type: 'test'
  ...
# {"level":30,"time":1798636635109,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798636634821,"pid":13,"hostname":"8a549eee1f52","reqId":"req-2","res":{"statusCode":302},"responseTime":1.0965889999999945,"msg":"request completed"}
# {"level":30,"time":1798636634822,"pid":13,"hostname":"8a549eee1f52","reqId":"req-3","req":{"method":"GET","url":"/meus-ingressos","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798636634822,"pid":13,"hostname":"8a549eee1f52","reqId":"req-3","res":{"statusCode":200},"responseTime":0.23375099999998383,"msg":"request completed"}
# {"level":30,"time":1798636635161,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","res":{"statusCode":302},"responseTime":51.705298999999854,"msg":"request completed"}
# {"level":30,"time":1798636635162,"pid":13,"hostname":"8a549eee1f52","reqId":"req-2","req":{"method":"POST","url":"/eventos/afb2f365-ec74-4096-aaff-92b0e79b616f/comprar","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# Subtest: F5-C4: "Meus ingressos" mostra evento, status e código
ok 4 - F5-C4: "Meus ingressos" mostra evento, status e código
  ---
  duration_ms: 341.561101
  type: 'test'
  ...
# {"level":30,"time":1798636635277,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798636635163,"pid":13,"hostname":"8a549eee1f52","reqId":"req-2","res":{"statusCode":302},"responseTime":1.2972160000001622,"msg":"request completed"}
# {"level":30,"time":1798636635164,"pid":13,"hostname":"8a549eee1f52","reqId":"req-3","req":{"method":"GET","url":"/meus-ingressos","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798636635164,"pid":13,"hostname":"8a549eee1f52","reqId":"req-3","res":{"statusCode":200},"responseTime":0.20258499999999913,"msg":"request completed"}
# {"level":30,"time":1798636635315,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","res":{"statusCode":302},"responseTime":37.59734299999991,"msg":"request completed"}
# {"level":30,"time":1798636635316,"pid":13,"hostname":"8a549eee1f52","reqId":"req-2","req":{"method":"POST","url":"/eventos/5368a79e-f9bd-4367-a87b-4324e6fb1e25/comprar","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# Subtest: F5-C5: sem vaga, a vitrine exibe "Ingressos esgotados"
ok 5 - F5-C5: sem vaga, a vitrine exibe "Ingressos esgotados"
  ---
  duration_ms: 162.577274
  type: 'test'
  ...
# {"level":30,"time":1798636635438,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","req":{"method":"GET","url":"/meus-ingressos","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# Subtest: F5-C6: visitante não acessa "Meus ingressos" (redirecionado para login)
ok 6 - F5-C6: visitante não acessa "Meus ingressos" (redirecionado para login)
  ---
  duration_ms: 111.543437
  type: 'test'
  ...
# {"level":30,"time":1798636635540,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","req":{"method":"POST","url":"/registrar","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798636635320,"pid":13,"hostname":"8a549eee1f52","reqId":"req-2","res":{"statusCode":302},"responseTime":4.109772999999905,"msg":"request completed"}
# {"level":30,"time":1798636635321,"pid":13,"hostname":"8a549eee1f52","reqId":"req-3","req":{"method":"GET","url":"/","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798636635321,"pid":13,"hostname":"8a549eee1f52","reqId":"req-3","res":{"statusCode":200},"responseTime":0.14791700000000674,"msg":"request completed"}
# {"level":30,"time":1798636635438,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","res":{"statusCode":302},"responseTime":0.14616799999998875,"msg":"request completed"}
# {"level":30,"time":1798636635573,"pid":13,"hostname":"8a549eee1f52","reqId":"req-1","res":{"statusCode":302},"responseTime":33.1069829999999,"msg":"request completed"}
# Subtest: F5-C7: registro via interface cria conta e abre sessão
ok 7 - F5-C7: registro via interface cria conta e abre sessão
  ---
  duration_ms: 135.353533
  type: 'test'
  ...
1..7
# tests 7
# suites 0
# pass 7
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1491.40246
```
