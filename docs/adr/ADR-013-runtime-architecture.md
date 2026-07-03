# ADR-013 — Runtime Architecture

| Campo | Valor |
|------|------|
| ID | ADR-013 |
| Título | Runtime Architecture |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform executa workflows através de uma cadeia composta por:

- Compiler (ADR-010)
- Execution Plan (ADR-009)
- WFIS (ADR-011)
- Virtual Machine (ADR-012)

A Virtual Machine executa instruções, mas não gerencia infraestrutura.

É necessário um componente responsável por **orquestrar execução, integração e persistência**.

Esse componente é o **FlowForge Runtime (FRT)**.

---

# 2. Problema

Sem um Runtime bem definido:

- a Virtual Machine teria que lidar com infraestrutura;
- o estado ficaria acoplado à execução;
- escalabilidade seria limitada;
- plugins e storage seriam inconsistentes;
- não haveria controle de lifecycle de execuções;
- o sistema perderia coordenação central.

---

# 3. Decisão

A FlowForge Platform define o **Runtime como um orquestrador stateless de execução**.

O Runtime NÃO executa lógica de workflow diretamente.

Ele coordena:

- execução da VM;
- carregamento de WFIS;
- persistência de estado;
- integração com plugins;
- eventos e observabilidade.

---

# 4. Definição

O Runtime é um componente de coordenação responsável por:

- iniciar execuções;
- recuperar estado;
- fornecer WFIS para a VM;
- persistir resultados;
- emitir eventos;
- integrar sistemas externos.

---

# 5. Responsabilidades

## 5.1 Orquestração de Execuções

O Runtime:

- recebe requests de execução;
- cria Execution Context;
- carrega Execution Plan;
- inicia a VM.

---

## 5.2 Gerenciamento de Estado

O Runtime:

- lê estado do State Store;
- escreve checkpoints;
- recupera execuções interrompidas.

---

## 5.3 Integração com Virtual Machine

O Runtime:

- fornece WFIS para a VM;
- inicia execução;
- recebe eventos da VM;
- persiste resultados.

---

## 5.4 Integração com Plugins

O Runtime:

- registra plugins;
- fornece contexto de execução;
- valida permissões;
- coordena chamadas externas.

---

## 5.5 Event Bus

O Runtime gerencia:

- eventos de execução;
- eventos de sistema;
- eventos de plugins;
- logs estruturados.

---

# 6. Arquitetura do Runtime

```text id="arch1"
Request
   ↓
Runtime (FRT)
   ↓
Load Execution Plan
   ↓
Load WFIS
   ↓
Virtual Machine (FVM)
   ↓
Plugins / External Systems
   ↓
State Store
```

---

# 7. Stateless Design

O Runtime segue o princípio:

> Nenhum estado crítico é mantido em memória local.

Ele pode ser reiniciado sem perda de consistência.

---

# 8. Lifecycle de Execução

## 8.1 Start

- recebe trigger (HTTP, event, schedule)
- cria Execution ID
- carrega workflow version

---

## 8.2 Prepare

- busca Execution Plan
- valida compatibilidade
- carrega WFIS

---

## 8.3 Execute

- inicia Virtual Machine
- monitora execução
- captura eventos

---

## 8.4 Persist

- salva estado incremental
- registra logs e métricas
- atualiza execution status

---

## 8.5 Finalize

- encerra execução
- emite resultado final
- libera recursos

---

# 9. Escalabilidade

O Runtime foi projetado para:

- execução horizontal;
- múltiplas instâncias simultâneas;
- ambientes serverless;
- execução distribuída.

---

# 10. Idempotência

Execuções iniciadas pelo Runtime devem ser:

- idempotentes;
- reexecutáveis;
- recuperáveis.

---

# 11. Segurança

O Runtime controla:

- permissões de plugins;
- acesso a recursos externos;
- limites de execução;
- isolamento de workflows.

---

# 12. Observabilidade

O Runtime deve expor:

- logs estruturados;
- traces de execução;
- métricas de performance;
- eventos de sistema.

---

# 13. Relação com outros ADRs

Depende de:

- ADR-012 — Virtual Machine
- ADR-011 — WFIS
- ADR-009 — Execution Plan
- ADR-006 — Plugin System

---

# 14. Benefícios

## 14.1 Separação clara

Runtime não executa lógica de workflow.

---

## 14.2 Escalabilidade

Pode ser distribuído horizontalmente.

---

## 14.3 Resiliência

Falhas não afetam estado global.

---

## 14.4 Integração flexível

Plugins e sistemas externos desacoplados.

---

# 15. Limitações

## 15.1 Complexidade de coordenação

Runtime se torna orquestrador crítico.

---

## 15.2 Dependência de storage externo

Performance depende de sistemas externos.

---

# 16. Decisão Final

A FlowForge Platform define o Runtime como um orquestrador stateless responsável por coordenar execução de workflows, integrar Virtual Machine, plugins e storage, sem manter estado crítico em memória.