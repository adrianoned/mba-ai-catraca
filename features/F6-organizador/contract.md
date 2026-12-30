# F6 — Organizador · Contrato

Contrato exercitado pelo avaliador (agente separado do implementador). Itens verificáveis por
**comando** (`node --test`) e por **resposta HTTP** (`app.inject`).

## Pré-requisitos de ambiente

- Repositório clonado; ambiente padrão (Docker + Compose, `docker-compose` nesta máquina).
- F1, F2 e F4 já na `main`.

## Itens verificáveis

| ID | Item | Comando / observação | Critério PRD |
|----|------|----------------------|--------------|
| F6-C1 | `GET /organizador` (organizador logado) lista os próprios eventos e exibe o formulário de criação | `app.inject` com cookie de organizador; assert no HTML | F6-A1 (R04) |
| F6-C2 | `POST /organizador/eventos` cria evento (conversão datetime-local → ISO e reais → cents) e redireciona p/ a página de gestão | login organizador + POST; assert 302 + evento no banco | F6-A1 (R04) |
| F6-C3 | `POST /organizador/eventos` com data no passado re-renderiza o formulário com mensagem de erro e não cria evento | POST com `startsAt` passado; assert no HTML + ausência no banco | F1-A1 (R01) |
| F6-C4 | Página de gestão opera o evento via F1: editar, publicar e cancelar refletem no estado | POSTs em `/:id`, `/:id/publicar`, `/:id/cancelar`; assert via `getEvent` | F6→F1 (R04/R11) |
| F6-C5 | Check-in aplica as mensagens de R10 na ordem definida (inválido, evento cancelado, não confirmado, já utilizado, liberada) | `checkIn` + rota de check-in; assert na mensagem e em `checked_in` | F6-A2 (R10) |
| F6-C6 | Painel soma Confirmados, Pendentes, Check-ins, Vagas disponíveis, Receita (snapshot) e Estornados a partir dos status de F2 | `panel` + página de gestão; assert nos números | F6-A3 (R12) |
| F6-C7 | Página de gestão de evento cancelado não permite editar (sem formulário/botões) e mantém o painel | cancela + GET `/:id`; assert HTML | F6-A4 (R11) |
| F6-C8 | Isolamento: segundo organizador/participante/visitante não vê nem opera evento alheio | login do outro ator + GET/POST em `/:id`; assert 404 ou 302 `/login` | F6→F4 (R13) |

## Observações

- C2 cobre a conversão `reais → priceCents` e `datetime-local → ISO` exigidas pelo fluxo.
- C3 é a validação de data passada que, na UI, re-renderiza o formulário (a regra de negócio mora
  em F1 `createEvent`).
- C6 inclui a Receita como soma do `price_cents` do ingresso (snapshot), não do preço atual do
  evento (F1-A5/R03).
- C8 exercita o isolamento de R13 tanto na lista (`/organizador`) quanto no URL direto de gestão.
