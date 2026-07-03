# SPEC-004 — FlowForge CLI

| Campo | Valor |
|------|------|
| ID | SPEC-004 |
| Nome | FlowForge CLI |
| Linguagem | Node.js + TypeScript |
| Público | Developers / DevOps |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform possui:

- FFL (SPEC-001)
- API Backend (SPEC-002)
- TypeScript SDK (SPEC-003)
- Compiler + VM + Runtime

Para melhorar produtividade e automação, é necessário uma CLI oficial.

---

# 2. Objetivo

A CLI deve permitir:

- criar workflows localmente;
- validar FFL;
- compilar workflows;
- simular execução;
- deploy para API;
- inspecionar execuções;
- debug de WFIS.

---

# 3. Princípios

## 3.1 Local-first

Tudo pode ser executado localmente.

---

## 3.2 API-compatible

CLI usa a mesma API do SDK.

---

## 3.3 Determinístico

Resultados locais devem ser iguais aos da cloud.

---

## 3.4 Dev-friendly

Foco em produtividade e feedback rápido.

---

# 4. Estrutura da CLI

```text id="cli-structure"
flowforge
 ├── init
 ├── validate
 ├── compile
 ├── run
 ├── deploy
 ├── logs
 ├── inspect
 ├── replay
```

---

# 5. Comandos

## 5.1 Inicializar projeto

```bash id="cli3"
flowforge init my-workflow
```

Cria estrutura base FFL.

---

## 5.2 Validar workflow

```bash id="cli4"
flowforge validate workflow.ffl.json
```

Verifica:

- tipos
- nodes
- edges
- schema

---

## 5.3 Compilar workflow

```bash id="cli5"
flowforge compile workflow.ffl.json
```

Saída:

- Execution Plan
- WFIS

---

## 5.4 Executar localmente

```bash id="cli6"
flowforge run workflow.ffl.json
```

Executa usando:

- Local VM (simulada)
- Mock Runtime

---

## 5.5 Deploy

```bash id="cli7"
flowforge deploy workflow.ffl.json
```

Envia para API (SPEC-002):

- cria workflow remoto
- versiona automaticamente
- ativa execução cloud

---

## 5.6 Logs

```bash id="cli8"
flowforge logs exec_123
```

Mostra logs estruturados.

---

## 5.7 Inspect

```bash id="cli9"
flowforge inspect exec_123
```

Mostra:

- state
- nodes executados
- WFIS trace

---

## 5.8 Replay

```bash id="cli10"
flowforge replay exec_123
```

Reexecuta workflow a partir do State Store.

---

# 6. Modo Local (Local VM)

CLI inclui modo local:

- execução simulada da VM
- sem Runtime cloud
- ideal para debug

---

# 7. Configuração

```json id="cli11"
{
  "apiKey": "ff_key_xxx",
  "baseUrl": "https://api.flowforge.io",
  "tenantId": "tenant_123"
}
```

---

# 8. Integração com SDK

CLI usa internamente o SDK:

```text id="cli12"
CLI → SDK → API → Runtime → VM
```

---

# 9. Error Handling

Erros são padronizados:

- validation_error
- compilation_error
- execution_error
- api_error

---

# 10. Performance

- cache local de workflows
- incremental compilation
- parallel validation

---

# 11. Segurança

- API key obrigatória
- não armazena secrets sensíveis
- tokens locais criptografados

---

# 12. Observability

CLI pode mostrar:

- logs em tempo real
- trace visual
- execução step-by-step

---

# 13. Developer Experience

## 13.1 Feedback imediato

Erros aparecem antes do deploy.

---

## 13.2 Hot validation

Validação instantânea de FFL.

---

## 13.3 Debug mode

Execução passo a passo local.

---

# 14. Limitações

- depende de Node.js runtime
- VM local pode divergir da cloud se não sincronizada
- execução local não escala

---

# 15. Benefícios

## 15.1 Desenvolvimento rápido

Remove dependência da cloud.

---

## 15.2 Debug avançado

Permite inspeção profunda.

---

## 15.3 Automação

Facilita CI/CD de workflows.

---

## 15.4 Consistência

Mesma lógica local e cloud.

---

# 16. Relação com outros módulos

Depende de:

- SPEC-001 — FFL
- SPEC-002 — API Backend
- SPEC-003 — SDK
- ADR-012 — Virtual Machine
- ADR-015 — State Store

---

# 17. Decisão Final

O FlowForge CLI será a ferramenta oficial de linha de comando da plataforma, permitindo desenvolvimento, validação, execução local e deploy de workflows de forma consistente e integrada ao ecossistema FlowForge.