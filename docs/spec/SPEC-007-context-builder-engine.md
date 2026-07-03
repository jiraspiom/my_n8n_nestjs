# SPEC-007 — FlowForge Context Builder Engine

| Campo | Valor |
|------|------|
| ID | SPEC-007 |
| Nome | Context Builder Engine |
| Tipo | RAG + Prompt Assembly System |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform possui documentação estruturada em:

- ADRs (arquitetura)
- SPECS (produto e APIs)
- FFL (linguagem)

Esses documentos precisam ser consumidos por LLMs (ex: Gemini) para geração de código.

Problema atual:

- contexto manual (copy/paste)
- risco de inconsistência
- perda de escalabilidade
- dificuldade de manutenção

---

# 2. Objetivo

Criar um sistema que:

- carrega documentos `.md`
- seleciona automaticamente contexto relevante
- monta prompts estruturados
- envia para LLM (Gemini)
- garante consistência entre arquitetura e código gerado

---

# 3. Arquitetura

```text id="cb-arch"
User Request
    ↓
Intent Analyzer
    ↓
Document Retriever (RAG)
    ↓
Context Selector
    ↓
Prompt Builder
    ↓
LLM (Gemini / OpenAI)
    ↓
Code Output
```

---

# 4. Componentes

## 4.1 Document Loader

Responsável por:

- ler arquivos `.md`
- indexar ADRs e SPECS
- extrair metadata (ID, tipo, dependências)

---

## 4.2 Embedding Store (RAG Layer)

Armazena:

- embeddings dos documentos
- chunks semânticos
- relações entre ADR ↔ SPEC

Tecnologias possíveis:
- pgvector
- Pinecone
- Weaviate

---

## 4.3 Intent Analyzer

Interpreta o pedido do usuário:

Exemplo:

> “gerar API de execução de workflow”

Saída:

```json id="cb-intent"
{
  "domain": "execution",
  "modules": ["runtime", "vm", "execution"],
  "output": "nestjs backend"
}
```

---

## 4.4 Context Selector

Seleciona documentos relevantes:

Regras:

- sempre incluir SPEC-002 (API)
- incluir SPEC-006 (NestJS architecture)
- incluir ADR-013 (Runtime)
- incluir ADR-012 (VM)
- incluir ADR-010 (Compiler)

---

## 4.5 Prompt Builder

Constrói prompt final estruturado:

```text id="cb-prompt"
Você é um engenheiro de software.

Use estritamente a seguinte arquitetura:

[ADRs + SPECS selecionados]

Objetivo:
Gerar código NestJS para: {user_request}

Restrições:
- seguir SPEC-006
- usar arquitetura em camadas
- respeitar Runtime + VM separation
```

---

## 5. Fluxo completo

```text id="cb-flow"
User Request
   ↓
Intent Analyzer
   ↓
Retrieve ADR/SPEC chunks
   ↓
Rank relevance
   ↓
Build context prompt
   ↓
Send to Gemini
   ↓
Receive structured code
```

---

# 6. Estrutura de Indexação

Cada documento `.md` vira:

```json id="cb-doc"
{
  "id": "ADR-013",
  "type": "ADR",
  "title": "Runtime Architecture",
  "tags": ["runtime", "execution", "vm"],
  "dependencies": ["ADR-012", "ADR-010"],
  "contentChunks": []
}
```

---

# 7. Regras de Seleção de Contexto

## 7.1 Regras obrigatórias

Sempre incluir:

- SPEC-002 (API contract)
- SPEC-006 (NestJS architecture)

---

## 7.2 Regras por domínio

### Execution system:
- ADR-012 VM
- ADR-013 Runtime
- ADR-010 Compiler
- ADR-011 WFIS

### Plugins:
- ADR-006 Plugin System
- ADR-014 Security Model

### Storage:
- ADR-015 State Store

### Observability:
- ADR-016 Observability

---

# 8. Prompt Engineering Layer

O builder adiciona automaticamente:

- constraints técnicas
- arquitetura obrigatória
- padrões de código
- estrutura de pastas
- rules de NestJS

---

# 9. Output Control

O sistema força saída estruturada:

- controllers
- services
- modules
- interfaces
- DTOs

---

# 10. Cache Layer

Para performance:

- cache de contextos frequentes
- reuse de prompts já montados
- versionamento de contexto

---

# 11. Versionamento

Context Builder é versionado junto com:

- ADRs
- SPECS
- FFL

---

# 12. Segurança

- nunca expor secrets no contexto
- remover dados sensíveis antes do prompt
- sanitizar inputs

---

# 13. Benefícios

## 13.1 Consistência absoluta

Código gerado sempre segue arquitetura.

---

## 13.2 Escalabilidade

Permite geração automática de sistemas inteiros.

---

## 13.3 Redução de erro humano

Elimina prompt manual inconsistente.

---

## 13.4 Base para automação total

Abre caminho para “AI backend generator”.

---

# 14. Limitações

- depende de boa indexação dos documentos
- qualidade do output depende da qualidade dos ADRs
- precisa tuning de embeddings

---

# 15. Relação com outros sistemas

Depende de:

- todos os ADRs (001–016)
- todos os SPECS (001–006)
- FFL (SPEC-001)
- API Backend (SPEC-002)

---

# 16. Decisão Final

O Context Builder Engine será o sistema oficial de construção de contexto da FlowForge Platform, responsável por transformar documentação arquitetural em prompts estruturados para LLMs, garantindo consistência entre arquitetura e código gerado.