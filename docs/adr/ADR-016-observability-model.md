# ADR-016 — Observability Model

| Campo | Valor |
|------|------|
| ID | ADR-016 |
| Título | Observability Model |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform executa workflows distribuídos através de:

- Runtime (ADR-013)
- Virtual Machine (ADR-012)
- WFIS (ADR-011)
- Plugins (ADR-006)

Em sistemas distribuídos e baseados em execução assíncrona, observabilidade é essencial para:

- debug;
- auditoria;
- performance tuning;
- rastreamento de falhas;
- replay de execução.

---

# 2. Problema

Sem um modelo formal de observabilidade:

- execuções são difíceis de debugar;
- falhas não são rastreáveis;
- performance não pode ser analisada;
- eventos são dispersos;
- não há correlação entre runtime, VM e plugins;
- auditoria se torna incompleta.

---

# 3. Decisão

A FlowForge Platform adota um **Observability Model unificado e estruturado**, cobrindo:

- logs;
- traces;
- métricas;
- eventos;
- replay de execução.

---

# 4. Princípios de Observabilidade

## 4.1 Observabilidade nativa

Todos os componentes devem gerar sinais observáveis por padrão.

---

## 4.2 Estrutura unificada

Logs, traces e métricas compartilham um modelo de correlação comum.

---

## 4.3 Correlação global

Toda execução possui um:

- Execution ID
- Workflow ID
- Workflow Version
- Trace ID

---

## 4.4 Imutabilidade de eventos

Eventos observáveis são imutáveis e append-only.

---

# 5. Tipos de Observabilidade

## 5.1 Logs Estruturados

Eventos detalhados de execução.

Exemplo:

```json id="log1"
{
  "timestamp": "2026-06-29T12:00:00Z",
  "level": "INFO",
  "executionId": "exec_123",
  "nodeId": "node_1",
  "message": "Plugin executed successfully"
}
```

---

## 5.2 Tracing Distribuído

Permite rastrear execução ponta a ponta:

- Runtime → VM → Plugin → Storage

Cada operação gera spans correlacionados.

---

## 5.3 Métricas

Coleta de indicadores como:

- tempo de execução;
- uso de CPU;
- latência de plugins;
- throughput de workflows;
- taxa de erro.

---

## 5.4 Eventos de Sistema

Eventos estruturados emitidos durante execução:

- execution.started
- execution.completed
- node.executed
- plugin.called
- error.occurred

---

## 5.5 Replay de Execução

Permite reconstruir execução a partir de eventos armazenados.

---

# 6. Execution Correlation Model

Toda observabilidade é vinculada a:

```text id="corr1"
Execution ID → Workflow ID → Workflow Version → Node ID → Plugin ID
```

---

# 7. Observability Pipeline

```text id="pipe1"
Runtime → VM → Plugins → Event Bus → Observability Store
```

---

# 8. Event Bus

O Event Bus é responsável por:

- coletar eventos;
- normalizar dados;
- distribuir para sinks;
- alimentar sistemas de observabilidade.

---

# 9. Observability Store

Armazena:

- logs;
- traces;
- métricas;
- eventos.

Modelo append-only.

---

# 10. Debug Mode

A plataforma suporta execução em modo debug:

- execução passo a passo;
- inspeção de estado;
- visualização de WFIS;
- replay de eventos.

---

# 11. Auditoria

Todas as execuções são auditáveis:

- quem iniciou execução;
- qual workflow foi executado;
- quais plugins foram usados;
- quais dados foram processados.

---

# 12. Segurança

Observabilidade NÃO pode expor:

- secrets;
- tokens;
- dados sensíveis não autorizados.

---

# 13. Escalabilidade

O modelo suporta:

- alto volume de logs;
- tracing distribuído;
- sistemas distribuídos;
- execução serverless.

---

# 14. Benefícios

## 14.1 Debug avançado

Permite rastrear qualquer execução.

---

## 14.2 Auditoria completa

Histórico completo de execução.

---

## 14.3 Performance analysis

Identificação de gargalos.

---

## 14.4 Replay determinístico

Execuções podem ser reproduzidas.

---

# 15. Limitações

## 15.1 Volume de dados

Observabilidade gera grande quantidade de dados.

---

## 15.2 Custo de armazenamento

Logs e traces exigem storage eficiente.

---

# 16. Relação com outros ADRs

Depende de:

- ADR-013 — Runtime Architecture
- ADR-012 — Virtual Machine
- ADR-006 — Plugin System

---

# 17. Decisão Final

A FlowForge Platform adota um modelo de observabilidade unificado baseado em logs estruturados, tracing distribuído, métricas e replay de execução, garantindo rastreabilidade total, debug avançado e auditoria completa de todas as execuções.