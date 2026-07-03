# SPEC-010 — FlowForge Architecture RAG System (ADRs/SPECs)

| Campo | Valor |
|------|------|
| ID | SPEC-010 |
| Nome | Architecture RAG System |
| Tipo | Retrieval-Augmented Generation (Domain-Aware) |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform possui uma base de conhecimento estruturada:

- ADRs (arquitetura)
- SPECS (produto e APIs)
- FFL (linguagem)

Esses documentos não são apenas informativos — eles são:

> 🧠 a fonte de verdade para geração de software via LLM

---

# 2. Problema

LLMs padrão:

- não entendem arquitetura do sistema
- geram código inconsistente
- ignoram dependências entre módulos
- inventam padrões fora do contexto

---

# 3. Objetivo

Criar um RAG especializado que:

- entende estrutura de ADRs/SPECS
- preserva relações arquiteturais
- seleciona contexto com base em engenharia (não só similaridade)
- alimenta o Context Builder (SPEC-007)
- garante consistência total no Code Generator (SPEC-009)

---

# 4. Arquitetura do Sistema

```text id="rag-arch"
MD Files (ADRs / SPECS / FFL)
        ↓
Document Parser
        ↓
Chunker Semântico
        ↓
Metadata Extractor
        ↓
Embedding Engine
        ↓
Vector Database
        ↓
Architecture-aware Retriever
        ↓
Ranking Engine (Rules + Graph)
        ↓
Context Builder (SPEC-007)
        ↓
LLM (Gemini)
```

---

# 5. Estrutura de Indexação

## 5.1 Documento base

Cada ADR/SPEC vira um documento estruturado:

```json id="rag-doc"
{
  "id": "ADR-013",
  "type": "ADR",
  "title": "Runtime Architecture",
  "tags": ["runtime", "execution", "vm"],
  "dependencies": ["ADR-012", "ADR-010"],
  "criticality": "core",
  "sections": []
}
```

---

## 5.2 Chunk semântico

Cada seção vira chunk:

```json id="rag-chunk"
{
  "chunkId": "ADR-013#execution-flow",
  "docId": "ADR-013",
  "text": "...",
  "embedding": [],
  "tags": ["runtime", "execution"],
  "weight": 0.9
}
```

---

# 6. Embedding Layer

Cada chunk é convertido em vetor:

```text id="rag-emb"
embedding(text + metadata) → vector
```

Inclui:

- conteúdo
- tags
- dependências
- tipo (ADR vs SPEC)

---

# 7. Architecture-Aware Retrieval (NÚCLEO DO SISTEMA)

Aqui está o diferencial importante.

## 7.1 Não é só similarity search

Ele usa 3 camadas:

### 1. Semantic similarity
- busca vetorial tradicional

---

### 2. Architectural rules
Regras fixas:

```text id="rag-rules"
Se request envolve execution:
  incluir ADR-013 (Runtime)
  incluir ADR-012 (VM)
  incluir ADR-010 (Compiler)

Se request envolve API:
  incluir SPEC-002

Sempre incluir:
  SPEC-006 (NestJS Architecture)
```

---

### 3. Dependency graph expansion

Se um ADR é selecionado:

- puxa dependências automaticamente

Ex:

```text id="rag-graph"
ADR-013 → ADR-012 → ADR-010
```

---

# 8. Ranking Engine

Cada chunk recebe score:

```text id="rag-score"
final_score =
  similarity_score
  + architecture_weight
  + dependency_boost
  + criticality_weight
```

---

## Exemplo de pesos

| Fator | Peso |
|------|------|
| SPEC-006 (NestJS core) | +100 |
| Core ADRs | +80 |
| Dependency match | +60 |
| Semantic similarity | +40 |

---

# 9. Context Assembly Layer

Depois do ranking:

```text id="rag-context"
[HIGH PRIORITY]
SPEC-006 NestJS Architecture

[CORE]
ADR-013 Runtime
ADR-012 VM
ADR-010 Compiler

[API]
SPEC-002 Backend
```

---

# 10. Output para Context Builder

O RAG NÃO fala com o LLM diretamente.

Ele envia para:

> SPEC-007 Context Builder

Formato:

```json id="rag-out"
{
  "contextBlocks": [
    {
      "type": "ADR",
      "id": "ADR-013",
      "content": "..."
    }
  ]
}
```

---

# 11. Cache Layer

Para performance:

- cache de queries comuns
- cache de context bundles
- reuse de embeddings

---

# 12. Versionamento

O RAG é versionado com:

- ADR updates
- SPEC updates
- schema version

Importante:

> mudança em ADR invalida embeddings antigos

---

# 13. Update Pipeline

Quando um ADR muda:

```text id="rag-update"
MD change → re-chunk → re-embed → update vector DB
```

---

# 14. Segurança

- nunca expõe dados sensíveis
- sanitiza conteúdo antes de embedding
- controla acesso por tenant (futuro SaaS)

---

# 15. Papel no sistema

Este RAG alimenta:

- SPEC-007 Context Builder
- SPEC-008 Prompt Engine
- SPEC-009 Code Generator

---

# 16. Benefícios

## 16.1 Consistência arquitetural

Sempre usa os mesmos padrões.

---

## 16.2 Redução de hallucination

LLM não “inventa arquitetura”.

---

## 16.3 Escalabilidade de geração

Permite gerar sistemas inteiros automaticamente.

---

## 16.4 Base para “AI Software Compiler”

Transforma documentação em código real.

---

# 17. Relação com sistema geral

Depende de:

- ADRs 010–016
- SPECs 001–006
- SPEC-007 Context Builder
- SPEC-008 Prompt Engine

---

# 18. Decisão Final

O FlowForge Architecture RAG System é o núcleo semântico da plataforma, responsável por transformar documentação arquitetural em contexto estruturado e confiável para geração de código via LLM, garantindo coerência total entre arquitetura, execução e implementação.