# ADR-015 — State Store Architecture

| Campo | Valor |
|------|------|
| ID | ADR-015 |
| Título | State Store Architecture |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform executa workflows através de:

- Runtime (ADR-013)
- Virtual Machine (ADR-012)
- WFIS (ADR-011)

Durante a execução, o sistema precisa persistir:

- estado de execução;
- checkpoints;
- resultados intermediários;
- eventos;
- histórico para replay.

Isso exige um sistema de armazenamento especializado chamado **State Store**.

---

# 2. Problema

Sem um State Store formal:

- execuções não podem ser retomadas após falhas;
- replay de execução não é possível;
- auditoria fica incompleta;
- escalabilidade é limitada;
- o sistema depende de memória volátil;
- checkpoints são inconsistentes.

---

# 3. Decisão

A FlowForge Platform adota um **State Store append-only, versionado e distribuído**.

Ele é responsável por armazenar todo o estado de execução de workflows de forma imutável.

---

# 4. Definição

O State Store é um sistema de persistência que armazena:

- Execution State;
- Checkpoints;
- Node outputs;
- VM context snapshots;
- Workflow events;
- Metadata de execução.

---

# 5. Princípios

## 5.1 Append-only

Nenhum dado é sobrescrito.

Novos estados são sempre adicionados.

---

## 5.2 Imutabilidade

Estados armazenados não podem ser alterados.

---

## 5.3 Versionamento

Todo estado está vinculado a:

- Workflow ID
- Workflow Version
- Execution ID
- Node ID

---

## 5.4 Consistência eventual

O State Store opera com consistência eventual em sistemas distribuídos.

---

# 6. Estrutura de Dados

## 6.1 Execution State

```json id="st1"
{
  "executionId": "exec_123",
  "workflowId": "wf_001",
  "workflowVersion": "1.0.0",
  "status": "running",
  "startedAt": "2026-06-29T12:00:00Z"
}
```

---

## 6.2 Node State

```json id="st2"
{
  "nodeId": "node_1",
  "executionId": "exec_123",
  "status": "completed",
  "output": { "result": true }
}
```

---

## 6.3 Checkpoint

```json id="st3"
{
  "checkpointId": "cp_456",
  "executionId": "exec_123",
  "vmState": {
    "instructionPointer": 42,
    "stack": [],
    "context": {}
  }
}
```

---

# 7. Tipos de Estado

## 7.1 Execution State

Estado global da execução.

---

## 7.2 Node State

Estado individual de cada node.

---

## 7.3 VM State

Snapshot da Virtual Machine.

---

## 7.4 Workflow State

Estado agregado do workflow.

---

# 8. Checkpointing

A VM e o Runtime podem gerar checkpoints em momentos críticos:

- antes de execução de node;
- após execução de plugin;
- em falhas;
- em pausas manuais.

---

# 9. Replay System

O State Store permite reconstruir execução completa:

```text id="rp1"
State Store → Events + Checkpoints → VM Replay
```

---

# 10. Storage Model

O State Store pode ser implementado sobre:

- bancos NoSQL;
- storage distribuído;
- event streams;
- object storage.

---

# 11. Performance

O sistema é otimizado para:

- gravação massiva;
- leitura sequencial;
- recuperação parcial de estados.

---

# 12. Segurança

O State Store deve proteger:

- dados sensíveis;
- secrets mascarados;
- tokens;
- payloads criptografados.

---

# 13. Escalabilidade

O sistema suporta:

- execução paralela de milhões de workflows;
- distribuição geográfica;
- replicação de dados.

---

# 14. Observabilidade

O State Store integra com:

- ADR-016 — Observability Model

Permitindo rastrear:

- mudanças de estado;
- checkpoints;
- falhas de execução.

---

# 15. Benefícios

## 15.1 Recuperação de falhas

Execuções podem ser retomadas.

---

## 15.2 Replay completo

Execuções podem ser reproduzidas.

---

## 15.3 Auditoria

Histórico completo de estado.

---

## 15.4 Escalabilidade

Permite execução distribuída segura.

---

# 16. Limitações

## 16.1 Crescimento de dados

Modelo append-only gera grande volume.

---

## 16.2 Complexidade de consulta

Estados precisam de indexação eficiente.

---

# 17. Relação com outros ADRs

Depende de:

- ADR-013 — Runtime Architecture
- ADR-012 — Virtual Machine
- ADR-016 — Observability Model

---

# 18. Decisão Final

A FlowForge Platform adota um State Store append-only e versionado, responsável por armazenar todo o estado de execução de workflows, permitindo replay, recuperação de falhas, auditoria e escalabilidade distribuída.