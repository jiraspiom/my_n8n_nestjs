# SPEC-005 — FlowForge Visual Builder

| Campo | Valor |
|------|------|
| ID | SPEC-005 |
| Nome | FlowForge Visual Builder |
| Tipo | Frontend Application |
| Stack | Next.js + React + TypeScript |
| Canvas | Graph-based UI |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform já possui:

- FFL (SPEC-001)
- API Backend (SPEC-002)
- SDK (SPEC-003)
- CLI (SPEC-004)
- VM + Compiler + Runtime

Agora falta a camada de experiência visual:

> Um editor gráfico de workflows (Visual Builder)

---

# 2. Objetivo

Permitir que usuários:

- criem workflows sem código;
- visualizem graficamente o FFL;
- executem workflows em tempo real;
- depurem execução visualmente;
- editem nodes e edges via drag & drop.

---

# 3. Princípios

## 3.1 Graph-first UI

A interface é literalmente um grafo visual.

---

## 3.2 FFL as Source of Truth

Tudo na UI gera FFL.

---

## 3.3 Real-time feedback

Mudanças refletem compilação instantânea.

---

## 3.4 Bidirecional

FFL ↔ Visual Graph sempre sincronizados.

---

# 4. Arquitetura do Visual Builder

```text id="vb-arch"
UI (React)
   ↓
FFL Parser
   ↓
Graph Renderer
   ↓
Compiler API
   ↓
Runtime API
```

---

# 5. Estrutura da UI

## 5.1 Canvas (Graph Editor)

- nodes arrastáveis
- edges conectáveis
- zoom/pan
- minimap

---

## 5.2 Node Panel

Cada node mostra:

- inputs
- outputs
- validação
- tipo (FFL node)

---

## 5.3 Properties Panel

Permite editar:

- parâmetros do node
- configurações
- plugins
- condições

---

## 5.4 Execution Panel

Mostra execução em tempo real:

- node ativo
- fluxo percorrido
- logs
- erros

---

## 5.5 Debug Panel

Permite:

- step-by-step execution
- inspeção de estado
- replay visual

---

# 6. Modelo de Dados UI

## 6.1 Node UI Model

```json id="vb3"
{
  "id": "getOrder",
  "type": "http.request",
  "position": { "x": 200, "y": 150 },
  "inputs": {},
  "outputs": {}
}
```

---

## 6.2 Edge UI Model

```json id="vb4"
{
  "from": "getOrder.success",
  "to": "validateOrder.input"
}
```

---

# 7. Sync com FFL

O Visual Builder converte:

```text id="vb-flow"
UI Graph → FFL → API → Compiler → VM
```

E também reconstrói UI:

```text id="vb-flow2"
FFL → Graph Renderer → UI Canvas
```

---

# 8. Live Compilation

Toda mudança no canvas pode disparar:

- validação FFL
- compile preview
- error highlighting
- type checking

---

# 9. Execution Mode

## 9.1 Dry Run

Simula execução sem rodar VM real.

---

## 9.2 Live Run

Conecta com API:

- Runtime
- VM
- State Store

---

## 9.3 Replay Mode

Reproduz execuções salvas.

---

# 10. Node Library

Painel lateral com:

- built-in nodes
- plugin nodes
- custom nodes

---

# 11. Plugin Integration

Visual Builder suporta plugins como nodes:

- plugin.http.request
- plugin.sendEmail
- plugin.llm.call

---

# 12. Collaboration (futuro-ready)

Estrutura preparada para:

- multi-user editing
- cursor sharing
- version control

---

# 13. Observability Integration

UI consome:

- logs (ADR-016)
- traces
- execution state

---

# 14. Performance

- virtualized canvas
- incremental rendering
- lazy node loading

---

# 15. Security

- tenant isolation
- workflow ownership validation
- API token enforcement

---

# 16. Limitations

- alto custo de renderização em graphs grandes
- dependência forte da API
- complexidade de sincronização em tempo real

---

# 17. Benefícios

## 17.1 Experiência tipo Blip/n8n

Criação visual de automações.

---

## 17.2 Redução de barreira técnica

Usuários não precisam escrever FFL manualmente.

---

## 17.3 Debug visual

Execução compreensível em tempo real.

---

## 17.4 Adoção rápida

Produto se torna acessível para não-devs.

---

# 18. Relação com outros módulos

Depende de:

- SPEC-001 — FFL
- SPEC-002 — API Backend
- SPEC-003 — SDK
- ADR-012 — Virtual Machine
- ADR-016 — Observability

---

# 19. Decisão Final

O FlowForge Visual Builder será a interface gráfica oficial da plataforma, permitindo criação, execução e depuração de workflows baseados em FFL através de um editor visual de grafos em tempo real.