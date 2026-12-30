# Relatório de avaliação — F7 API de parceiros

- Data: 2026-12-30 14:36 -03
- Commit avaliado: e21c48d6b2b068f8ed7af065e9b3f56ec6b6200c
- Ferramenta: Claude Code
- Modelo: Claude Sonnet

## Veredito por item do contrato

| Item | Veredito | Evidência |
|------|----------|-----------|
| F7-C1 | PASS | `ok 1 - F7-C1: sem X-Api-Key → 401 unauthorized nas 3 rotas` |
| F7-C2 | PASS | `ok 2 - F7-C2: X-Api-Key inválida → 401 unauthorized nas 3 rotas` |
| F7-C3 | PASS | `ok 3 - F7-C3: GET /api/partner/events lista publicados com availableSeats (shape exata)` |
| F7-C4 | PASS | `ok 4 - F7-C4: POST compra → 202 com ticketId, code e status pending (shape exata)` |
| F7-C5 | PASS | `ok 5 - F7-C5: GET ticket → shape exata e checkedIn booleano` |
| F7-C6 | PASS | `ok 6 - F7-C6: compra via API ocupa vaga e grava buyer_id nulo` |
| F7-C7 | PASS | `ok 7 - F7-C7: GET ticket funciona para ingresso de qualquer canal (com buyer_id)` |
| F7-C8 | PASS | `ok 8 - F7-C8: corpo inválido → 422 invalid_request` |
| F7-C9 | PASS | `ok 9 - F7-C9: evento inexistente/rascunho/cancelado → 404 event_not_available` |
| F7-C10 | PASS | `ok 10 - F7-C10: sem vaga → 409 sold_out` |
| F7-C11 | PASS | `ok 11 - F7-C11: precedência dos erros (422 → 404 → 409)` |
| F7-C12 | PASS | `ok 12 - F7-C12: GET ticket inexistente → 404 ticket_not_found` |

## Resumo

- Itens aprovados: 12/12
- Veredito geral: APROVADO

## Evidência bruta

```
TAP version 13
# {"level":30,"time":1798652177256,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"GET","url":"/api/partner/events","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652177260,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":401},"responseTime":3.0171770000000038,"msg":"request completed"}
# {"level":30,"time":1798652177261,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","req":{"method":"POST","url":"/api/partner/events/56539425-7de2-4c09-901d-427459e59bb2/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C1: sem X-Api-Key → 401 unauthorized nas 3 rotas
ok 1 - F7-C1: sem X-Api-Key → 401 unauthorized nas 3 rotas
  ---
  duration_ms: 207.702494
  type: 'test'
  ...
# {"level":30,"time":1798652177397,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"GET","url":"/api/partner/events","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652177263,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","res":{"statusCode":401},"responseTime":2.6940930000000094,"msg":"request completed"}
# {"level":30,"time":1798652177264,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","req":{"method":"GET","url":"/api/partner/tickets/nao-existe","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652177264,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","res":{"statusCode":401},"responseTime":0.09854200000000901,"msg":"request completed"}
# {"level":30,"time":1798652177398,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":401},"responseTime":0.24545899999998255,"msg":"request completed"}
# {"level":30,"time":1798652177399,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","req":{"method":"POST","url":"/api/partner/events/558e98cd-b112-4ffa-8087-996c71bbf71c/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C2: X-Api-Key inválida → 401 unauthorized nas 3 rotas
ok 2 - F7-C2: X-Api-Key inválida → 401 unauthorized nas 3 rotas
  ---
  duration_ms: 139.327846
  type: 'test'
  ...
# {"level":30,"time":1798652177590,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"GET","url":"/api/partner/events","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C3: GET /api/partner/events lista publicados com availableSeats (shape exata)
ok 3 - F7-C3: GET /api/partner/events lista publicados com availableSeats (shape exata)
  ---
  duration_ms: 187.112216
  type: 'test'
  ...
# {"level":30,"time":1798652177736,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"POST","url":"/api/partner/events/89da6b5f-f137-4e34-aea0-330692230de3/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652177404,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","res":{"statusCode":401},"responseTime":4.197639000000038,"msg":"request completed"}
# {"level":30,"time":1798652177404,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","req":{"method":"GET","url":"/api/partner/tickets/nao-existe","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652177404,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","res":{"statusCode":401},"responseTime":0.10100099999999657,"msg":"request completed"}
# {"level":30,"time":1798652177591,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":200},"responseTime":0.8142110000000002,"msg":"request completed"}
# Subtest: F7-C4: POST compra → 202 com ticketId, code e status pending (shape exata)
ok 4 - F7-C4: POST compra → 202 com ticketId, code e status pending (shape exata)
  ---
  duration_ms: 156.79603
  type: 'test'
  ...
# {"level":30,"time":1798652177897,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"GET","url":"/api/partner/tickets/2d635864-173f-42ce-9340-a0d5f427b055","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C5: GET ticket → shape exata e checkedIn booleano
ok 5 - F7-C5: GET ticket → shape exata e checkedIn booleano
  ---
  duration_ms: 151.313595
  type: 'test'
  ...
# {"level":30,"time":1798652178038,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"POST","url":"/api/partner/events/4d3306eb-bc0b-435d-a913-c803d9e0b29a/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652177748,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":202},"responseTime":12.226583000000005,"msg":"request completed"}
# {"level":30,"time":1798652177899,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":200},"responseTime":0.7704199999999446,"msg":"request completed"}
# {"level":30,"time":1798652177899,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","req":{"method":"GET","url":"/api/partner/tickets/2d635864-173f-42ce-9340-a0d5f427b055","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652177900,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","res":{"statusCode":200},"responseTime":0.1797919999999067,"msg":"request completed"}
# Subtest: F7-C6: compra via API ocupa vaga e grava buyer_id nulo
ok 6 - F7-C6: compra via API ocupa vaga e grava buyer_id nulo
  ---
  duration_ms: 144.932157
  type: 'test'
  ...
# {"level":30,"time":1798652178191,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"GET","url":"/api/partner/tickets/89677ee1-b7fb-4493-ae86-724f0243abe4","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C7: GET ticket funciona para ingresso de qualquer canal (com buyer_id)
ok 7 - F7-C7: GET ticket funciona para ingresso de qualquer canal (com buyer_id)
  ---
  duration_ms: 147.619791
  type: 'test'
  ...
# {"level":30,"time":1798652178367,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"POST","url":"/api/partner/events/799d07a8-8fe9-45fc-bf84-ad09addea380/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178042,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":202},"responseTime":3.3646360000000186,"msg":"request completed"}
# {"level":30,"time":1798652178192,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":200},"responseTime":0.7396279999998114,"msg":"request completed"}
# {"level":30,"time":1798652178369,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":422},"responseTime":1.6380060000001322,"msg":"request completed"}
# {"level":30,"time":1798652178369,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","req":{"method":"POST","url":"/api/partner/events/799d07a8-8fe9-45fc-bf84-ad09addea380/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178370,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","res":{"statusCode":422},"responseTime":0.798336000000063,"msg":"request completed"}
# {"level":30,"time":1798652178370,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","req":{"method":"POST","url":"/api/partner/events/799d07a8-8fe9-45fc-bf84-ad09addea380/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178371,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","res":{"statusCode":422},"responseTime":0.8274610000000848,"msg":"request completed"}
# {"level":30,"time":1798652178371,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-4","req":{"method":"POST","url":"/api/partner/events/799d07a8-8fe9-45fc-bf84-ad09addea380/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178372,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-4","res":{"statusCode":422},"responseTime":0.8390439999998307,"msg":"request completed"}
# {"level":30,"time":1798652178372,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-5","req":{"method":"POST","url":"/api/partner/events/799d07a8-8fe9-45fc-bf84-ad09addea380/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178373,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-5","res":{"statusCode":422},"responseTime":0.8845029999999952,"msg":"request completed"}
# {"level":30,"time":1798652178374,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-6","req":{"method":"POST","url":"/api/partner/events/799d07a8-8fe9-45fc-bf84-ad09addea380/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C8: corpo inválido → 422 invalid_request
ok 8 - F7-C8: corpo inválido → 422 invalid_request
  ---
  duration_ms: 181.664573
  type: 'test'
  ...
# {"level":30,"time":1798652178569,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"POST","url":"/api/partner/events/4e65bdf2-fd6f-4e11-ab71-6b11f4899587/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178374,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-6","res":{"statusCode":422},"responseTime":0.5761689999999362,"msg":"request completed"}
# {"level":30,"time":1798652178571,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":404},"responseTime":0.9310439999999289,"msg":"request completed"}
# {"level":30,"time":1798652178571,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","req":{"method":"POST","url":"/api/partner/events/d357ee68-fea2-4339-99b6-82b71ebc1327/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178572,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","res":{"statusCode":404},"responseTime":1.1090039999999135,"msg":"request completed"}
# {"level":30,"time":1798652178572,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","req":{"method":"POST","url":"/api/partner/events/nao-existe/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C9: evento inexistente/rascunho/cancelado → 404 event_not_available
ok 9 - F7-C9: evento inexistente/rascunho/cancelado → 404 event_not_available
  ---
  duration_ms: 199.800593
  type: 'test'
  ...
# {"level":30,"time":1798652178734,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"POST","url":"/api/partner/events/0e955f6e-fd33-4f3d-852c-73c1f4e6e468/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178573,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","res":{"statusCode":404},"responseTime":0.6155020000001059,"msg":"request completed"}
# {"level":30,"time":1798652178740,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":409},"responseTime":5.032142000000022,"msg":"request completed"}
# Subtest: F7-C10: sem vaga → 409 sold_out
ok 10 - F7-C10: sem vaga → 409 sold_out
  ---
  duration_ms: 166.131771
  type: 'test'
  ...
# {"level":30,"time":1798652178909,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"POST","url":"/api/partner/events/76bce9ad-fd5d-4215-ad89-353a9eb6a77e/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178910,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":422},"responseTime":0.41845999999986816,"msg":"request completed"}
# {"level":30,"time":1798652178910,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","req":{"method":"POST","url":"/api/partner/events/nao-existe/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178911,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-2","res":{"statusCode":422},"responseTime":0.39733499999988453,"msg":"request completed"}
# {"level":30,"time":1798652178911,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","req":{"method":"POST","url":"/api/partner/events/nao-existe/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# {"level":30,"time":1798652178911,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-3","res":{"statusCode":404},"responseTime":0.5627520000000459,"msg":"request completed"}
# {"level":30,"time":1798652178912,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-4","req":{"method":"POST","url":"/api/partner/events/76bce9ad-fd5d-4215-ad89-353a9eb6a77e/purchases","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C11: precedência dos erros (422 → 404 → 409)
ok 11 - F7-C11: precedência dos erros (422 → 404 → 409)
  ---
  duration_ms: 171.789165
  type: 'test'
  ...
# {"level":30,"time":1798652179059,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","req":{"method":"GET","url":"/api/partner/tickets/nao-existe","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
# Subtest: F7-C12: GET ticket inexistente → 404 ticket_not_found
ok 12 - F7-C12: GET ticket inexistente → 404 ticket_not_found
  ---
  duration_ms: 146.925622
  type: 'test'
  ...
# {"level":30,"time":1798652178912,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-4","res":{"statusCode":409},"responseTime":0.703961000000163,"msg":"request completed"}
# {"level":30,"time":1798652179059,"pid":12,"hostname":"bfdfc8ae891e","reqId":"req-1","res":{"statusCode":404},"responseTime":0.2802090000000135,"msg":"request completed"}
1..12
# tests 12
# suites 0
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 2157.465425
```
