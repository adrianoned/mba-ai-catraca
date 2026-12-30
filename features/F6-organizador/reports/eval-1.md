# Relatório de avaliação — F6 Organizador

- Data: 2026-12-30 14:36 -03
- Commit avaliado: e21c48d6b2b068f8ed7af065e9b3f56ec6b6200c
- Ferramenta: Claude Code
- Modelo: Claude Sonnet

## Veredito por item do contrato

| Item | Veredito | Evidência |
|------|----------|-----------|
| F6-C1 | PASS | `ok 1 - F6-C1: GET /organizador lista os próprios eventos e exibe o formulário de criação` |
| F6-C2 | PASS | `ok 2 - F6-C2: POST /organizador/eventos cria evento e redireciona para a página de gestão` |
| F6-C3 | PASS | `ok 3 - F6-C3: POST /organizador/eventos rejeita data passada e lotação < 1 sem criar evento` |
| F6-C4 | PASS | `ok 4 - F6-C4: editar, publicar e cancelar refletem no estado do evento (F6→F1)` |
| F6-C5 | PASS | `ok 5 - F6-C5: checkIn aplica as mensagens de R10 na ordem definida` / `ok 6 - F6-C5b: rota de check-in renderiza a mensagem e marca checked_in` |
| F6-C6 | PASS | `ok 7 - F6-C6: painel soma os números a partir dos status (F6→F2)` |
| F6-C7 | PASS | `ok 8 - F6-C7: página de gestão de evento cancelado não permite editar e mantém o painel` |
| F6-C8 | PASS | `ok 9 - F6-C8: isolamento — segundo organizador, participante e visitante não veem/operam evento alheio` |

## Resumo

- Itens aprovados: 8/8
- Veredito geral: APROVADO

## Evidência bruta

```
TAP version 13
# {"level":30,"time":1798652169503,"pid":13,"hostname":"87c638f184be","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652169549,"pid":13,"hostname":"87c638f184be","reqId":"req-1","res":{"statusCode":302},"responseTime":41.282264,"msg":"request completed"}
# Subtest: F6-C1: GET /organizador lista os próprios eventos e exibe o formulário de criação
ok 1 - F6-C1: GET /organizador lista os próprios eventos e exibe o formulário de criação
  ---
  duration_ms: 258.887457
  type: 'test'
  ...
# {"level":30,"time":1798652169677,"pid":13,"hostname":"87c638f184be","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652169551,"pid":13,"hostname":"87c638f184be","reqId":"req-2","req":{"method":"GET","url":"/organizador","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652169552,"pid":13,"hostname":"87c638f184be","reqId":"req-2","res":{"statusCode":200},"responseTime":0.6298360000000116,"msg":"request completed"}
# {"level":30,"time":1798652169720,"pid":13,"hostname":"87c638f184be","reqId":"req-1","res":{"statusCode":302},"responseTime":43.387563,"msg":"request completed"}
# {"level":30,"time":1798652169721,"pid":13,"hostname":"87c638f184be","reqId":"req-2","req":{"method":"POST","url":"/organizador/eventos","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F6-C2: POST /organizador/eventos cria evento e redireciona para a página de gestão
ok 2 - F6-C2: POST /organizador/eventos cria evento e redireciona para a página de gestão
  ---
  duration_ms: 170.255241
  type: 'test'
  ...
# {"level":30,"time":1798652169866,"pid":13,"hostname":"87c638f184be","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652169723,"pid":13,"hostname":"87c638f184be","reqId":"req-2","res":{"statusCode":302},"responseTime":2.4857999999999265,"msg":"request completed"}
# {"level":30,"time":1798652169910,"pid":13,"hostname":"87c638f184be","reqId":"req-1","res":{"statusCode":302},"responseTime":43.86681500000009,"msg":"request completed"}
# {"level":30,"time":1798652169912,"pid":13,"hostname":"87c638f184be","reqId":"req-2","req":{"method":"POST","url":"/organizador/eventos","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652169913,"pid":13,"hostname":"87c638f184be","reqId":"req-2","res":{"statusCode":200},"responseTime":1.1276289999999562,"msg":"request completed"}
# {"level":30,"time":1798652169914,"pid":13,"hostname":"87c638f184be","reqId":"req-3","req":{"method":"POST","url":"/organizador/eventos","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F6-C3: POST /organizador/eventos rejeita data passada e lotação < 1 sem criar evento
ok 3 - F6-C3: POST /organizador/eventos rejeita data passada e lotação < 1 sem criar evento
  ---
  duration_ms: 191.764814
  type: 'test'
  ...
# {"level":30,"time":1798652170074,"pid":13,"hostname":"87c638f184be","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652169915,"pid":13,"hostname":"87c638f184be","reqId":"req-3","res":{"statusCode":200},"responseTime":1.3023789999999735,"msg":"request completed"}
# {"level":30,"time":1798652170130,"pid":13,"hostname":"87c638f184be","reqId":"req-1","res":{"statusCode":302},"responseTime":55.53393799999992,"msg":"request completed"}
# {"level":30,"time":1798652170131,"pid":13,"hostname":"87c638f184be","reqId":"req-2","req":{"method":"POST","url":"/organizador/eventos/2fb23674-58a9-471d-8d18-96d11ab2d10e/publicar","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170132,"pid":13,"hostname":"87c638f184be","reqId":"req-2","res":{"statusCode":302},"responseTime":0.7645440000000008,"msg":"request completed"}
# {"level":30,"time":1798652170133,"pid":13,"hostname":"87c638f184be","reqId":"req-3","req":{"method":"POST","url":"/organizador/eventos/2fb23674-58a9-471d-8d18-96d11ab2d10e","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F6-C4: editar, publicar e cancelar refletem no estado do evento (F6→F1)
ok 4 - F6-C4: editar, publicar e cancelar refletem no estado do evento (F6→F1)
  ---
  duration_ms: 232.277201
  type: 'test'
  ...
# Subtest: F6-C5: checkIn aplica as mensagens de R10 na ordem definida
ok 5 - F6-C5: checkIn aplica as mensagens de R10 na ordem definida
  ---
  duration_ms: 122.703331
  type: 'test'
  ...
# {"level":30,"time":1798652170400,"pid":13,"hostname":"87c638f184be","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170147,"pid":13,"hostname":"87c638f184be","reqId":"req-3","res":{"statusCode":302},"responseTime":13.467295000000036,"msg":"request completed"}
# {"level":30,"time":1798652170147,"pid":13,"hostname":"87c638f184be","reqId":"req-4","req":{"method":"POST","url":"/organizador/eventos/2fb23674-58a9-471d-8d18-96d11ab2d10e/cancelar","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170147,"pid":13,"hostname":"87c638f184be","reqId":"req-4","res":{"statusCode":302},"responseTime":0.37150099999996655,"msg":"request completed"}
# {"level":30,"time":1798652170458,"pid":13,"hostname":"87c638f184be","reqId":"req-1","res":{"statusCode":302},"responseTime":58.58886499999994,"msg":"request completed"}
# {"level":30,"time":1798652170459,"pid":13,"hostname":"87c638f184be","reqId":"req-2","req":{"method":"POST","url":"/organizador/eventos/545b368b-db88-457e-80bc-3bf28405abc7/checkin","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170461,"pid":13,"hostname":"87c638f184be","reqId":"req-2","res":{"statusCode":200},"responseTime":1.5639639999999417,"msg":"request completed"}
# {"level":30,"time":1798652170461,"pid":13,"hostname":"87c638f184be","reqId":"req-3","req":{"method":"POST","url":"/organizador/eventos/545b368b-db88-457e-80bc-3bf28405abc7/checkin","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F6-C5b: rota de check-in renderiza a mensagem e marca checked_in
ok 6 - F6-C5b: rota de check-in renderiza a mensagem e marca checked_in
  ---
  duration_ms: 193.262277
  type: 'test'
  ...
# {"level":30,"time":1798652170594,"pid":13,"hostname":"87c638f184be","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170463,"pid":13,"hostname":"87c638f184be","reqId":"req-3","res":{"statusCode":200},"responseTime":2.2141739999999572,"msg":"request completed"}
# Subtest: F6-C6: painel soma os números a partir dos status (F6→F2)
ok 7 - F6-C6: painel soma os números a partir dos status (F6→F2)
  ---
  duration_ms: 184.762207
  type: 'test'
  ...
# {"level":30,"time":1798652170773,"pid":13,"hostname":"87c638f184be","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170647,"pid":13,"hostname":"87c638f184be","reqId":"req-1","res":{"statusCode":302},"responseTime":52.602677000000085,"msg":"request completed"}
# {"level":30,"time":1798652170648,"pid":13,"hostname":"87c638f184be","reqId":"req-2","req":{"method":"GET","url":"/organizador/eventos/73168838-8083-4e62-bc6a-c2830d34f303","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170648,"pid":13,"hostname":"87c638f184be","reqId":"req-2","res":{"statusCode":200},"responseTime":0.3545430000001488,"msg":"request completed"}
# {"level":30,"time":1798652170817,"pid":13,"hostname":"87c638f184be","reqId":"req-1","res":{"statusCode":302},"responseTime":43.82356400000003,"msg":"request completed"}
# Subtest: F6-C7: página de gestão de evento cancelado não permite editar e mantém o painel
ok 8 - F6-C7: página de gestão de evento cancelado não permite editar e mantém o painel
  ---
  duration_ms: 169.945407
  type: 'test'
  ...
# {"level":30,"time":1798652170939,"pid":13,"hostname":"87c638f184be","reqId":"req-1","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170818,"pid":13,"hostname":"87c638f184be","reqId":"req-2","req":{"method":"GET","url":"/organizador/eventos/b992a4d2-ee59-4967-b5a8-491a1d866d1a","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170818,"pid":13,"hostname":"87c638f184be","reqId":"req-2","res":{"statusCode":200},"responseTime":0.29891700000007404,"msg":"request completed"}
# {"level":30,"time":1798652170980,"pid":13,"hostname":"87c638f184be","reqId":"req-1","res":{"statusCode":302},"responseTime":40.169635999999855,"msg":"request completed"}
# {"level":30,"time":1798652170981,"pid":13,"hostname":"87c638f184be","reqId":"req-2","req":{"method":"GET","url":"/organizador/eventos/797ece74-32a7-4e04-b19b-d039cb337aba","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170981,"pid":13,"hostname":"87c638f184be","reqId":"req-2","res":{"statusCode":404},"responseTime":0.21583400000008623,"msg":"request completed"}
# {"level":30,"time":1798652170981,"pid":13,"hostname":"87c638f184be","reqId":"req-3","req":{"method":"POST","url":"/organizador/eventos/797ece74-32a7-4e04-b19b-d039cb337aba/publicar","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170982,"pid":13,"hostname":"87c638f184be","reqId":"req-3","res":{"statusCode":404},"responseTime":0.20462600000018938,"msg":"request completed"}
# {"level":30,"time":1798652170982,"pid":13,"hostname":"87c638f184be","reqId":"req-4","req":{"method":"GET","url":"/organizador","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652170982,"pid":13,"hostname":"87c638f184be","reqId":"req-4","res":{"statusCode":200},"responseTime":0.1250840000000153,"msg":"request completed"}
# {"level":30,"time":1798652170982,"pid":13,"hostname":"87c638f184be","reqId":"req-5","req":{"method":"POST","url":"/login","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F6-C8: isolamento — segundo organizador, participante e visitante não veem/operam evento alheio
ok 9 - F6-C8: isolamento — segundo organizador, participante e visitante não veem/operam evento alheio
  ---
  duration_ms: 205.915528
  type: 'test'
  ...
# {"level":30,"time":1798652171024,"pid":13,"hostname":"87c638f184be","reqId":"req-5","res":{"statusCode":302},"responseTime":41.61026500000003,"msg":"request completed"}
# {"level":30,"time":1798652171024,"pid":13,"hostname":"87c638f184be","reqId":"req-6","req":{"method":"GET","url":"/organizador/eventos/797ece74-32a7-4e04-b19b-d039cb337aba","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652171024,"pid":13,"hostname":"87c638f184be","reqId":"req-6","res":{"statusCode":302},"responseTime":0.13845900000001166,"msg":"request completed"}
# {"level":30,"time":1798652171024,"pid":13,"hostname":"87c638f184be","reqId":"req-7","req":{"method":"GET","url":"/organizador","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652171024,"pid":13,"hostname":"87c638f184be","reqId":"req-7","res":{"statusCode":302},"responseTime":0.04341599999997925,"msg":"request completed"}
1..9
# tests 9
# suites 0
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1893.725475
```
