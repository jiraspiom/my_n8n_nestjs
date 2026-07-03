# ADR-011 — Workflow Instruction Set (WFIS)

| Campo | Valor |
|------|------|
| ID | ADR-011 |
| Título | Workflow Instruction Set (WFIS) |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform executa workflows através de uma Virtual Machine (FVM).

Antes de chegar à execução, workflows são compilados para uma representação intermediária de baixo nível chamada:

> Workflow Instruction Set (WFIS)

---

# 2. Problema

Sem uma camada de instruções:

- a Virtual Machine teria que interpretar grafos diretamente;
- não haveria padronização de execução;
- otimizações seriam limitadas;
- a portabilidade da VM seria comprometida;
- o runtime dependeria de estruturas de alto nível;
- performance seria inconsistente.

---

# 3. Decisão

A FlowForge Platform define o **WFIS como a linguagem intermediária oficial de execução da Virtual Machine**.

WFIS é equivalente a uma “assembly language” da plataforma.

---

# 4. Definição

WFIS é um conjunto de instruções determinísticas e de baixo nível que representam:

- execução de nodes;
- controle de fluxo;
- manipulação de dados;
- chamadas de plugins;
- transições entre estados.

---

# 5. Propriedades do WFIS

## 5.1 Baixo nível

WFIS NÃO contém abstrações de workflow.

Ele contém apenas instruções executáveis.

---

## 5.2 Determinístico

Dado o mesmo Execution Plan, o WFIS gerado é sempre idêntico.

---

## 5.3 Independente de linguagem

WFIS não depende de:

- JSON;
- TypeScript;
- Node.js;
- frameworks.

---

## 5.4 Executável pela VM

WFIS é a única entrada válida para a FlowForge Virtual Machine.

---

# 6. Estrutura de uma Instrução

Cada instrução WFIS contém:

- opcode;
- operands;
- contexto;
- metadata opcional.

Exemplo conceitual:

```json id="i1k9qp"
{
  "op": "CALL_PLUGIN",
  "args": {
    "plugin": "http.request",
    "input": {
      "url": "https://api.example.com",
      "method": "GET"
    }
  }
}
```

---

# 7. Tipos de Instruções

## 7.1 Controle de Fluxo

- JUMP
- IF
- SWITCH
- RETURN

---

## 7.2 Execução de Nodes

- EXEC_NODE
- CALL_PLUGIN
- RESOLVE_INPUT
- EMIT_OUTPUT

---

## 7.3 Manipulação de Dados

- SET
- GET
- TRANSFORM
- MERGE

---

## 7.4 Eventos

- EMIT_EVENT
- WAIT_EVENT
- SUBSCRIBE

---

## 7.5 Execução de Workflow

- START_WORKFLOW
- END_WORKFLOW
- SPAWN_WORKFLOW

---

# 8. Modelo de Execução

WFIS é executado sequencialmente pela Virtual Machine:

```text id="wfis-exec"
WFIS → Instruction Pointer → Execution Context → State Store
```

---

# 9. Execution Context

Cada execução mantém um contexto contendo:

- variáveis locais;
- estado parcial;
- resultados intermediários;
- referências a nodes;
- stack de execução.

---

# 10. Imutabilidade

WFIS NÃO pode ser alterado após geração.

Qualquer mudança requer nova compilação.

---

# 11. Otimização

WFIS pode ser otimizado pelo compilador antes da execução:

- remoção de instruções redundantes;
- compressão de fluxo;
- pré-resolução de valores;
- agrupamento de chamadas.

---

# 12. Segurança

WFIS NÃO permite:

- execução arbitrária de código;
- acesso direto ao sistema operacional;
- manipulação de memória fora do contexto.

---

# 13. Relação com Execution Plan

WFIS é derivado diretamente do Execution Plan:

```text id="flow2"
Execution Plan → WFIS
```

---

# 14. Relação com Virtual Machine

A Virtual Machine:

- NÃO interpreta graphs;
- NÃO interpreta Execution Plan;
- EXECUTA exclusivamente WFIS.

---

# 15. Benefícios

## 15.1 Performance

Execução otimizada de baixo nível.

---

## 15.2 Portabilidade

Qualquer VM compatível pode executar WFIS.

---

## 15.3 Separação de responsabilidades

Compilador gera WFIS, VM executa WFIS.

---

## 15.4 Previsibilidade

Execução determinística e rastreável.

---

# 16. Limitações

## 16.1 Complexidade de design

Requer definição rigorosa de opcodes.

---

## 16.2 Curva de aprendizado

Abstração mais baixa exige entendimento técnico.

---

# 17. Relação com outros ADRs

Depende de:

- ADR-009 — Execution Plan
- ADR-010 — Workflow Compiler

Alimenta:

- ADR-012 — Virtual Machine
- ADR-007 — Runtime Stateless Design

---

# 18. Decisão Final

A FlowForge Platform adota o Workflow Instruction Set (WFIS) como linguagem intermediária oficial de execução, representando workflows em um nível de baixo nível, determinístico e independente de infraestrutura, executável exclusivamente pela Virtual Machine.