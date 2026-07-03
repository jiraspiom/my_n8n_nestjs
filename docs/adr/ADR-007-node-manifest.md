# ADR-007 — Node Manifest

| Campo | Valor |
|------|------|
| ID | ADR-007 |
| Título | Node Manifest |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform utiliza Nodes como unidade fundamental de execução dentro de um Workflow Graph.

Cada Node representa uma operação específica, como:

- chamadas HTTP;
- decisões condicionais;
- transformações de dados;
- integração com sistemas externos;
- eventos e triggers.

---

# 2. Problema

Sem uma definição formal de Node:

- o grafo se torna inconsistente;
- inputs e outputs são ambíguos;
- validação em tempo de compilação é limitada;
- execução se torna dependente de lógica implícita;
- plugins não possuem contrato claro;
- o sistema perde previsibilidade.

---

# 3. Decisão

A FlowForge Platform adota o conceito de **Node Manifest**.

Um Node Manifest é a definição formal, versionada e validável de um Node.

Ele descreve completamente o comportamento, interface e restrições de um Node.

---

# 4. Definição de Node Manifest

Um Node Manifest contém:

- identidade do node;
- versão;
- entradas (inputs);
- saídas (outputs);
- schema de dados;
- validações;
- comportamento;
- dependências;
- permissões;
- metadata.

---

# 5. Estrutura do Node Manifest

Exemplo conceitual:

```json id="m2k8qp"
{
  "id": "http.request",
  "version": "1.0.0",

  "inputs": {
    "url": "string",
    "method": "string",
    "headers": "object",
    "body": "any"
  },

  "outputs": {
    "success": "object",
    "error": "object"
  },

  "permissions": {
    "network": true
  },

  "timeout": 30000,

  "retry": {
    "enabled": true,
    "maxAttempts": 3
  },

  "metadata": {
    "description": "Performs HTTP requests",
    "category": "integration"
  }
}
```

---

# 6. Responsabilidades do Node Manifest

Um Node Manifest deve definir:

## 6.1 Interface

- quais dados entram;
- quais dados saem.

---

## 6.2 Validação

- tipos aceitos;
- regras de obrigatoriedade;
- constraints.

---

## 6.3 Execução

- comportamento esperado;
- parâmetros de execução;
- dependências externas.

---

## 6.4 Segurança

- permissões necessárias;
- acesso a rede;
- acesso a filesystem;
- acesso a APIs externas.

---

## 6.5 Metadados

- descrição;
- categoria;
- versão;
- tags.

---

# 7. Versionamento

Node Manifests são versionados independentemente da plataforma.

Exemplo:

```text id="v8k2qp"
http.request@1.0.0
http.request@1.1.0
http.request@2.0.0
```

Cada versão pode ter mudanças incompatíveis.

---

# 8. Validação em Tempo de Compilação

Durante o compile-time:

- inputs são verificados;
- outputs são verificados;
- tipos são validados;
- permissões são verificadas;
- compatibilidade com grafo é garantida.

---

# 9. Uso no Workflow Graph

Nodes dentro de workflows são instâncias de Node Manifests:

```text id="g4k8qp"
Workflow Node → Node Manifest Reference
```

---

# 10. Uso no Plugin System

Plugins podem:

- registrar novos Node Manifests;
- estender comportamentos existentes;
- fornecer novas categorias de nodes.

---

# 11. Relação com WFIS

Node Manifests NÃO são executados diretamente.

Eles são compilados para:

```text id="wfis2"
Workflow Instruction Set (WFIS)
```

---

# 12. Benefícios

## 12.1 Tipagem forte

Permite validação antes da execução.

---

## 12.2 Segurança

Evita execução de operações não autorizadas.

---

## 12.3 Reutilização

Nodes podem ser reutilizados em múltiplos workflows.

---

## 12.4 Extensibilidade

Plugins podem adicionar novos nodes sem alterar o core.

---

# 13. Limitações

## 13.1 Complexidade inicial

Exige definição rigorosa de cada node.

---

## 13.2 Overhead de manutenção

Versionamento de nodes aumenta gestão de compatibilidade.

---

# 14. Relação com outros ADRs

Depende de:

- ADR-005 — Typed Graph
- ADR-006 — Plugin System

E alimenta:

- ADR-010 — Compiler
- ADR-012 — Virtual Machine
- SPEC-002 — Workflow Graph

---

# 15. Decisão Final

A FlowForge Platform adota o conceito de Node Manifest como definição formal, versionada e validável de todos os Nodes da plataforma, garantindo tipagem forte, segurança e extensibilidade controlada.