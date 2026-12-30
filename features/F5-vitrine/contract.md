# F5 — Vitrine & Meus ingressos · Contrato

Contrato exercitado pelo avaliador (agente separado do implementador). Itens verificáveis por
**comando** (`node --test`) e por **resposta HTTP** (`app.inject`).

## Pré-requisitos de ambiente

- Repositório clonado; ambiente padrão (Docker + Compose, `docker-compose` nesta máquina).
- F1, F2 e F4 já na `main`.

## Itens verificáveis

| ID | Item | Comando / observação | Critério PRD |
|----|------|----------------------|--------------|
| F5-C1 | `GET /` lista eventos publicados e não lista rascunho/cancelado | `app.inject` + assert no HTML | F5-A1 (R02) |
| F5-C2 | `GET /` é público (visitante sem login acessa) | `app.inject` sem cookie → 200 | F5-A1 (R13) |
| F5-C3 | Participante compra na vitrine → cria ingresso `pending` que aparece em "Meus ingressos" | login + POST compra + GET meus-ingressos | F5-A2 (R06) |
| F5-C4 | "Meus ingressos" mostra evento, status e código | assert no HTML | F5-A3 (R09) |
| F5-C5 | Sem vaga, a vitrine exibe "Ingressos esgotados" | evento lotado + GET / | F5-A4 (R07) |
| F5-C6 | Visitante não acessa "Meus ingressos" (redirecionado p/ login) | `app.inject` sem cookie → 302 | F5-A1 (R13) |
| F5-C7 | Registro via interface cria conta e abre sessão | POST /registrar → 302 + cookie | F5-A2 (R13) |

## Observações

- O critério cross-feature F5×F2 (comprar ocupa vaga e aparece em "Meus ingressos") é coberto por
  F5-C3/C4. A confirmação assíncrona (pending→confirmed após o gateway) é de F3 e do fluxo final.
