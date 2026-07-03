# ADR-003 — Runtime Stateless Design

| Campo | Valor |
|------|------|
| ID | ADR-003 |
| Título | Runtime Stateless Design |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform executa workflows através de um componente central chamado **FlowForge Runtime (FRT)**.

Esse componente é responsável por:

- orquestrar execuções;
- coordenar a Virtual Machine (FVM);
- gerenciar eventos;
- iniciar e finalizar execuções;
- integrar plugins e serviços externos.

---

# 2. Problema

Em sistemas tradicionais de workflow engines, o runtime frequentemente mantém estado em memória.

Isso gera problemas como:

- dificuldade de escalar horizontalmente;
- perda de execução em caso de falha;
- inconsistência entre instâncias;
- necessidade de sticky sessions;
- complexidade em recovery de execução;
- acoplamento com infraestrutura local.

---

# 3. Decisão

O FlowForge Runtime será **stateless por design**.

Isso significa que:

> O Runtime NÃO mantém estado persistente em memória entre requisições ou execuções.

Todo estado necessário para execução de workflows deve ser armazenado em componentes externos.

---

# 4. Definição de Stateless

Um componente stateless:

- não depende de memória local para continuidade de execução;
- pode ser replicado infinitamente;
- não perde consistência entre instâncias;
- pode ser reiniciado sem impacto funcional.

---

# 5. Estado da Execução

Todo estado de execução será armazenado em:

- Execution Store
- Workflow Store
- Event Store
- Artifact Store

O Runtime apenas:

- lê estado;
- executa instruções;
- escreve atualizações.

---

# 6. Ciclo de Execução Stateless

```text id="x3k9qp"
Request / Event
      ↓
Runtime (FRT)
      ↓
Load Execution Context (externo)
      ↓
Load Execution Plan (WFIS)
      ↓
Execute via Virtual Machine (FVM)
      ↓
Persist State (externo)
      ↓
Emit Event / Response
```

---

# 7. Responsabilidades do Runtime

O Runtime é responsável apenas por:

- coordenar execução;
- carregar dados necessários;
- invocar a Virtual Machine;
- persistir resultados;
- publicar eventos.

Ele NÃO é responsável por:

- armazenar estado em memória;
- manter sessões ativas;
- gerenciar continuidade lógica de workflows.

---

# 8. Benefícios

## 8.1 Escalabilidade horizontal

Qualquer instância do Runtime pode processar qualquer execução.

---

## 8.2 Alta disponibilidade

Falha de uma instância não interrompe execuções.

---

## 8.3 Recuperação de execução

Execuções podem ser retomadas a partir de estado persistido.

---

## 8.4 Simplicidade operacional

Não há necessidade de:

- sticky sessions;
- cluster state sharing;
- sincronização de memória.

---

## 8.5 Compatibilidade com serverless

O Runtime pode ser executado em:

- Vercel Functions
- AWS Lambda
- containers efêmeros

---

# 9. Limitações

## 9.1 Dependência de storage externo

A performance depende da eficiência do armazenamento de estado.

---

## 9.2 Complexidade de persistência

O sistema deve garantir consistência de estado externo.

---

## 9.3 Latência adicional

Leitura e escrita de estado introduzem overhead.

---

# 10. Estratégia de Persistência

O estado de execução deve ser:

- versionado;
- incremental;
- recuperável;
- consistente.

---

# 11. Idempotência

Todas as operações do Runtime devem ser idempotentes.

Isso garante que reexecuções não gerem efeitos colaterais duplicados.

---

# 12. Recuperação de Falhas

Em caso de falha:

1. estado atual é recuperado do storage;
2. Execution Plan é carregado;
3. execução continua do último checkpoint válido.

---

# 13. Relação com outros ADRs

Este documento depende diretamente de:

- ADR-001 — Layered Architecture
- ADR-002 — Clean Architecture Principles
- ADR-009 — Execution Plan
- ADR-012 — Workflow Virtual Machine

---

# 14. Decisão Final

O FlowForge Runtime será implementado como um componente **stateless por design**, onde todo estado de execução é persistido externamente, permitindo escalabilidade horizontal, alta disponibilidade e execução distribuída.