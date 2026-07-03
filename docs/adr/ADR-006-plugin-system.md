# ADR-006 — Plugin System

| Campo | Valor |
|------|------|
| ID | ADR-006 |
| Título | Plugin System |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform precisa suportar integrações com sistemas externos e funcionalidades variáveis, como:

- HTTP requests;
- provedores de IA;
- bancos de dados;
- filas;
- serviços externos;
- lógica customizada.

Essas funcionalidades não devem fazer parte do núcleo da plataforma.

---

# 2. Problema

Sem um sistema de plugins:

- o core da plataforma cresce indefinidamente;
- integrações externas quebram o domínio;
- mudanças em integrações afetam o runtime;
- o sistema perde modularidade;
- extensões exigem alterações no código base.

---

# 3. Decisão

A FlowForge Platform adota um **Plugin System baseado em contratos formais e isolamento de execução**.

Plugins são módulos independentes que estendem a plataforma sem modificar o core.

---

# 4. Definição de Plugin

Um Plugin é uma unidade independente que:

- expõe funcionalidades;
- implementa interfaces definidas pela plataforma;
- não altera o core;
- pode ser carregado dinamicamente.

---

# 5. Tipos de Plugins

## 5.1 Action Plugins

Executam ações dentro de workflows.

Exemplos:

- HTTP Request
- Send Email
- Call API
- Transform Data

---

## 5.2 Integration Plugins

Conectam sistemas externos.

Exemplos:

- PostgreSQL
- Redis
- Kafka
- MongoDB

---

## 5.3 Runtime Plugins

Estendem o comportamento do Runtime.

Exemplos:

- Scheduler
- Retry policy
- Circuit breaker

---

## 5.4 AI Plugins

Fornecem capacidades de IA.

Exemplos:

- LLM calls
- Embeddings
- Image generation

---

# 6. Plugin Interface

Todo plugin deve implementar um contrato padrão:

```ts id="i4k8qp"
interface FlowForgePlugin {
  id: string;
  version: string;

  register(context: PluginContext): void;

  execute(input: PluginInput): Promise<PluginOutput>;
}
```

---

# 7. Plugin Context

O contexto fornecido ao plugin contém:

- logger;
- configuration;
- secrets (controlados);
- runtime metadata;
- execution context;
- event bus.

---

# 8. Isolamento

Plugins devem ser executados em ambiente isolado.

Eles NÃO podem:

- acessar memória interna do runtime;
- modificar Execution Plan;
- alterar estado global diretamente;
- acessar outros plugins diretamente.

---

# 9. Segurança

Cada plugin deve declarar suas capacidades:

Exemplos:

- network access
- filesystem access
- external APIs
- execution time limits

O Runtime valida permissões antes da execução.

---

# 10. Lifecycle de Plugins

## 10.1 Load

Plugin é carregado pelo Runtime.

## 10.2 Register

Plugin registra suas capacidades.

## 10.3 Execute

Plugin executa ações sob demanda.

## 10.4 Unload

Plugin pode ser removido sem afetar execução atual.

---

# 11. Execução em Workflow

Plugins são invocados via WFIS:

```text id="w9m3qp"
CALL_PLUGIN → plugin_id → input
```

---

# 12. Versionamento de Plugins

Plugins são versionados independentemente da plataforma.

Uma execução sempre referencia:

- plugin id
- plugin version

---

# 13. Benefícios

## 13.1 Extensibilidade infinita

Novas funcionalidades sem alterar o core.

---

## 13.2 Isolamento de risco

Falhas em plugins não quebram a plataforma.

---

## 13.3 Evolução independente

Plugins podem evoluir separadamente.

---

## 13.4 Ecossistema

Permite criação de marketplace de plugins.

---

# 14. Limitações

## 14.1 Overhead de abstração

Chamadas passam por camada intermediária.

---

## 14.2 Complexidade de segurança

Necessário controle rigoroso de permissões.

---

# 15. Relação com outros ADRs

Depende de:

- ADR-003 — Runtime Stateless Design
- ADR-005 — Typed Graph
- ADR-012 — Virtual Machine

---

# 16. Decisão Final

A FlowForge Platform adota um sistema de plugins baseado em contratos formais, isolamento de execução e versionamento independente, garantindo extensibilidade sem comprometer o núcleo da plataforma.