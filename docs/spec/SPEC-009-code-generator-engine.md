# SPEC-009 — FlowForge Code Generator Engine

| Campo | Valor |
|------|------|
| ID | SPEC-009 |
| Nome | Code Generator Engine |
| Tipo | AI Code Orchestrator |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform já possui:

- RAG System (SPEC-007)
- Official Prompt (SPEC-008)
- NestJS Architecture (SPEC-006)
- API Backend (SPEC-002)

Agora é necessário transformar o output do LLM em:

> 📦 projeto real estruturado em arquivos

---

# 2. Objetivo

Criar um sistema que:

- recebe resposta do Gemini
- transforma em estrutura de arquivos
- valida consistência de código
- organiza módulos NestJS automaticamente
- gera projeto pronto para deploy

---

# 3. Arquitetura

```text id="cge-arch"
User Request
   ↓
RAG (SPEC-007)
   ↓
Prompt Engine (SPEC-008)
   ↓
LLM (Gemini)
   ↓
Code Parser
   ↓
AST Builder
   ↓
File Generator
   ↓
Project Output (NestJS App)
```

---

# 4. Responsabilidades do Engine

## 4.1 Orquestrar geração

Controla todo pipeline:

- contexto
- prompt
- execução LLM
- parsing
- output

---

## 4.2 Transformar texto em estrutura

O LLM NÃO deve retornar apenas texto.

Ele retorna:

```json id="cge-json1"
{
  "modules": [
    {
      "name": "execution",
      "files": [
        {
          "path": "execution.controller.ts",
          "content": "..."
        }
      ]
    }
  ]
}
```

---

## 4.3 Garantir estrutura NestJS

Obriga organização:

```text id="cge-structure"
src/
 ├── modules/
 │    ├── execution/
 │    ├── workflow/
 │    ├── runtime/
 │    ├── compiler/
 ├── main.ts
```

---

# 5. Code Parser Layer

Responsável por converter output do LLM:

## 5.1 Input

Texto ou JSON do Gemini

---

## 5.2 Parsing

Detecta:

- controllers
- services
- modules
- DTOs
- interfaces

---

## 5.3 AST Normalization

Transforma em estrutura interna:

```ts id="cge-ast"
interface ProjectAST {
  modules: ModuleAST[];
}
```

---

# 6. File Generator

Gera arquivos reais:

## 6.1 Regras

- 1 classe = 1 arquivo
- 1 module = 1 pasta
- separação clara de responsabilidades

---

## 6.2 Output example

```text id="cge-output"
output/
 ├── execution/
 │    ├── execution.module.ts
 │    ├── execution.service.ts
 │    ├── execution.controller.ts
```

---

# 7. Validation Layer

Antes de finalizar output:

## 7.1 Checks obrigatórios

- NestJS module integrity
- imports corretos
- dependency graph válido
- no circular dependencies
- runtime separation intact

---

# 8. Repair System (auto-fix)

Se erro for detectado:

```text id="cge-repair"
AST → fix rules → regenerate module → revalidate
```

---

# 9. Multi-file Coordination

O engine garante:

- services não duplicados
- controllers únicos
- shared domain reutilizado
- consistency across modules

---

# 10. Integration with Context System

```text id="cge-flow"
RAG → Prompt → LLM → Code Generator → Project
```

---

# 11. Output Modes

## 11.1 Full Project Mode

Gera projeto inteiro NestJS.

---

## 11.2 Incremental Mode

Gera apenas módulos novos.

---

## 11.3 Patch Mode

Atualiza projeto existente.

---

# 12. Deterministic Output Layer

Mesmo input → mesmo output.

Regras:

- fix prompt version
- fix context hash
- fix schema version

---

# 13. Error Handling

Tipos:

- invalid AST
- missing module dependency
- malformed LLM response
- architecture violation

---

# 14. Performance Strategy

- parallel file generation
- chunked LLM output
- caching AST transformations

---

# 15. Security

- sanitize LLM output
- prevent code injection
- validate imports
- block unsafe patterns

---

# 16. Output Targets

Engine pode gerar:

- NestJS backend (principal)
- SDK extensions
- CLI modules
- plugin modules

---

# 17. Relation to System

Depende de:

- SPEC-007 (Context Builder)
- SPEC-008 (Prompt)
- SPEC-006 (Architecture)
- SPEC-002 (API)
- ADR-010 → ADR-016

---

# 18. Decisão Final

O FlowForge Code Generator Engine será o núcleo responsável por transformar respostas de LLM em projetos NestJS completos, estruturados em arquivos reais, garantindo consistência arquitetural, validação automática e output pronto para deploy.