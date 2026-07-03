# SPEC-002 — FlowForge API Backend

| Campo | Valor |
|------|------|
| ID | SPEC-002 |
| Nome | FlowForge API Backend |
| Stack | Node.js + TypeScript + NestJS |
| Deploy | Vercel |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform já possui:

- FFL (SPEC-001)
- Compiler (ADR-010)
- Execution Plan (ADR-009)
- WFIS (ADR-011)
- Virtual Machine (ADR-012)
- Runtime (ADR-013)
- Plugins (ADR-006)

Agora é necessário expor isso como um **backend consumível via API HTTP**.

---

# 2. Objetivo

Criar um backend que permita:

- criar workflows (FFL);
- compilar workflows;
- executar workflows;
- monitorar execuções;
- recuperar estado;
- integrar com plugins.

---

# 3. Arquitetura Geral

```text id="api-arch"
Client → API Gateway (NestJS) → Runtime → Compiler → VM → State Store
```

---

# 4. Stack Técnica

- Node.js
- TypeScript
- NestJS (framework principal)
- Vercel (deploy serverless)
- Redis (cache opcional)
- Postgres (metadados)
- Object Storage (states/logs)

---

# 5. Módulos da API

## 5.1 Workflow Module

Responsável por CRUD de workflows.

Endpoints:

- POST /workflows
- GET /workflows/:id
- GET /workflows/:id/versions
- DELETE /workflows/:id

---

## 5.2 Compile Module

Responsável por compilação FFL → Execution Plan → WFIS.

Endpoints:

- POST /workflows/:id/compile
- GET /workflows/:id/compile/status

---

## 5.3 Execution Module

Responsável por executar workflows.

Endpoints:

- POST /executions
- GET /executions/:id
- POST /executions/:id/cancel
- POST /executions/:id/retry

---

## 5.4 Runtime Module

Controla execução ativa.

Endpoints:

- GET /runtime/status
- POST /runtime/start
- POST /runtime/stop

---

## 5.5 Observability Module

Integra logs, traces e eventos.

Endpoints:

- GET /executions/:id/logs
- GET /executions/:id/traces
- GET /executions/:id/events

---

## 5.6 State Module

Acesso ao State Store.

Endpoints:

- GET /state/:executionId
- GET /state/:executionId/checkpoints

---

# 6. Fluxo de Execução

```text id="flow-api"
1. API recebe FFL
2. Runtime chama Compiler
3. Compiler gera Execution Plan
4. Compiler gera WFIS
5. Runtime inicia VM
6. VM executa WFIS
7. State Store persiste execução
8. Observability registra eventos
```

---

# 7. Modelo de Dados

## 7.1 Workflow

```json id="wf1"
{
  "id": "order-flow",
  "version": "1.0.0",
  "source": "FFL",
  "status": "active"
}
```

---

## 7.2 Execution

```json id="ex1"
{
  "executionId": "exec_123",
  "workflowId": "order-flow",
  "status": "running",
  "createdAt": "2026-06-29T12:00:00Z"
}
```

---

# 8. Multi-Tenant Design

A API suporta multi-tenant:

- tenantId obrigatório em todas requisições
- isolamento de dados por namespace
- separação de execution state

---

# 9. Segurança

## 9.1 Auth

- JWT
- API Keys (machine-to-machine)
- OAuth (futuro)

---

## 9.2 Authorization

Controle por:

- tenant
- role
- workflow ownership

---

## 9.3 Rate Limiting

Proteção por:

- tenant
- endpoint
- execution cost

---

# 10. Deploy (Vercel)

A API é serverless:

- stateless
- horizontal scaling automático
- cold start controlado
- edge-ready

---

# 11. Performance Strategy

- cache de Execution Plan
- cache de WFIS
- execução assíncrona
- fila de jobs (opcional)

---

# 12. Error Model

Erros padronizados:

```json id="err1"
{
  "code": "WORKFLOW_COMPILATION_FAILED",
  "message": "Invalid node connection",
  "executionId": "exec_123"
}
```

---

# 13. Observability Integration

API emite:

- logs estruturados
- traces por request
- eventos de execução
- métricas de performance

---

# 14. Resiliência

- retry automático de execução
- fallback de compilação
- circuit breaker em plugins
- timeout global por execução

---

# 15. Limitações

- cold start em funções serverless
- limites de execução Vercel
- concorrência controlada por tenant

---

# 16. Benefícios

## 16.1 API pronta para produto

Interface clara para clientes.

---

## 16.2 Escalabilidade automática

Vercel escala sob demanda.

---

## 16.3 Integração completa

Conecta toda arquitetura FlowForge.

---

## 16.4 Separação total de concerns

API ≠ Runtime ≠ VM ≠ Compiler

---

# 17. Relação com ADRs e SPECs

Depende de:

- SPEC-001 — FFL
- ADR-010 — Compiler
- ADR-012 — Virtual Machine
- ADR-013 — Runtime
- ADR-015 — State Store
- ADR-016 — Observability

---

# 18. Decisão Final

A FlowForge API Backend será construída em NestJS rodando em ambiente serverless (Vercel), expondo toda a cadeia de execução de workflows via HTTP, com suporte completo a compilação, execução, observabilidade e multi-tenancy.