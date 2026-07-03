# ADR-010 — Workflow Compiler

| Campo | Valor |
|------|------|
| ID | ADR-010 |
| Título | Workflow Compiler |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform possui múltiplas representações de workflow:

- Workflow Graph (ADR-005)
- Execution Plan (ADR-009)
- Workflow Instruction Set — WFIS (ADR-013)

Para garantir execução consistente e otimizada, é necessário um componente responsável por transformar essas representações.

Esse componente é o **Workflow Compiler (WFC)**.

---

# 2. Problema

Sem um compilador formal:

- o Runtime teria que interpretar workflows dinamicamente;
- não haveria otimização de execução;
- validação seria parcial;
- Execution Plans seriam inconsistentes;
- WFIS não seria gerado de forma determinística;
- performance seria imprevisível.

---

# 3. Decisão

A FlowForge Platform adota um **Workflow Compiler determinístico e multi-estágio**.

O compilador é responsável por transformar:

```text id="flow1"
Workflow Graph → Execution Plan → WFIS
```

---

# 4. Definição

O Workflow Compiler é um componente que:

- valida estrutura do workflow;
- resolve tipos e dependências;
- otimiza o grafo;
- gera Execution Plan;
- converte Execution Plan em WFIS;
- garante determinismo total.

---

# 5. Estágios do Compilador

## 5.1 Parsing Stage

Converte Workflow Definition em estrutura interna.

Responsável por:

- normalização;
- validação sintática;
- preparação para grafo.

---

## 5.2 Graph Construction Stage

Constrói o Workflow Graph (ADR-005).

Responsável por:

- criação de nodes;
- validação de edges;
- verificação de tipos;
- resolução de Node Manifests.

---

## 5.3 Validation Stage

Valida consistência total do grafo.

Inclui:

- validação de tipos;
- verificação de ciclos;
- validação de ports;
- checagem de dependências.

---

## 5.4 Optimization Stage

Aplica otimizações no grafo:

- remoção de nodes redundantes;
- fusão de operações;
- pré-cálculo de expressões;
- simplificação de branches;
- reorganização de execução.

---

## 5.5 Execution Plan Generation

Gera o Execution Plan (ADR-009).

Responsável por:

- linearização do grafo;
- indexação de nodes;
- definição de ordem de execução;
- mapeamento de dependências.

---

## 5.6 WFIS Generation

Converte Execution Plan em WFIS.

Responsável por:

- tradução para instruções de baixo nível;
- preparação para Virtual Machine;
- eliminação de abstrações de alto nível.

---

# 6. Propriedades do Compilador

## 6.1 Determinismo

O mesmo input sempre gera o mesmo output.

---

## 6.2 Pureza funcional

O compilador NÃO depende de estado externo.

---

## 6.3 Idempotência

Compilar múltiplas vezes o mesmo workflow produz o mesmo resultado.

---

## 6.4 Independência de Runtime

O compilador NÃO executa workflows.

Ele apenas transforma representações.

---

# 7. Entradas e Saídas

## Entrada

- Workflow Definition
- Node Manifests
- Plugin registry

## Saída

- Execution Plan
- WFIS
- Compilation metadata

---

# 8. Tratamento de Erros

Erros podem ocorrer em:

- parsing;
- validação;
- tipagem;
- dependências;
- otimização inválida.

Todos os erros devem ser:

- determinísticos;
- rastreáveis;
- vinculados ao Workflow Version.

---

# 9. Cache de Compilação

O compilador pode armazenar resultados baseados em:

- Workflow ID
- Workflow Version
- Plugin versions
- Node Manifests versions

---

# 10. Segurança

O compilador NÃO executa código do usuário.

Ele apenas interpreta estrutura declarativa.

---

# 11. Relação com WFIS

WFIS é sempre gerado pelo compilador.

Ele é a única saída válida para execução pela Virtual Machine.

---

# 12. Benefícios

## 12.1 Performance

Execução mais rápida via pré-processamento.

---

## 12.2 Previsibilidade

Mesma entrada → mesma saída.

---

## 12.3 Escalabilidade

Compilação pode ser distribuída.

---

## 12.4 Separação de responsabilidades

Compilação ≠ execução.

---

# 13. Limitações

## 13.1 Complexidade

Pipeline de compilação é extenso.

---

## 13.2 Custo de processamento

Compilação pode ser pesada em workflows grandes.

---

# 14. Relação com outros ADRs

Depende de:

- ADR-005 — Typed Graph
- ADR-007 — Node Manifest
- ADR-009 — Execution Plan
- ADR-013 — WFIS

Alimenta:

- ADR-012 — Virtual Machine
- ADR-007 — Runtime Stateless Design

---

# 15. Decisão Final

A FlowForge Platform adota um Workflow Compiler multi-estágio, determinístico e puro, responsável por transformar Workflow Graph em Execution Plan e WFIS, garantindo consistência, otimização e separação total entre compilação e execução.