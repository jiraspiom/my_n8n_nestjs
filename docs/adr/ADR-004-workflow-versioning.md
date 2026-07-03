# ADR-004 — Workflow Versioning

| Campo | Valor |
|------|------|
| ID | ADR-004 |
| Título | Workflow Versioning |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

Workflows na FlowForge Platform representam processos de negócio que podem evoluir ao longo do tempo.

Esses workflows são:

- compilados;
- executados;
- persistidos;
- reexecutados;
- auditáveis.

Portanto, mudanças em workflows precisam ser controladas e rastreáveis.

---

# 2. Problema

Sem um modelo formal de versionamento:

- execuções antigas podem ser quebradas por alterações futuras;
- não há rastreabilidade de mudanças;
- auditoria de execução se torna inconsistente;
- reexecução de workflows históricos se torna impossível;
- diferentes instâncias podem executar versões diferentes sem controle.

---

# 3. Decisão

A FlowForge Platform adota um modelo de **versionamento imutável por Workflow**.

> Cada alteração em um Workflow gera uma nova versão imutável.

Nenhuma versão de workflow pode ser modificada após ser publicada.

---

# 4. Modelo de Versionamento

Cada Workflow possui:

- Workflow ID (identificador estável)
- Workflow Versions (lista imutável de versões)

Exemplo conceitual:

```text id="v8k3qp"
Workflow: "OrderApproval"

Versions:
  - 1.0.0
  - 1.1.0
  - 2.0.0
```

---

# 5. Imutabilidade

Uma vez publicada, uma versão de workflow:

- NÃO pode ser alterada;
- NÃO pode ser sobrescrita;
- NÃO pode ser removida (apenas desativada);
- deve ser preservada para auditoria.

---

# 6. Execução vinculada à versão

Toda execução de workflow está vinculada a uma versão específica.

```text id="x1p7km"
Execution → Workflow ID + Workflow Version
```

Isso garante:

- reprodutibilidade;
- auditoria;
- consistência histórica.

---

# 7. Evolução de Workflow

Qualquer alteração em um workflow resulta em:

1. criação de nova versão;
2. compilação independente;
3. novo Execution Plan;
4. coexistência com versões anteriores.

---

# 8. Compatibilidade entre versões

A plataforma deve suportar múltiplas versões simultâneas:

- execuções antigas continuam usando versões antigas;
- novas execuções usam a versão configurada como padrão;
- versões podem ser explicitamente selecionadas.

---

# 9. Versionamento Semântico

As versões de workflow seguem o padrão:

```text id="q4m8zd"
MAJOR.MINOR.PATCH
```

## Regras:

- MAJOR: mudanças incompatíveis
- MINOR: novas funcionalidades compatíveis
- PATCH: correções sem impacto estrutural

---

# 10. Default Version

Cada workflow pode ter uma versão marcada como:

- latest
- default
- active

Essa versão será usada quando nenhuma versão explícita for informada.

---

# 11. Desativação de versões

Versões podem ser desativadas, mas nunca removidas.

Versões desativadas:

- não podem ser usadas para novas execuções;
- continuam disponíveis para auditoria;
- continuam válidas para reexecução histórica.

---

# 12. Execution Binding

Toda execução deve armazenar:

- workflowId
- workflowVersion
- executionPlanId

Isso garante rastreabilidade completa.

---

# 13. Benefícios

## 13.1 Reprodutibilidade

Execuções antigas podem ser reproduzidas exatamente.

---

## 13.2 Auditoria completa

Cada execução está ligada a uma versão específica.

---

## 13.3 Evolução segura

Mudanças não quebram execuções existentes.

---

## 13.4 Suporte a rollback

Versões anteriores podem ser reativadas.

---

## 13.5 Execução paralela de versões

Diferentes versões podem rodar simultaneamente.

---

# 14. Limitações

## 14.1 Crescimento de armazenamento

Múltiplas versões aumentam uso de storage.

---

## 14.2 Complexidade de gestão

Exige controle rigoroso de versões ativas.

---

# 15. Relação com outros ADRs

Este documento depende de:

- ADR-003 — Runtime Stateless Design
- ADR-009 — Execution Plan
- ADR-010 — Workflow Compiler
- ADR-012 — Virtual Machine

---

# 16. Decisão Final

A FlowForge Platform adota um modelo de versionamento imutável para workflows, onde cada alteração gera uma nova versão, garantindo rastreabilidade, auditoria e compatibilidade com execuções históricas.