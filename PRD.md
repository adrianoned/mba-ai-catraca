# PRD — Catraca

> Documento de requisitos do produto. Divide o brief em features, declara o que cada uma provê
> e consome, o grafo de dependências, as waves e os critérios de aceite — inclusive os que
> atravessam features. Cada regra do brief (R01 a R13) é citada em pelo menos um critério.

## 1. Visão do produto

A Catraca vende ingressos para eventos pequenos (shows em bar, workshops, meetups). Visitantes
veem a vitrine sem login; participantes criam conta, compram ingressos e veem os próprios ingressos;
organizadores (criados pela seed) criam e operam eventos; parceiros vendem por uma API autenticada
por chave. O pagamento passa por um **gateway simulado** que responde conforme o final do cartão.

A motivação central do desafio: features que funcionam sozinhas e quebram quando se encontram. Este
PRD existe para que cada fronteira entre features seja um contrato testável, não uma suposição.

## 2. Atores

| Ator | Como entra | O que faz |
|---|---|---|
| Visitante | sem login | vê a vitrine de eventos |
| Participante | cria conta (nome, e-mail, senha) | compra ingressos, vê os próprios ingressos |
| Organizador | conta vem da seed (não se cadastra) | cria e opera os próprios eventos |
| Parceiro | sistema externo, chave `X-Api-Key` | vende ingressos pela API de parceiros |

## 3. Status do ingresso

Na interface aparece o rótulo; na API, o valor.

| Rótulo | Valor na API | Quando se aplica |
|---|---|---|
| pendente | `pending` | compra criada, aguardando o gateway |
| confirmado | `confirmed` | o gateway aprovou |
| recusado | `declined` | o gateway recusou |
| cancelado | `cancelled` | estava pendente quando o evento foi cancelado |
| estornado | `refunded` | estava confirmado quando o evento foi cancelado |

Ter passado pelo check-in **não** é status: é informação à parte (campo `checkedIn`).

---

## 4. Features

Cada feature tem um ID, um resumo, o que **provê** (contrato de saída) e o que **consome**
(contrato de entrada). As regras do brief são rastreadas por feature.

### F1 — Eventos

**Resumo**: o agregado de evento e seu ciclo de vida. Regras: **R01, R02, R03, R04, R11**.

- **Provê**: criar evento (nome, data/hora de início, local, lotação inteira ≥ 1, preço > 0);
  validar que a data de início é futura (na criação e na edição); manter o evento como rascunho
  ao nascer; publicar; cancelar (irreversível); editar campos; consultar evento por id; listar
  eventos publicados e não cancelados.
- **Consome**: nada (fundação).

### F2 — Ingressos & Vagas

**Resumo**: o ingresso e a contabilidade de vagas, incluindo a reserva atômica de vaga. Regras:
**R05, R06, R07, R08, R09**.

- **Provê**: criar ingresso (nasce `pending`, já ocupa vaga, respondido sem esperar o gateway);
  código único por ingresso; transição de status (`confirmed`, `declined`); liberar vaga quando
  recusado; `checkedIn` como campo à parte; snapshot do preço vigente no momento da compra;
  `vagasOcupadas(eventId)` = `pending` + `confirmed`; `vagasDisponiveis(eventId)` = lotação −
  ocupadas (zero em evento cancelado); garantir que ocupadas nunca excedem a lotação, mesmo sob
  compras simultâneas.
- **Consome**: **F1** (evento publicado e não cancelado, lotação, preço).

### F3 — Gateway

**Resumo**: liquidação assíncrona simulada. Regras: **R08, R11**.

- **Provê**: dado um ingresso `pending`, responder como `confirmed` (aprova) ou `declined` (recusa)
  conforme o final do cartão, com atraso de 2–5s ou 30–40s; garantir que resposta que chegue após o
  cancelamento do evento não altera o status do ingresso.
- **Consome**: **F2** (ingressos pendentes a liquidar; liberar vaga na recusa).

### F4 — Contas & Acesso

**Resumo**: identidade e autorização. Regras: **R13**.

- **Provê**: conta de participante (nome, e-mail, senha com hash); sessão (cookie); contas de
  organizador vindas da seed; isolamento de organizador (cada um só vê/opera os próprios eventos);
  barreira que impede participante/visitante de acessar a área de organizador.
- **Consome**: nada (fundação).

### F5 — Vitrine & Meus ingressos

**Resumo**: superfície do participante e do visitante. Regras: **R06, R09, R13**.

- **Provê**: vitrine listando eventos publicados e não cancelados; fluxo de compra na vitrine;
  "Meus ingressos" (evento, status e código de cada ingresso comprado); "Ingressos esgotados"
  quando não há vaga.
- **Consome**: **F1** (eventos publicados), **F2** (comprar, listar ingressos), **F4** (sessão).

### F6 — Organizador (gestão, check-in e painel)

**Resumo**: superfície do organizador. Regras: **R04, R10, R12, R13**.

- **Provê**: página de gestão por evento com URL próprio (editar, publicar, cancelar, check-in,
  painel); check-in com as mensagens de R10 na ordem definida; painel com os números de R12.
- **Consome**: **F1** (evento), **F2** (ingressos/vagas), **F4** (sessão do organizador).

### F7 — API de parceiros

**Resumo**: API externa de contrato fixo. Regras: **R02, R05, R07, R08**.

- **Provê**: `GET /api/partner/events` (publicados, com `availableSeats`); `POST
  /api/partner/events/{id}/purchases` (compra de 1 ingresso); `GET /api/partner/tickets/{id}`
  (consulta de ingresso de qualquer canal). Autenticação por `X-Api-Key`; sem chave ou com chave
  inválida → `401 {"error":"unauthorized"}`.
- **Consome**: **F1** (eventos), **F2** (ingressos/vagas).

---

## 5. Grafo de dependências

```
        ┌───────► F2 ───────► F3
F1 ─────┤
        ├───────► F5 (vitrine)
        ├───────► F6 (organizador)
        └───────► F7 (api parceiros)

F4 ─────┴───────► F5, F6
```

Arestas: `F2→F1`, `F3→F2`, `F5→F1`, `F5→F2`, `F5→F4`, `F6→F1`, `F6→F2`, `F6→F4`, `F7→F1`, `F7→F2`.

Não há ciclo: `F1` e `F4` são raízes. A regra R03 (lotação × ocupadas), que poderia criar um ciclo
evento↔ingressos, é tratada como **critério cross-feature F1×F2** (seção 8), resolvido na integração.

## 6. Waves

- **Wave 1 (paralela)**: `F1` + `F4`. Ambas sem dependência; cada uma na própria branch, PRs
  simultâneos. Tocam o bootstrap do servidor → conflito de merge intencional e resolvido.
- **Wave 2**: `F2` (depende de F1).
- **Wave 3 (paralela)**: `F3` + `F5` (dependem de F2).
- **Wave 4 (paralela)**: `F6` + `F7` (dependem de F1, F2; F6 também de F4).

---

## 7. Critérios de aceite por feature

Cada critério é um item verificável. A coluna "Regra" rastreia o brief.

### F1 — Eventos

| ID | Critério | Regra |
|----|----------|-------|
| F1-A1 | Criar evento exige nome, data/hora de início, local, lotação inteira ≥ 1 e preço > 0; data de início no passado é rejeitada na criação. | R01 |
| F1-A2 | Editar evento com data de início no passado é rejeitado. | R01 |
| F1-A3 | Todo evento nasce como rascunho; rascunho não aparece na vitrine nem na API e não aceita compra. | R02 |
| F1-A4 | Publicar torna o evento visível na vitrine e na API e apto a receber compra. | R02 |
| F1-A5 | Alterar o preço vale apenas para compras feitas depois da alteração (snapshot no ingresso). | R03 |
| F1-A6 | Cancelar um evento publicado é irreversível: sai da vitrine e da API, não vende mais e não pode ser editado nem republicado. | R11 |
| F1-A7 | Em até 10 segundos do cancelamento, ingressos `confirmed` passam a `refunded` e `pending` a `cancelled`. | R11 |

### F2 — Ingressos & Vagas

| ID | Critério | Regra |
|----|----------|-------|
| F2-A1 | `vagasOcupadas` = ingressos `pending` + `confirmed`; `vagasDisponiveis` = lotação − ocupadas; evento cancelado tem disponíveis = 0. | R05 |
| F2-A2 | Cada compra é de um ingresso; nasce `pending`, já ocupa vaga e é respondida sem esperar o gateway. | R06 |
| F2-A3 | Sem vaga disponível, a compra é recusada (vitrine exibe "Ingressos esgotados"; API responde `sold_out`). | R07 |
| F2-A4 | As vagas ocupadas nunca passam da lotação, inclusive sob compras simultâneas. | R07 |
| F2-A5 | Gateway aprova → `confirmed`; recusa → `declined` e a vaga é liberada. | R08 |
| F2-A6 | Cada ingresso tem um código único, usado no check-in. | R09 |

### F3 — Gateway

| ID | Critério | Regra |
|----|----------|-------|
| F3-A1 | Cartão final 0001/0003 → aprova (`confirmed`); 0002/0004 ou outro final → recusa (`declined`). | R08 |
| F3-A2 | Resposta com atraso de 2–5s (finals 0001/0002/outros) ou 30–40s (0003/0004). | R08 |
| F3-A3 | Resposta que chega após o cancelamento do evento não altera o status de nenhum ingresso. | R11 |

### F4 — Contas & Acesso

| ID | Critério | Regra |
|----|----------|-------|
| F4-A1 | Participante cria conta com nome, e-mail e senha; organizador não se cadastra pelo produto (vem da seed). | R13 |
| F4-A2 | Um organizador só vê e opera os próprios eventos, inclusive ao acessar diretamente o endereço da página de gestão de um evento de outro organizador. | R13 |
| F4-A3 | Participante e visitante não acessam a área de organizador. | R13 |

### F5 — Vitrine & Meus ingressos

| ID | Critério | Regra |
|----|----------|-------|
| F5-A1 | Visitante, sem login, vê a vitrine de eventos publicados (e não cancelados). | R02/R13 |
| F5-A2 | Participante compra na vitrine; a compra ocupa vaga imediatamente e é respondida sem esperar o gateway. | R06 |
| F5-A3 | Em "Meus ingressos", o participante vê o evento, o status e o código de cada ingresso comprado. | R09 |
| F5-A4 | Sem vaga, a vitrine exibe "Ingressos esgotados". | R07 |

### F6 — Organizador

| ID | Critério | Regra |
|----|----------|-------|
| F6-A1 | Cada evento tem página de gestão com URL próprio, onde o organizador edita, publica, cancela, faz o check-in e vê o painel. | R04 |
| F6-A2 | No check-in, a primeira situação verdadeira da lista de R10, na ordem, define a mensagem exibida. | R10 |
| F6-A3 | O painel mostra: Confirmados (incluindo os que já fizeram check-in), Pendentes, Check-ins, Vagas disponíveis, Receita (preço vigente por compra) e Estornados. | R12 |
| F6-A4 | A página de gestão de um evento cancelado não permite editar. | R11 |

### F7 — API de parceiros

| ID | Critério | Regra |
|----|----------|-------|
| F7-A1 | `GET /api/partner/events` lista eventos publicados e não cancelados, com `availableSeats` de R05. | R02/R05 |
| F7-A2 | `POST /api/partner/events/{id}/purchases` cria um ingresso (1 por compra) e responde 202 com `ticketId`, `code` e `status:"pending"`. | R06 |
| F7-A3 | Erros da compra, na ordem: corpo inválido → 422 `invalid_request`; evento inexistente/rascunho/cancelado → 404 `event_not_available`; sem vaga → 409 `sold_out`. | R07 |
| F7-A4 | `GET /api/partner/tickets/{id}` retorna ticket de qualquer canal; inexistente → 404 `ticket_not_found`. | R09 |
| F7-A5 | As três rotas exigem `X-Api-Key`; sem chave ou com chave inválida → 401 `unauthorized`. | R13 |

---

## 8. Critérios cross-feature

Um por aresta do grafo. Cada um comprova que o que uma feature provê **chega e funciona** na que
consome.

| Aresta | Critério cross-feature |
|--------|------------------------|
| `F2→F1` | Uma compra feita quando o evento está em rascunho ou cancelado é recusada (F2 respeita o ciclo de vida de F1). (R02) |
| `F3→F2` | A decisão do gateway muda o status do ingresso criado por F2 (`confirmed`/`declined`) e libera a vaga na recusa. (R08) |
| `F3→F2` | Uma resposta do gateway posterior ao cancelamento do evento não altera `cancelled`/`refunded`. (R11) |
| `F5→F1` | A vitrine lista exatamente os eventos que F1 marca como publicados e não cancelados. (R02) |
| `F5→F2` | Comprar na vitrine cria um ingresso `pending` que ocupa vaga e aparece em "Meus ingressos" com evento, status e código. (R06, R09) |
| `F5→F4` | Visitante vê a vitrine sem login; participante autenticado vê "Meus ingressos"; ambos são barrados na área de organizador. (R13) |
| `F6→F1` | A página de gestão opera o evento via F1: editar (validando lotação), publicar e cancelar refletem no estado do evento. (R04, R11) |
| `F6→F2` | O check-in consulta o ingresso por código e marca `checkedIn`; o painel soma os números a partir dos status de F2. (R10, R12) |
| `F6→F4` | A área de organizador exige sessão de organizador e só expõe os eventos do próprio organizador (lista e URL direto). (R13) |
| `F7→F1` | A listagem da API reflete os eventos publicados e não cancelados de F1, com `availableSeats` correto. (R02, R05) |
| `F7→F2` | Compras pela API ocupam vaga e valem para lotação, painel, check-in e cancelamento exatamente como as da vitrine. (R06, R12) |

**Critério cross-feature de R03 (lotação × vagas)**: reduzir a lotação de um evento para um valor
menor que as vagas ocupadas é rejeitado; aumentar é aceito. Este critério é exercitado na integração
F1↔F2, na página de gestão (F6).

---

## 9. Fora de escopo

- Deploy e qualquer ambiente além do local.
- Gateway de pagamento real; e-mail e notificações.
- App mobile e qualidade visual (nenhum critério avalia design).
- Cadastro de organizador pelo produto (contas vêm da seed).
- Mais de um ingresso por compra; mapa de assentos; cancelamento/transferência de ingresso pelo
  participante.
- Atualização em tempo real (recarregar a página para ver o status novo basta).
- Fuso horário: o fluxo só usa datas com pelo menos um dia de folga.
