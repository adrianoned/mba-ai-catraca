# F3 — Gateway · Contrato

Contrato exercitado pelo avaliador (agente separado do implementador).

## Pré-requisitos de ambiente

- Repositório clonado; ambiente padrão (Docker + Compose, `docker-compose` nesta máquina).
- F1 e F2 já na `main`.

## Itens verificáveis

| ID | Item | Comando / observação | Critério PRD |
|----|------|----------------------|--------------|
| F3-C1 | `settleDueTickets` aprova ingresso vencido (cartão 0001 → `confirmed`) | teste | F3-A1 (R08) |
| F3-C2 | `settleDueTickets` recusa ingresso vencido (cartão 0004 → `declined`) | teste | F3-A1 (R08) |
| F3-C3 | `settleDueTickets` não liquida ingresso cujo `gateway_responds_at` está no futuro | teste | F3-A2 (R08) |
| F3-C4 | Resposta tardia não muda status: ingresso cancelado continua `cancelled` mesmo vencido | teste | F3-A3 (R11) |
| F3-C5 | `startGatewayPoller` liquida ingressos ao longo do tempo | teste com intervalo curto | F3-A2 (R08) |

## Observações

- Para os testes serem determinísticos (sem esperar 3s/35s), o `gateway_responds_at` é forçado para
  o passado via SQL antes de chamar `settleDueTickets`.
- O critério cross-feature F3×F2 (resposta tardia após cancelamento) é exercitado no C4 e,
  de ponta a ponta, no Fluxo do avaliador (passos 12–14).
