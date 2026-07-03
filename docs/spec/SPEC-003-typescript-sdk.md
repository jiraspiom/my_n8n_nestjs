# SPEC-003 — FlowForge TypeScript SDK

| Campo | Valor |
|------|------|
| ID | SPEC-003 |
| Nome | FlowForge TypeScript SDK |
| Linguagem | TypeScript |
| Público | Developers / Integrators |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform expõe sua funcionalidade via API (SPEC-002), baseada em:

- FFL (SPEC-001)
- Compiler (ADR-010)
- Execution Engine (VM + Runtime)
- Observability + State Store

Para facilitar integração, é necessário um SDK oficial.

---

# 2. Objetivo

O SDK deve permitir:

- criar workflows em FFL;
- validar workflows localmente;
- compilar workflows via API;
- executar workflows;
- acompanhar execuções;
- acessar estado e logs;
- integração tipada com TypeScript.

---

# 3. Princípios

## 3.1 Type-safe

Tudo deve ser fortemente tipado.

---

## 3.2 Developer-first

API simples e previsível.

---

## 3.3 API-driven

SDK é apenas um cliente da API (SPEC-002).

---

## 3.4 Stateless client

O SDK NÃO mantém estado de execução.

---

# 4. Arquitetura do SDK

```text id="sdk-arch"
Developer → SDK → FlowForge API → Runtime → VM → State Store
```

---

# 5. Estrutura do SDK

```
@flowforge/sdk
 ├── client
 ├── workflows
 ├── execution
 ├── compiler
 ├── types
 ├── observability
```

---

# 6. Core Client

## 6.1 Inicialização

```ts id="sdk3"
const client = new FlowForgeClient({
  apiKey: "ff_key_xxx",
  baseUrl: "https://api.flowforge.io"
});
```

---

## 6.2 Responsabilidades

- autenticação
- requests HTTP
- retry logic
- error normalization

---

# 7. Workflow API

## 7.1 Criar Workflow

```ts id="sdk4"
await client.workflows.create({
  id: "order-flow",
  version: "1.0.0",
  source: fflWorkflow
});
```

---

## 7.2 Buscar Workflow

```ts id="sdk5"
const workflow = await client.workflows.get("order-flow");
```

---

## 7.3 Listar versões

```ts id="sdk6"
await client.workflows.versions("order-flow");
```

---

# 8. Execution API

## 8.1 Executar Workflow

```ts id="sdk7"
const execution = await client.executions.start({
  workflowId: "order-flow",
  input: {
    orderId: "123"
  }
});
```

---

## 8.2 Status da execução

```ts id="sdk8"
const status = await client.executions.status(execution.id);
```

---

## 8.3 Cancelar execução

```ts id="sdk9"
await client.executions.cancel(execution.id);
```

---

# 9. FFL Builder (local)

O SDK permite criar workflows programaticamente.

```ts id="sdk10"
const workflow = ffl()
  .workflow("order-flow")
  .version("1.0.0")
  .input("orderId", "string")
  .node("getOrder", {
    type: "http.request",
    inputs: {
      url: "https://api/orders/{orderId}",
      method: "GET"
    }
  })
  .node("validateOrder", {
    type: "data.transform"
  })
  .edge("getOrder.success", "validateOrder.input")
  .build();
```

---

# 10. Types System

SDK exporta tipos gerados automaticamente:

- Workflow
- Node
- Execution
- State
- Plugin

---

# 11. Observability API

## 11.1 Logs

```ts id="sdk11"
const logs = await client.observability.logs(executionId);
```

---

## 11.2 Traces

```ts id="sdk12"
const traces = await client.observability.traces(executionId);
```

---

## 11.3 Events

```ts id="sdk13"
const events = await client.observability.events(executionId);
```

---

# 12. Error Handling

Todos os erros são normalizados:

```ts id="sdk14"
try {
  await client.executions.start(...)
} catch (err) {
  console.log(err.code);
  console.log(err.message);
}
```

---

# 13. Retry Strategy

- retry automático em network failures
- exponential backoff
- idempotency key por execution

---

# 14. Performance Strategy

- batching de requests
- cache local de workflows
- dedup de chamadas

---

# 15. Security

- API Key obrigatória
- tenant isolation
- request signing (opcional futuro)

---

# 16. Multi-Tenant Support

```ts id="sdk15"
const client = new FlowForgeClient({
  apiKey: "ff_key_xxx",
  tenantId: "tenant_123"
});
```

---

# 17. Extensibilidade

SDK permite plugins futuros:

- custom transports
- middleware hooks
- event listeners

---

# 18. Limitations

- depende da API online
- não executa workflows localmente (sem VM local ainda)
- sem offline mode

---

# 19. Benefícios

## 19.1 Developer Experience

API simples e fluida.

---

## 19.2 Type Safety

Integração completa com TypeScript.

---

## 19.3 Redução de complexidade

Abstrai toda arquitetura interna.

---

## 19.4 Padronização

Todos clientes usam o mesmo contrato.

---

# 20. Relação com outros módulos

Depende de:

- SPEC-002 — API Backend
- SPEC-001 — FFL
- ADR-010 — Compiler
- ADR-013 — Runtime
- ADR-016 — Observability

---

# 21. Decisão Final

O FlowForge TypeScript SDK será o cliente oficial da plataforma, fornecendo uma interface tipada, simples e extensível para criação, execução e monitoramento de workflows.