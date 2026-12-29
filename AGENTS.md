# AGENTS.md — Catraca

Porta de entrada para os agentes que trabalham neste repositório. Leia este arquivo antes de
qualquer coisa.

## O que é este projeto

A Catraca vende ingressos para eventos pequenos. O brief tem regras R01–R13 que **só valem se
valerem quando as features se encontram**. O produto é construído em modo agente com Spec-Driven
Development: cada feature tem spec, plano e contrato, e é avaliada por um agente **separado** do
implementador.

- **PRD**: [`PRD.md`](./PRD.md) — features, grafo de dependências, waves e critérios.
- **Plano de execução**: [`PLANO.md`](./PLANO.md) — decisões de arquitetura.
- **Estado do projeto**: [`state.json`](./state.json) — status e relatório mais recente por feature.

## Comandos

| Ação | Comando |
|---|---|
| Subir (build + seed, clone limpo) | `./harness/up.sh` |
| Derrubar | `./harness/down.sh` |
| Rodar os gates (testes) | `./harness/gates.sh` |

- `up` sobe tudo a partir de um clone limpo, com a seed carregada, sem nenhum outro passo.
- `down` encerra tudo o que a subida iniciou.
- `gates` roda os testes automatizados e passa na `main`.

Endereços: produto em `http://localhost:3000`; API de parceiros em `http://localhost:3000/api/partner`.

## Regras do projeto

1. **Quem implementa não avalia.** Cada feature é avaliada contra o seu contrato por um agente de
   contexto vazio. O relatório (data, commit avaliado, ferramenta, modelo, veredito por item com
   evidência) nunca é alterado depois do commit que o criou.
2. **Rastrear as regras.** Cada critério do PRD cita a regra do brief (R01–R13). Contratos mapeiam
   cada critério a pelo menos um item verificável.
3. **Concorrência (R07).** A compra (checar vagas → inserir ingresso `pending`) é uma transação
   síncrona `BEGIN IMMEDIATE`, sem `await` no meio. Prove com a rajada do passo 15 do fluxo.
4. **Gateway simulado.** O modo padrão não usa chave real de pagamento. Resposta pelo final do
   cartão (0001/0003 aprovam; 0002/0004/outros recusam; 0003/0004 levam 30–40s).
5. **Waves.** Implementar na ordem das waves do PRD. Wave paralela = cada feature na própria branch,
   integrada por PR. Conflito de merge faz parte do jogo.
6. **Seed idempotente.** A seed cria 2 organizadores e 1 participante e roda de novo sem erro.
7. **Segurança.** Rode `snyk_code_scan` no código novo gerado e corrija achados antes de fechar a
   feature.

## Mapa dos artefatos

```
.
├── AGENTS.md              ← este arquivo
├── CLAUDE.md              ← aponta para este arquivo
├── README.md              ← como rodar, endereços, credenciais, mapa e PRs
├── PRD.md                 ← features, grafo, waves, critérios
├── PLANO.md               ← decisões de arquitetura
├── state.json             ← estado por feature (status + relatório mais recente)
├── features/
│   ├── F1-eventos/        ← spec.md, plan.md, contract.md, reports/
│   ├── F2-ingressos-vagas/
│   ├── F3-gateway/
│   ├── F4-contas-acesso/
│   ├── F5-vitrine/
│   ├── F6-organizador/
│   └── F7-api-parceiros/
├── src/                   ← o produto (Node + SQLite)
├── tests/                 ← testes automatizados (gates)
├── harness/               ← up.sh, down.sh, gates.sh
├── Dockerfile
└── docker-compose.yml
```

## Regra de ouro do handoff

Quando uma feature consome o que outra provê, o que uma entrega **chega e funciona** na que consome
— isso é provado por um critério cross-feature (seção 8 do PRD) e coberto no contrato de pelo menos
uma das features envolvidas.
