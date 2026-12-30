# F2 — Ingressos & Vagas · Contrato

Contrato exercitado pelo avaliador (agente separado do implementador). Itens verificáveis por
**comando** (`node --test`) com saída observável.

## Pré-requisitos de ambiente

- Repositório clonado; ambiente padrão do projeto (Docker + Compose, `docker-compose` nesta máquina).
- A seed e o módulo de eventos (F1, já na `main`) estão disponíveis.

## Itens verificáveis

| ID | Item | Comando / observação | Critério PRD |
|----|------|----------------------|--------------|
| F2-C1 | `occupiedSeats` = pending+confirmed; `availableSeats` = lotação − ocupadas; evento cancelado → 0 | teste com ingressos em vários status | F2-A1 (R05) |
| F2-C2 | `createTicket` cria ingresso `pending` que ocupa vaga imediatamente | teste cria e mede `availableSeats` | F2-A2 (R06) |
| F2-C3 | Cada `createTicket` = exatamente 1 ingresso | teste conta ingressos | F2-A2 (R06) |
| F2-C4 | `createTicket` sem vaga lança `SOLD_OUT` | teste com lotação cheia | F2-A3 (R07) |
| F2-C5 | 30 compras simultâneas sobre lotação 5 → exatamente 5 OK e 25 `sold_out` | rajada via `app.inject` concorrente | F2-A4 (R07) |
| F2-C6 | `confirmTicket` → `confirmed`; `declineTicket` → `declined` e libera a vaga | teste transiciona e mede vaga | F2-A5 (R08) |
| F2-C7 | Códigos de ingresso únicos (e de 8 caracteres) | teste cria N ingressos e compara códigos | F2-A6 (R09) |
| F2-C8 | `createTicket` em evento rascunho/cancelado lança erro | teste | F2-A2 (R02) |
| F2-C9 | `createTicket` grava o preço vigente (snapshot) no ingresso | teste muda preço e compra | F1-A5 (R03) |

## Observações

- O item C5 é a prova de concorrência do R07. A atomicidade vem da transação síncrona do
  better-sqlite3 (conexão única + event loop single-thread); o item C5 a exercita de verdade.
- A **entrega assíncrona** da resposta do gateway (poller + resposta tardia) é de F3, não testada
  aqui; aqui se testa que o ingresso já nasce com a decisão agendada.
