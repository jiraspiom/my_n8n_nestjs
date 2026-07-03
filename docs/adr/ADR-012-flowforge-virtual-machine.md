# ADR-012 — FlowForge Virtual Machine (FVM)

| Campo | Valor |
|------|------|
| ID | ADR-012 |
| Título | FlowForge Virtual Machine (FVM) |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform possui uma cadeia de execução composta por:

- Workflow Graph (ADR-005)
- Execution Plan (ADR-009)
- Workflow Instruction Set — WFIS (ADR-011)

O WFIS é a representação final de baixo nível de um workflow.

É necessário um componente responsável por executar essas instruções de forma determinística e isolada.

Esse componente é a **FlowForge Virtual Machine (FVM)**.

---

# 2. Problema

Sem uma Virtual Machine dedicada:

- o Runtime precisaria interpretar lógica de alto nível;
- não haveria isolamento entre execução e compilação;
- a execução seria inconsistente entre ambientes;
- não existiria padronização de execução;
- performance seria dependente da implementação do runtime;
- portabilidade seria limitada.

---

# 3. Decisão

A FlowForge Platform define a **FlowForge Virtual Machine (FVM)** como o único componente autorizado a executar WFIS.

A VM é responsável por interpretar instruções de baixo nível e produzir efeitos no sistema.

---

# 4. Definição

A FlowForge Virtual Machine é um interpretador determinístico de WFIS que:

- executa instruções sequencialmente ou paralelamente;
- mantém contexto de execução isolado;
- interage com plugins;
- atualiza estado externo;
- emite eventos de execução.

---

# 5. Responsabilidades da VM

## 5.1 Execução de WFIS

A VM executa instruções como:

- CALL_PLUGIN
- EXEC_NODE
- JUMP
- IF
- SET
- EMIT_EVENT

---

## 5.2 Gerenciamento de contexto

Cada execução possui um Execution Context isolado contendo:

- variáveis locais;
- stack de execução;
- estado parcial;
- referências de nodes;
- metadados de execução.

---

## 5.3 Controle de fluxo

A VM controla:

- branching;
- loops;
- paralelismo;
- fallback;
- retries.

---

## 5.4 Interação com plugins

A VM pode invocar plugins através de instruções WFIS.

Plugins são executados fora do core da VM.

---

## 5.5 Persistência de estado

A VM NÃO persiste estado diretamente.

Ela delega persistência ao Runtime e ao State Store.

---

# 6. Modelo de Execução

```text id="exec1"
WFIS → Virtual Machine → Execution Context → Plugins → State Store
```

---

# 7. Execution Loop

A execução da VM segue um loop determinístico:

1. Ler próxima instrução
2. Interpretar opcode
3. Resolver operands
4. Executar operação
5. Atualizar contexto
6. Persistir estado (via Runtime)
7. Avançar instruction pointer

---

# 8. Isolamento

Cada execução da VM é isolada:

- não compartilha memória com outras execuções;
- não mantém estado global;
- não depende de instâncias anteriores.

---

# 9. Determinismo

Dado o mesmo WFIS e contexto inicial:

- a execução deve ser idêntica;
- os outputs devem ser reproduzíveis;
- o comportamento deve ser previsível.

---

# 10. Concorrência

A VM suporta:

- execução paralela de múltiplos workflows;
- execução paralela de branches;
- isolamento entre threads de execução.

---

# 11. Segurança

A VM NÃO pode:

- acessar sistema operacional diretamente;
- executar código arbitrário;
- acessar memória externa sem controle;
- modificar WFIS.

---

# 12. Erros e Falhas

A VM deve lidar com:

- falhas de plugin;
- instruções inválidas;
- timeouts;
- interrupções externas.

Falhas devem ser propagadas como eventos estruturados.

---

# 13. Relação com Runtime

A VM é executada dentro do Runtime (FRT), mas:

- não depende do estado interno do Runtime;
- não mantém persistência;
- não controla ciclo de vida de workflows.

---

# 14. Escalabilidade

A VM foi projetada para:

- execução horizontal;
- execução em ambiente serverless;
- execução distribuída;
- múltiplas instâncias independentes.

---

# 15. Observabilidade

A VM deve emitir:

- logs estruturados;
- traces de execução;
- eventos de instrução;
- métricas de performance.

---

# 16. Benefícios

## 16.1 Execução padronizada

Todos os workflows executam da mesma forma em qualquer ambiente.

---

## 16.2 Isolamento forte

Execuções não interferem entre si.

---

## 16.3 Portabilidade

WFIS pode ser executado em qualquer implementação de VM compatível.

---

## 16.4 Base para debugging

Permite replay completo de execuções.

---

# 17. Limitações

## 17.1 Complexidade de implementação

A VM é um componente crítico e complexo.

---

## 17.2 Overhead de abstração

Existe custo entre WFIS e execução real.

---

# 18. Relação com outros ADRs

Depende de:

- ADR-011 — WFIS
- ADR-010 — Compiler
- ADR-009 — Execution Plan
- ADR-006 — Plugin System

---

# 19. Decisão Final

A FlowForge Platform define a FlowForge Virtual Machine como o único componente responsável pela execução de WFIS, garantindo determinismo, isolamento, escalabilidade e portabilidade da execução de workflows.