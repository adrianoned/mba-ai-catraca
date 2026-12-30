# Relatório de avaliação — F2 Ingressos & Vagas

- Data: 2026-12-30 09:48 -03
- Commit avaliado: ac835aa5c2fd3600486c9959fbdeeb322922f83a
- Ferramenta: Claude Code
- Modelo: Claude Sonnet

## Veredito por item do contrato

| Item | Veredito | Evidência |
|------|----------|-----------|
| F2-C1 | PASS | `ok 1 - F2-C1: ocupadas = pending+confirmed; disponíveis = lotação − ocupadas; cancelado = 0` |
| F2-C2 | PASS | `ok 2 - F2-C2: createTicket cria ingresso pending que ocupa vaga imediatamente` |
| F2-C3 | PASS | `ok 3 - F2-C3: cada createTicket = exatamente 1 ingresso` |
| F2-C4 | PASS | `ok 4 - F2-C4: createTicket sem vaga lança SOLD_OUT` |
| F2-C5 | PASS | `ok 5 - F2-C5: 30 compras simultâneas sobre lotação 5 → exatamente 5 OK e 25 sold_out` |
| F2-C6 | PASS | `ok 6 - F2-C6: confirmTicket → confirmed; declineTicket → declined e libera a vaga` |
| F2-C7 | PASS | `ok 7 - F2-C7: códigos de ingresso únicos e com 8 caracteres` |
| F2-C8 | PASS | `ok 8 - F2-C8: createTicket em evento rascunho ou cancelado lança erro` |
| F2-C9 | PASS | `ok 9 - F2-C9: createTicket grava o preço vigente (snapshot) no ingresso` |

## Resumo

- Itens aprovados: 9/9
- Veredito geral: APROVADO

## Evidência bruta

```
TAP version 13
# Subtest: F2-C1: ocupadas = pending+confirmed; disponíveis = lotação − ocupadas; cancelado = 0
ok 1 - F2-C1: ocupadas = pending+confirmed; disponíveis = lotação − ocupadas; cancelado = 0
  ---
  duration_ms: 495.129365
  type: 'test'
  ...
# Subtest: F2-C2: createTicket cria ingresso pending que ocupa vaga imediatamente
ok 2 - F2-C2: createTicket cria ingresso pending que ocupa vaga imediatamente
  ---
  duration_ms: 376.394208
  type: 'test'
  ...
# {"level":30,"time":1798634888267,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-1","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# Subtest: F2-C3: cada createTicket = exatamente 1 ingresso
ok 3 - F2-C3: cada createTicket = exatamente 1 ingresso
  ---
  duration_ms: 551.923512
  type: 'test'
  ...
# Subtest: F2-C4: createTicket sem vaga lança SOLD_OUT
ok 4 - F2-C4: createTicket sem vaga lança SOLD_OUT
  ---
  duration_ms: 408.486843
  type: 'test'
  ...
# {"level":30,"time":1798634888281,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-2","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888281,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-3","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888281,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-4","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888281,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-5","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888281,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-6","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888282,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-7","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888283,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-8","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888283,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-9","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888292,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-a","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888294,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-b","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888294,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-c","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888294,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-d","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-e","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-f","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-g","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-h","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-i","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-j","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-k","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-l","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-m","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-n","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-o","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-p","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-q","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-r","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888295,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-s","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888296,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-t","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# {"level":30,"time":1798634888296,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-u","req":{"method":"POST","url":"/test/purchase","host":"localhost:80","remoteAddress":"<IP_ADDRESS_REDACTED>"},"msg":"incoming request"}
# Subtest: F2-C5: 30 compras simultâneas sobre lotação 5 → exatamente 5 OK e 25 sold_out
ok 5 - F2-C5: 30 compras simultâneas sobre lotação 5 → exatamente 5 OK e 25 sold_out
  ---
  duration_ms: 1286.651412
  type: 'test'
  ...
# Subtest: F2-C6: confirmTicket → confirmed; declineTicket → declined e libera a vaga
ok 6 - F2-C6: confirmTicket → confirmed; declineTicket → declined e libera a vaga
  ---
  duration_ms: 732.128135
  type: 'test'
  ...
# Subtest: F2-C7: códigos de ingresso únicos e com 8 caracteres
ok 7 - F2-C7: códigos de ingresso únicos e com 8 caracteres
  ---
  duration_ms: 470.614646
  type: 'test'
  ...
# Subtest: F2-C8: createTicket em evento rascunho ou cancelado lança erro
ok 8 - F2-C8: createTicket em evento rascunho ou cancelado lança erro
  ---
  duration_ms: 495.497784
  type: 'test'
  ...
# Subtest: F2-C9: createTicket grava o preço vigente (snapshot) no ingresso
ok 9 - F2-C9: createTicket grava o preço vigente (snapshot) no ingresso
  ---
  duration_ms: 656.84451
  type: 'test'
  ...
# {"level":30,"time":1798634888340,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-1","res":{"statusCode":201},"responseTime":60.08162500000071,"msg":"request completed"}
# {"level":30,"time":1798634888345,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-2","res":{"statusCode":201},"responseTime":64.3626060000006,"msg":"request completed"}
# {"level":30,"time":1798634888347,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-3","res":{"statusCode":201},"responseTime":65.87219800000003,"msg":"request completed"}
# {"level":30,"time":1798634888348,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-4","res":{"statusCode":201},"responseTime":66.88786999999957,"msg":"request completed"}
# {"level":30,"time":1798634888349,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-5","res":{"statusCode":201},"responseTime":67.894542,"msg":"request completed"}
# {"level":30,"time":1798634888351,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-6","res":{"statusCode":409},"responseTime":68.92963200000031,"msg":"request completed"}
# {"level":30,"time":1798634888358,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-7","res":{"statusCode":409},"responseTime":75.73366899999928,"msg":"request completed"}
# {"level":30,"time":1798634888362,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-8","res":{"statusCode":409},"responseTime":79.66198199999963,"msg":"request completed"}
# {"level":30,"time":1798634888364,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-9","res":{"statusCode":409},"responseTime":80.29231900000013,"msg":"request completed"}
# {"level":30,"time":1798634888367,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-a","res":{"statusCode":409},"responseTime":75.43508399999973,"msg":"request completed"}
# {"level":30,"time":1798634888369,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-b","res":{"statusCode":409},"responseTime":74.99283099999957,"msg":"request completed"}
# {"level":30,"time":1798634888372,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-c","res":{"statusCode":409},"responseTime":77.10805100000016,"msg":"request completed"}
# {"level":30,"time":1798634888373,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-d","res":{"statusCode":409},"responseTime":78.97014599999966,"msg":"request completed"}
# {"level":30,"time":1798634888375,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-e","res":{"statusCode":409},"responseTime":80.0257760000004,"msg":"request completed"}
# {"level":30,"time":1798634888375,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-f","res":{"statusCode":409},"responseTime":80.37394500000028,"msg":"request completed"}
# {"level":30,"time":1798634888375,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-g","res":{"statusCode":409},"responseTime":80.62273800000003,"msg":"request completed"}
# {"level":30,"time":1798634888377,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-h","res":{"statusCode":409},"responseTime":80.8426559999998,"msg":"request completed"}
# {"level":30,"time":1798634888378,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-i","res":{"statusCode":409},"responseTime":83.31333600000016,"msg":"request completed"}
# {"level":30,"time":1798634888378,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-j","res":{"statusCode":409},"responseTime":83.68675499999972,"msg":"request completed"}
# {"level":30,"time":1798634888379,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-k","res":{"statusCode":409},"responseTime":83.99238100000002,"msg":"request completed"}
# {"level":30,"time":1798634888379,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-l","res":{"statusCode":409},"responseTime":84.20405000000028,"msg":"request completed"}
# {"level":30,"time":1798634888380,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-m","res":{"statusCode":409},"responseTime":84.33471699999973,"msg":"request completed"}
# {"level":30,"time":1798634888380,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-n","res":{"statusCode":409},"responseTime":84.51217600000018,"msg":"request completed"}
# {"level":30,"time":1798634888380,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-o","res":{"statusCode":409},"responseTime":84.75846899999942,"msg":"request completed"}
# {"level":30,"time":1798634888380,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-p","res":{"statusCode":409},"responseTime":84.9562620000006,"msg":"request completed"}
# {"level":30,"time":1798634888381,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-q","res":{"statusCode":409},"responseTime":85.41701399999965,"msg":"request completed"}
# {"level":30,"time":1798634888383,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-r","res":{"statusCode":409},"responseTime":87.61331799999971,"msg":"request completed"}
# {"level":30,"time":1798634888384,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-s","res":{"statusCode":409},"responseTime":88.27282200000082,"msg":"request completed"}
# {"level":30,"time":1798634888397,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-t","res":{"statusCode":409},"responseTime":101.5674369999997,"msg":"request completed"}
# {"level":30,"time":1798634888398,"pid":13,"hostname":"1e0c0752e6d8","reqId":"req-u","res":{"statusCode":409},"responseTime":102.09152300000005,"msg":"request completed"}
1..9
# tests 9
# suites 0
# pass 9
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 7573.633198
```
