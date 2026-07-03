# SPEC-006 — NestJS Internal API Architecture

| Campo | Valor |
|------|------|
| ID | SPEC-006 |
| Nome | NestJS Internal API Architecture |
| Stack | Node.js + TypeScript + NestJS |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform expõe sua API via SPEC-002, mas precisa de uma arquitetura interna bem definida para implementação real em NestJS.

Este documento define:

- estrutura de módulos
- organização de domínio
- fluxo interno de execução
- integração com Runtime, VM e Compiler
- padrões de infraestrutura

---

# 2. Objetivo

Garantir que a API NestJS seja:

- modular
- escalável
- testável
- desacoplada
- alinhada com Runtime/VM/Compiler
- pronta para serverless (Vercel)

---

# 3. Arquitetura Geral

```text id="arch1"
HTTP Request
   ↓
Controller Layer
   ↓
Application Service Layer
   ↓
Domain Layer
   ↓
Infrastructure Layer
   ↓
External Systems (Runtime / VM / DB / Queue)
```

---

# 4. Estrutura de Pastas

```text id="structure1"
src/
 ├── modules/
 │    ├── workflow/
 │    ├── execution/
 │    ├── compiler/
 │    ├── runtime/
 │    ├── observability/
 │    ├── state/
 │    ├── plugins/
 │
 ├── domain/
 │    ├── entities/
 │    ├── value-objects/
 │    ├── services/
 │
 ├── application/
 │    ├── use-cases/
 │    ├── dto/
 │
 ├── infrastructure/
 │    ├── database/
 │    ├── redis/
 │    ├── queue/
 │    ├── http-clients/
 │
 ├── shared/
 │    ├── errors/
 │    ├── utils/
 │    ├── constants/
 │
 ├── main.ts
```

---

# 5. Módulos da API

## 5.1 WorkflowModule

Responsável por:

- CRUD de workflows
- versões de FFL
- validação inicial

---

## 5.2 ExecutionModule

Responsável por:

- iniciar execuções
- rastrear status
- cancelar/retry
- persistência de execução

---

## 5.3 CompilerModule

Responsável por:

- FFL → Graph
- Graph → Execution Plan
- Execution Plan → WFIS

---

## 5.4 RuntimeModule

Responsável por:

- orquestrar VM
- iniciar execução
- comunicação com worker VM
- controle de lifecycle

---

## 5.5 ObservabilityModule

Responsável por:

- logs
- traces
- eventos
- métricas

---

## 5.6 StateModule

Responsável por:

- checkpoints
- snapshots de execução
- replay data

---

## 5.7 PluginModule

Responsável por:

- registro de plugins
- validação de capabilities
- execução controlada

---

# 6. Fluxo Interno de Execução

## 6.1 Fluxo de execução padrão

```text id="flow1"
Controller
 → ExecutionService
   → RuntimeService
     → CompilerService
       → VM Orchestrator
         → State Store
```

---

# 7. Camada de Aplicação (Use Cases)

Cada ação é encapsulada como Use Case.

Exemplos:

- StartExecutionUseCase
- CompileWorkflowUseCase
- ValidateWorkflowUseCase
- RetryExecutionUseCase

---

# 8. Camada de Domínio

## 8.1 Entidades principais

- Workflow
- Execution
- Node
- Plugin
- StateSnapshot

---

## 8.2 Regras de domínio

- workflows são versionados
- execuções são imutáveis
- nodes são determinísticos
- plugins são capability-based

---

# 9. Infraestrutura

## 9.1 Database

- Postgres (metadados)
- schema versionado

---

## 9.2 Cache

- Redis
- cache de execution plan
- cache de workflows

---

## 9.3 Queue System

- BullMQ (ou equivalente)
- execução assíncrona de workflows
- retry de jobs

---

## 9.4 HTTP Clients

- Runtime Client
- Compiler Client
- VM Client (orquestrador)

---

# 10. Integração com VM

A VM NÃO roda dentro da API.

Ela é chamada via:

```text id="vm1"
RuntimeService → VM Orchestrator → External VM Worker
```

---

# 11. Integração com Compiler

Compiler é tratado como serviço isolado:

```text id="comp1"
CompilerModule → CompilerService → Execution Plan Generator
```

---

# 12. Observabilidade Interna

Cada request gera:

- traceId
- executionId (quando aplicável)
- logs estruturados
- event emission

---

# 13. Middleware Stack

## 13.1 Global Middlewares

- AuthMiddleware
- TenantMiddleware
- LoggingMiddleware
- RateLimitMiddleware

---

# 14. Guards

- JwtAuthGuard
- ApiKeyGuard
- TenantGuard
- RoleGuard

---

# 15. Interceptors

- ResponseTransformInterceptor
- ExecutionTraceInterceptor
- ErrorMappingInterceptor

---

# 16. Error Handling

Sistema padronizado:

```json id="err1"
{
  "code": "EXECUTION_FAILED",
  "message": "VM execution failed",
  "traceId": "abc123"
}
```

---

# 17. Serverless Adaptation (Vercel)

A API é adaptada para:

- stateless execution
- cold start handling
- request isolation
- no in-memory persistence

---

# 18. Performance Strategy

- caching agressivo de workflows
- compilation lazy
- execution async via queue
- connection pooling DB

---

# 19. Security Model

- tenant isolation obrigatório
- plugin execution sandboxed (via Runtime)
- secrets nunca expostos no API layer
- request signing opcional

---

# 20. Test Strategy

- unit tests (domain)
- integration tests (modules)
- e2e tests (API flows)
- mock VM for testing

---

# 21. Observability Integration

Integra diretamente com:

- ADR-016 Observability Model
- external logging providers
- tracing systems

---

# 22. Relação com outros sistemas

Depende de:

- SPEC-001 (FFL)
- SPEC-002 (API Contract)
- SPEC-003 (SDK)
- SPEC-004 (CLI)
- ADR-012 (VM)
- ADR-013 (Runtime)
- ADR-015 (State Store)
- ADR-016 (Observability)

---

# 23. Decisão Final

A FlowForge NestJS API será estruturada em módulos altamente desacoplados seguindo arquitetura em camadas (Controller → Application → Domain → Infrastructure), garantindo escalabilidade, testabilidade e integração perfeita com Runtime, VM e Compiler em ambiente serverless.