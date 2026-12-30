# Relatório de avaliação — F4 Contas & Acesso

- Data: 2026-12-30 09:11 -03
- Commit avaliado: 497329eac2990a74c252cf1620a1b32a65e7eb29
- Ferramenta: Claude Code
- Modelo: Claude Sonnet

## Veredito por item do contrato

| Item | Veredito | Evidência |
|------|----------|-----------|
| F4-C1 | PASS | `ok 1 - F4-C1: registerParticipant cria conta de participante` |
| F4-C2 | PASS | `ok 2 - F4-C2: registerParticipant rejeita e-mail duplicado` |
| F4-C3 | PASS | `ok 3 - F4-C3: authenticate aceita credenciais da seed (organizador não se cadastra)` |
| F4-C4 | PASS | `ok 4 - F4-C4: authenticate rejeita senha errada` |
| F4-C5 | PASS | `ok 5 - F4-C5: POST /auth/register cria conta e abre sessão` |
| F4-C6 | PASS | `ok 6 - F4-C6: POST /auth/login autentica participante e organizador` |
| F4-C7 | PASS | `ok 7 - F4-C7: POST /auth/logout limpa o cookie (cliente volta a anônimo)` |
| F4-C8 | PASS | `ok 8 - F4-C8: requireOrganizer bloqueia participante e visitante` |
| F4-C9 | PASS | `ok 9 - F4-C9: requireParticipant bloqueia organizador e visitante` |
| F4-C10 | PASS | `ok 10 - F4-C10: sessão retorna userId com cookie válido e null sem cookie` |

## Resumo

- Itens aprovados: 10/10
- Veredito geral: APROVADO

## Evidência bruta

```
TAP version 13
# Subtest: F4-C1: registerParticipant cria conta de participante
ok 1 - F4-C1: registerParticipant cria conta de participante
  ---
  duration_ms: 113.256589
  type: 'test'
  ...
# Subtest: F4-C2: registerParticipant rejeita e-mail duplicado
ok 2 - F4-C2: registerParticipant rejeita e-mail duplicado
  ---
  duration_ms: 154.213846
  type: 'test'
  ...
# {"level":30,"time":1798632686814,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","req":{"method":"POST","url":"/auth/register","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F4-C3: authenticate aceita credenciais da seed (organizador não se cadastra)
ok 3 - F4-C3: authenticate aceita credenciais da seed (organizador não se cadastra)
  ---
  duration_ms: 100.373757
  type: 'test'
  ...
# Subtest: F4-C4: authenticate rejeita senha errada
ok 4 - F4-C4: authenticate rejeita senha errada
  ---
  duration_ms: 103.995238
  type: 'test'
  ...
# {"level":30,"time":1798632686849,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","res":{"statusCode":201},"responseTime":33.51916899999992,"msg":"request completed"}
# Subtest: F4-C5: POST /auth/register cria conta e abre sessão
ok 5 - F4-C5: POST /auth/register cria conta e abre sessão
  ---
  duration_ms: 258.713379
  type: 'test'
  ...
# {"level":30,"time":1798632686949,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","req":{"method":"POST","url":"/auth/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632686981,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","res":{"statusCode":200},"responseTime":30.85911099999987,"msg":"request completed"}
# {"level":30,"time":1798632686982,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","req":{"method":"POST","url":"/auth/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F4-C6: POST /auth/login autentica participante e organizador
ok 6 - F4-C6: POST /auth/login autentica participante e organizador
  ---
  duration_ms: 157.189781
  type: 'test'
  ...
# {"level":30,"time":1798632687098,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","req":{"method":"POST","url":"/auth/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687010,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","res":{"statusCode":200},"responseTime":28.387804000000187,"msg":"request completed"}
# {"level":30,"time":1798632687129,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","res":{"statusCode":200},"responseTime":30.54273400000011,"msg":"request completed"}
# Subtest: F4-C7: POST /auth/logout limpa o cookie (cliente volta a anônimo)
ok 7 - F4-C7: POST /auth/logout limpa o cookie (cliente volta a anônimo)
  ---
  duration_ms: 120.34005
  type: 'test'
  ...
# {"level":30,"time":1798632687217,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","req":{"method":"GET","url":"/auth/check/organizer","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687130,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","req":{"method":"GET","url":"/auth/me","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687130,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","res":{"statusCode":200},"responseTime":0.29275200000006407,"msg":"request completed"}
# {"level":30,"time":1798632687130,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-3","req":{"method":"POST","url":"/auth/logout","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687131,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-3","res":{"statusCode":200},"responseTime":0.12108399999988251,"msg":"request completed"}
# {"level":30,"time":1798632687131,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-4","req":{"method":"GET","url":"/auth/me","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687131,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-4","res":{"statusCode":200},"responseTime":0.11158399999999347,"msg":"request completed"}
# {"level":30,"time":1798632687217,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","res":{"statusCode":401},"responseTime":0.17237599999998565,"msg":"request completed"}
# {"level":30,"time":1798632687219,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","req":{"method":"POST","url":"/auth/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F4-C8: requireOrganizer bloqueia participante e visitante
ok 8 - F4-C8: requireOrganizer bloqueia participante e visitante
  ---
  duration_ms: 124.742743
  type: 'test'
  ...
# {"level":30,"time":1798632687350,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","req":{"method":"GET","url":"/auth/check/participant","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687255,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","res":{"statusCode":200},"responseTime":36.25768600000015,"msg":"request completed"}
# {"level":30,"time":1798632687256,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-3","req":{"method":"GET","url":"/auth/check/organizer","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687256,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-3","res":{"statusCode":403},"responseTime":0.17921000000001186,"msg":"request completed"}
# {"level":30,"time":1798632687351,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","res":{"statusCode":401},"responseTime":0.20620899999994435,"msg":"request completed"}
# {"level":30,"time":1798632687351,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","req":{"method":"POST","url":"/auth/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F4-C9: requireParticipant bloqueia organizador e visitante
ok 9 - F4-C9: requireParticipant bloqueia organizador e visitante
  ---
  duration_ms: 125.026453
  type: 'test'
  ...
# {"level":30,"time":1798632687471,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","req":{"method":"POST","url":"/auth/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687381,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","res":{"statusCode":200},"responseTime":29.886146000000053,"msg":"request completed"}
# {"level":30,"time":1798632687381,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-3","req":{"method":"GET","url":"/auth/check/participant","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687381,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-3","res":{"statusCode":403},"responseTime":0.2802520000000186,"msg":"request completed"}
# {"level":30,"time":1798632687500,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-1","res":{"statusCode":200},"responseTime":29.50239499999998,"msg":"request completed"}
# Subtest: F4-C10: sessão retorna userId com cookie válido e null sem cookie
ok 10 - F4-C10: sessão retorna userId com cookie válido e null sem cookie
  ---
  duration_ms: 119.830796
  type: 'test'
  ...
# {"level":30,"time":1798632687501,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","req":{"method":"GET","url":"/auth/me","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687501,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-2","res":{"statusCode":200},"responseTime":0.19750199999998586,"msg":"request completed"}
# {"level":30,"time":1798632687501,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-3","req":{"method":"GET","url":"/auth/me","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798632687501,"pid":12,"hostname":"4b13aafc28ca","reqId":"req-3","res":{"statusCode":200},"responseTime":0.034126000000014756,"msg":"request completed"}
1..10
# tests 10
# suites 0
# pass 10
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1579.074526
```
