# ADR-005 — Typed Graph

| Campo | Valor |
|------|------|
| ID | ADR-005 |
| Título | Typed Graph |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform executa workflows baseados em fluxos de execução.

Esses fluxos são naturalmente representados como grafos direcionados.

No entanto, grafos simples não são suficientes para garantir:

- validação estrutural;
- segurança de execução;
- previsibilidade;
- compilação eficiente;
- otimizações.

Por isso, é necessário um modelo de grafo tipado.

---

# 2. Problema

Sem um grafo tipado:

- conexões inválidas entre nós podem ocorrer;
- erros só aparecem em runtime;
- o compilador não consegue otimizar fluxo;
- a execução se torna imprevisível;
- validação estrutural é limitada.

---

# 3. Decisão

A FlowForge Platform adota um modelo de **Typed Directed Graph (TDG)** para representar workflows.

Cada Node e cada Edge possuem tipos explícitos e validados em tempo de compilação.

---

# 4. Definição do Grafo

Um Workflow é representado como:

```text id="x9k2qp"
Graph G = (N, E)

N = Nodes
E = Edges (Connections)
```

---

# 5. Nodes

Cada Node possui:

- ID único
- Tipo
- Input Ports
- Output Ports
- Schema de validação
- Metadata

Exemplo conceitual:

```json id="n4k9zp"
{
  "id": "node_1",
  "type": "http.request",
  "inputs": ["in"],
  "outputs": ["success", "error"]
}
```

---

# 6. Edges

Edges representam conexões entre nodes.

Cada Edge conecta:

- output port → input port

Exemplo:

```text id="e8m3qp"
node_1.success → node_2.in
```

---

# 7. Tipagem de Nodes

Cada Node possui um tipo formal definido na FlowForge Language (FFL).

Exemplos:

- `http.request`
- `condition.if`
- `data.transform`
- `event.emit`
- `workflow.start`

---

# 8. Tipagem de Ports

Cada port possui um tipo de dado associado.

Exemplos:

- string
- number
- boolean
- object
- array
- binary

A conexão entre ports deve respeitar compatibilidade de tipos.

---

# 9. Regras do Grafo

## RG-001 — Direcionalidade

O grafo é sempre direcionado.

Não existem ciclos implícitos sem controle.

---

## RG-002 — Validação de Tipos

Conexões entre nodes devem respeitar compatibilidade de tipos.

---

## RG-003 — Execução Determinística

Dado o mesmo grafo e entrada, a execução deve ser previsível.

---

## RG-004 — Grafo Acíclico Controlado

Ciclos só são permitidos quando explicitamente definidos pela linguagem.

---

## RG-005 — Port Binding Obrigatório

Todo edge deve conectar explicitamente ports válidos.

---

# 10. Compilação do Grafo

Durante a compilação:

1. Nodes são validados
2. Tipos são verificados
3. Conexões são resolvidas
4. Grafo é otimizado
5. Grafo é convertido para Execution Plan

---

# 11. Relação com WFIS

O grafo NÃO é executado diretamente.

Ele é convertido para:

```text id="wfis1"
Workflow Instruction Set (WFIS)
```

---

# 12. Benefícios

## 12.1 Validação antecipada

Erros são detectados antes da execução.

---

## 12.2 Otimização de execução

O compilador pode reorganizar fluxos.

---

## 12.3 Segurança estrutural

Conexões inválidas são impossíveis.

---

## 12.4 Base para VM

O grafo serve como entrada para geração de instruções WFIS.

---

# 13. Limitações

## 13.1 Complexidade inicial

Tipagem aumenta a complexidade da definição.

---

## 13.2 Overhead de compilação

Validação de tipos adiciona custo no compile-time.

---

# 14. Relação com outros ADRs

Este documento depende de:

- ADR-001 — Layered Architecture
- ADR-002 — Clean Architecture
- ADR-004 — Workflow Versioning

E alimenta:

- ADR-010 — Compiler
- ADR-012 — Virtual Machine
- SPEC-002 — Workflow Graph

---

# 15. Decisão Final

A FlowForge Platform adota um modelo de **Typed Directed Graph**, onde todos os workflows são representados como grafos com nodes e edges fortemente tipados, garantindo validação, previsibilidade e segurança antes da execução.