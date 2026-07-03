# ADR-008 — Workflow Representations

| Campo | Valor |
|------|------|
| ID | ADR-008 |
| Título | Workflow Representations |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

Na FlowForge Platform, workflows passam por múltiplas etapas antes de serem executados.

Essas etapas envolvem:

- criação;
- validação;
- compilação;
- otimização;
- execução.

Cada etapa exige uma representação diferente do workflow.

---

# 2. Problema

Sem múltiplas representações formais:

- o runtime depende de estruturas de edição;
- o compilador trabalha diretamente em JSON bruto;
- otimizações são difíceis;
- validação fica limitada;
- não há separação clara entre design e execução;
- o sistema se torna acoplado ao formato de entrada.

---

# 3. Decisão

A FlowForge Platform define formalmente **cinco representações distintas de um Workflow**.

Cada uma possui responsabilidade e ciclo de vida próprios.

---

# 4. Representações Oficiais

## 4.1 Workflow Source

Representação editável pelo usuário.

Exemplos:

- JSON
- YAML
- Editor visual
- API

Características:

- não confiável para execução direta;
- pode conter erros;
- é mutável;
- é versionado.

---

## 4.2 Workflow Definition

Representação estruturada e validada da linguagem (FFL).

Características:

- independente de formato;
- já validado;
- estruturado semanticamente;
- pronto para compilação.

---

## 4.3 Workflow Graph

Representação em grafo tipado (ADR-005).

Características:

- nodes e edges explicitamente definidos;
- tipagem forte;
- validação estrutural completa;
- base para compilação.

---

## 4.4 Execution Plan

Representação otimizada para execução.

Características:

- derivado do Workflow Graph;
- contém otimizações;
- pronto para VM;
- independente do formato original;
- imutável.

---

## 4.5 Workflow Instruction Set (WFIS)

Representação final executável pela Virtual Machine.

Características:

- linguagem de baixo nível da plataforma;
- independente de Nodes;
- independente de Graph;
- executado pela FVM;
- determinístico.

---

# 5. Pipeline de Transformação

```text id="w2k9qp"
Workflow Source
      ↓
Workflow Definition
      ↓
Workflow Graph
      ↓
Execution Plan
      ↓
WFIS
      ↓
Virtual Machine Execution
```

---

# 6. Regras de Transformação

## RT-001 — Não execução de Source

Workflow Source NUNCA é executado diretamente.

---

## RT-002 — Validação obrigatória

Toda transformação entre níveis deve ser validada.

---

## RT-003 — Imutabilidade do Execution Plan

Execution Plan NÃO pode ser modificado após criação.

---

## RT-004 — WFIS como camada final

WFIS é a única representação executada pela Virtual Machine.

---

## RT-005 — Perda controlada de informação

Cada etapa pode:

- otimizar;
- normalizar;
- simplificar;

mas nunca introduzir comportamento não definido.

---

# 7. Responsabilidades por Camada

| Representação | Responsabilidade |
|--------------|----------------|
| Source | Entrada do usuário |
| Definition | Validação semântica |
| Graph | Estrutura lógica |
| Execution Plan | Otimização |
| WFIS | Execução |

---

# 8. Benefícios

## 8.1 Separação clara de responsabilidades

Cada etapa tem um propósito único.

---

## 8.2 Otimização independente

O compilador pode melhorar o fluxo sem afetar o source.

---

## 8.3 Execução previsível

WFIS garante determinismo total.

---

## 8.4 Flexibilidade de entrada

Múltiplos formatos podem gerar a mesma definição.

---

## 8.5 Base para ferramentas

Permite:

- debugger;
- visualizador;
- profiler;
- replay de execução.

---

# 9. Limitações

## 9.1 Complexidade adicional

Mais camadas aumentam complexidade do sistema.

---

## 9.2 Custo de compilação

Pipeline completo adiciona overhead no build.

---

# 10. Relação com outros ADRs

Depende de:

- ADR-005 — Typed Graph
- ADR-007 — Node Manifest
- ADR-010 — Compiler
- ADR-012 — Virtual Machine

---

# 11. Decisão Final

A FlowForge Platform define formalmente cinco representações distintas de Workflow (Source, Definition, Graph, Execution Plan e WFIS), cada uma com responsabilidade própria e sem sobreposição de funções, garantindo separação clara entre criação, validação, compilação e execução.