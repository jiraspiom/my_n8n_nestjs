# ADR-009 — Execution Plan

| Campo | Valor |
|------|------|
| ID | ADR-009 |
| Título | Execution Plan |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform transforma workflows em múltiplas representações antes da execução.

Após validação e compilação do Workflow Graph, é necessário um formato intermediário otimizado para execução.

Esse formato é chamado de **Execution Plan**.

---

# 2. Problema

Sem um Execution Plan formal:

- o runtime precisaria interpretar o grafo em tempo real;
- não haveria otimizações prévias de execução;
- caching seria difícil;
- replay de execuções seria inconsistente;
- a Virtual Machine teria overhead desnecessário;
- o sistema perderia previsibilidade e performance.

---

# 3. Decisão

A FlowForge Platform define o **Execution Plan como a representação intermediária imutável entre o Graph e o WFIS**.

Ele é o resultado direto da compilação do Workflow Graph.

---

# 4. Definição

O Execution Plan é uma estrutura otimizada que contém:

- grafo linearizado;
- dependências resolvidas;
- nodes indexados;
- metadados de execução;
- informações de otimização;
- mapeamento para WFIS.

---

# 5. Propriedades do Execution Plan

## 5.1 Imutabilidade

Uma vez criado, o Execution Plan:

- NÃO pode ser alterado;
- NÃO pode ser reprocessado diretamente;
- deve ser versionado.

---

## 5.2 Independência de Source

O Execution Plan NÃO depende mais de:

- JSON;
- YAML;
- Workflow Source;
- Workflow Definition.

---

## 5.3 Independência de Runtime

O Execution Plan NÃO depende de:

- instância do Runtime;
- estado de execução;
- memória local.

---

# 6. Estrutura Conceitual

```text id="k9m3qp"
Execution Plan
 ├── Node Index
 ├── Edge Index
 ├── Execution Order
 ├── Dependency Graph
 ├── Metadata
 ├── Optimization Flags
 └── WFIS Mapping
```

---

# 7. Node Index

Contém todos os nodes normalizados e otimizados.

Cada node inclui:

- ID
- tipo
- inputs resolvidos
- outputs resolvidos
- referência ao Node Manifest

---

# 8. Execution Order

O Execution Plan define uma ordem otimizada de execução.

Essa ordem pode ser:

- sequencial;
- paralela;
- condicional.

---

# 9. Dependency Graph Interno

Representa dependências reais entre nodes após análise do compilador.

Esse grafo é otimizado para execução.

---

# 10. Optimization Layer

Durante a criação do Execution Plan, o compilador pode:

- remover nodes redundantes;
- pré-calcular expressões;
- agrupar operações;
- otimizar branches;
- reduzir chamadas externas.

---

# 11. WFIS Mapping

Cada elemento do Execution Plan possui mapeamento direto para instruções WFIS.

Exemplo conceitual:

```text id="wfis-map"
Node → Instruction Sequence
```

---

# 12. Cacheabilidade

Execution Plans são altamente cacheáveis.

Um mesmo Workflow Version sempre gera o mesmo Execution Plan.

---

# 13. Reutilização

Execution Plans podem ser reutilizados por múltiplas execuções simultâneas.

---

# 14. Relação com Virtual Machine

A FlowForge Virtual Machine NÃO interpreta Graph.

Ela executa exclusivamente WFIS gerado a partir do Execution Plan.

---

# 15. Benefícios

## 15.1 Performance

Reduz overhead de execução em runtime.

---

## 15.2 Escalabilidade

Permite distribuição eficiente de execuções.

---

## 15.3 Previsibilidade

Execution Plan é determinístico.

---

## 15.4 Cache

Pode ser armazenado e reutilizado.

---

## 15.5 Debugging

Permite inspeção intermediária antes da execução.

---

# 16. Limitações

## 16.1 Complexidade de compilação

Adiciona etapa intermediária no pipeline.

---

## 16.2 Armazenamento adicional

Execution Plans precisam ser persistidos.

---

# 17. Relação com outros ADRs

Depende de:

- ADR-005 — Typed Graph
- ADR-007 — Node Manifest
- ADR-010 — Compiler

Alimenta:

- ADR-012 — Virtual Machine
- ADR-013 — WFIS

---

# 18. Decisão Final

A FlowForge Platform adota o Execution Plan como representação intermediária imutável e otimizada entre Workflow Graph e WFIS, permitindo cache, performance, execução distribuída e previsibilidade total do sistema.