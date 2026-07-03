# SPEC-001 — FlowForge Language (FFL)

| Campo | Valor |
|------|------|
| ID | SPEC-001 |
| Nome | FlowForge Language (FFL) |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform executa workflows através de uma cadeia formal:

- Workflow Source
- Workflow Definition
- Workflow Graph
- Execution Plan
- WFIS
- Virtual Machine

Para permitir criação, serialização e execução de workflows, é necessário uma linguagem declarativa padronizada.

Essa linguagem é chamada:

> **FlowForge Language (FFL)**

---

# 2. Objetivo

FFL define:

- como workflows são escritos;
- como nodes são conectados;
- como tipos são validados;
- como fluxos são estruturados;
- como plugins são utilizados.

FFL é a **fonte única de verdade (Source of Truth)** da plataforma.

---

# 3. Princípios

## 3.1 Declarativo

FFL descreve o “o quê”, não o “como”.

---

## 3.2 Tipado

Todos os dados são fortemente tipados.

---

## 3.3 Baseado em Graph

Todo workflow é um grafo dirigido.

---

## 3.4 Determinístico

Mesma entrada → mesmo Execution Plan.

---

## 3.5 Independente de Runtime

FFL não depende de implementação.

---

# 4. Estrutura Geral

Um workflow FFL possui:

```text id="ffl1"
workflow {
  id
  version
  inputs
  nodes
  edges
  outputs
}
```

---

# 5. Estrutura Completa

## 5.1 Workflow Root

```json id="ffl2"
{
  "id": "order-workflow",
  "version": "1.0.0",

  "inputs": {
    "orderId": "string"
  },

  "outputs": {
    "status": "string"
  },

  "nodes": [],
  "edges": []
}
```

---

# 6. Nodes

Nodes representam operações.

## 6.1 Definição

```json id="ffl3"
{
  "id": "getOrder",
  "type": "http.request",
  "inputs": {
    "url": "https://api.orders.com/{orderId}",
    "method": "GET"
  },
  "outputs": {
    "success": "order",
    "error": "error"
  }
}
```

---

# 7. Tipos de Node

## 7.1 Built-in Nodes

- http.request
- condition.if
- data.transform
- event.emit

---

## 7.2 Plugin Nodes

- plugin.<id>

Exemplo:

```text id="ffl4"
plugin.sendEmail
```

---

# 8. Edges (Conexões)

Edges conectam saída → entrada.

```json id="ffl5"
{
  "from": "getOrder.success",
  "to": "transformOrder.input"
}
```

---

# 9. Tipagem

## 9.1 Tipos básicos

- string
- number
- boolean
- object
- array

---

## 9.2 Tipos compostos

```text id="ffl6"
Order {
  id: string
  amount: number
}
```

---

## 9.3 Validação

FFL valida:

- compatibilidade de tipos;
- existência de ports;
- consistência de edges.

---

# 10. Fluxo de Execução

FFL NÃO é executado diretamente.

Pipeline:

```text id="flow1"
FFL → Definition → Graph → Execution Plan → WFIS → VM
```

---

# 11. Expressões

FFL suporta expressões simples:

```text id="ffl7"
{{ order.total > 100 }}
```

---

# 12. Condicionais

```json id="ffl8"
{
  "type": "condition.if",
  "condition": "{{ order.total > 100 }}"
}
```

---

# 13. Paralelismo

FFL permite branches paralelos:

```text id="ffl9"
A → B
A → C
```

---

# 14. Plugins

FFL pode invocar plugins:

```json id="ffl10"
{
  "type": "plugin.sendEmail",
  "inputs": {
    "to": "user@email.com"
  }
}
```

---

# 15. Regras de Validação

## RV-001 — Graph válido

FFL deve formar um grafo válido.

---

## RV-002 — Tipagem consistente

Conexões devem ser compatíveis.

---

## RV-003 — Sem execução implícita

Nada executa automaticamente sem node.

---

## RV-004 — IDs únicos

Todos os nodes devem ser únicos.

---

# 16. Compilação

FFL é compilado por:

```text id="ffl-compile"
FFL → Workflow Compiler (ADR-010)
```

---

# 17. Serialização

FFL é serializável em:

- JSON (padrão)
- YAML (opcional futuro)

---

# 18. Debugging

FFL pode ser inspecionado antes da compilação:

- visual graph editor
- dry-run validation
- schema check

---

# 19. Benefícios

## 19.1 Simplicidade

Formato único de definição.

---

## 19.2 Portabilidade

Pode ser usado em qualquer ambiente.

---

## 19.3 Integração

Base para SDKs e APIs.

---

## 19.4 Base para UI

Permite editor visual de workflows.

---

# 20. Limitações

## 20.1 Expressividade limitada

Não é uma linguagem Turing-complete direta.

---

## 20.2 Dependência de compilador

Execução depende do pipeline.

---

# 21. Relação com ADRs

Depende de:

- ADR-005 — Typed Graph
- ADR-010 — Workflow Compiler
- ADR-011 — WFIS
- ADR-012 — Virtual Machine

---

# 22. Decisão Final

A FlowForge Language (FFL) é a linguagem declarativa oficial da plataforma, responsável por definir workflows de forma tipada, estruturada e compilável para execução na FlowForge Virtual Machine.