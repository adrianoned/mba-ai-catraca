# F1 — Eventos · Contrato

Contrato exercitado pelo avaliador (agente separado do implementador). Pré-requisito: ambiente com
`node` (o container do projeto já o tem). Itens verificáveis por **comando** (`node --test`) com
saída observável (pass/fail) e, quando relevante, por inspeção de estado no banco.

## Pré-requisitos de ambiente

- Repositório clonado; dependências instaladas (`npm ci` dentro do container, ou o ambiente padrão do
  projeto via `./harness/up.sh`).
- Banco SQLite inicializado (`createDb`), com o schema da fundação.

## Itens verificáveis

| ID | Item | Comando / observação | Critério PRD |
|----|------|----------------------|--------------|
| F1-C1 | `createEvent` rejeita `startsAt` no passado | teste lança erro com data de ontem | F1-A1 (R01) |
| F1-C2 | `createEvent` rejeita `capacity < 1` e `priceCents ≤ 0` | teste lança erro | F1-A1 (R01) |
| F1-C3 | Evento nasce `draft` e **não** aparece em `listPublishedEvents` | teste cria e lista | F1-A3 (R02) |
| F1-C4 | `publishEvent` torna o evento visível em `listPublishedEvents` | teste publica e lista | F1-A4 (R02) |
| F1-C5 | `updateEvent` rejeita `startsAt` no passado | teste lança erro | F1-A2 (R01) |
| F1-C6 | `updateEvent` rejeita reduzir lotação abaixo das vagas ocupadas; aceita aumentar | teste com ingressos `pending`/`confirmed` | F1-A5 (R03) |
| F1-C7 | `updateEvent` de preço é aceita e persiste o novo preço | teste muda preço e lê | F1-A5 (R03) |
| F1-C8 | `cancelEvent` é irreversível: editar/publicar/cancelar de novo falham | teste após cancelar | F1-A6 (R11) |
| F1-C9 | `cancelEvent` vira `confirmed→refunded` e `pending→cancelled` em uma transação | teste cria ingressos e cancela | F1-A7 (R11) |
| F1-C10 | `getEvent` retorna `name`, `startsAt`, `location`, `capacity`, `priceCents`, `status` | teste lê campos | F1-A1/R04 |

## Observações

- Os itens C6 e C9 criam ingressos diretamente na tabela `tickets` (fixtures), pois a criação de
  ingresso é de F2 (wave seguinte); aqui só se valida o comportamento de F1 diante deles.
- O critério cross-feature F1×F2 (R03 "lotação × vagas" exercitado na página de gestão) será coberto
  no contrato de F6, quando as superfícies se encontrarem.
