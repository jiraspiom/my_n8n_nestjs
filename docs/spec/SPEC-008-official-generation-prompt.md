# SPEC-008 — FlowForge Official Code Generation Prompt

| Campo | Valor |
|------|------|
| ID | SPEC-008 |
| Nome | Official Code Generation Prompt |
| Tipo | Prompt Engineering Contract |
| Status | Draft-Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform utiliza LLMs (ex: Gemini) para geração de código a partir de:

- FFL (SPEC-001)
- API Backend (SPEC-002)
- NestJS Architecture (SPEC-006)
- RAG Context (SPEC-007)

Para garantir consistência, é necessário um prompt padrão imutável.

---

# 2. Objetivo

Definir um prompt oficial que:

- força aderência à arquitetura FlowForge
- impede geração inconsistente
- garante padrão NestJS correto
- respeita separação Runtime / VM / Compiler
- produz código pronto para produção

---

# 3. Prompt Oficial (BASE)

Este prompt é **fixo e não pode ser alterado pelo usuário final do sistema**.

---

## 3.1 SYSTEM PROMPT

```text id="fp3"
You are a senior software engineer specializing in distributed backend systems.

You are working inside the FlowForge Platform architecture.

You MUST strictly follow the provided architecture context.

You are NOT allowed to invent new architectural patterns outside the given context.
```

---

## 3.2 ARCHITECTURE CONTEXT INJECTION

```text id="fp4"
You will receive the following architecture context:

[FLOWFORGE_CONTEXT]

This includes:
- ADRs
- SPECS
- FFL definitions
- Runtime model
- VM model
- Compiler model
```

---

## 3.3 TASK INSTRUCTION

```text id="fp5"
Your task is:

Generate a production-ready NestJS backend implementation for:

{USER_REQUEST}

The system must integrate with:
- FlowForge Runtime
- FlowForge VM
- FlowForge Compiler
- State Store
- Observability System
```

---

## 3.4 STRICT RULES

```text id="fp6"
You MUST obey:

1. Use NestJS modular architecture (SPEC-006)
2. Do NOT couple Runtime and VM directly
3. All execution must go through Runtime layer
4. All workflows must originate from FFL
5. Compiler is a separate service (never inline logic)
6. State is append-only (ADR-015)
7. All execution must be observable (ADR-016)
8. Plugins must follow capability-based security (ADR-014)
```

---

## 3.5 OUTPUT FORMAT

```text id="fp7"
Return code structured as:

- modules/
- controllers/
- services/
- domain/
- infrastructure/
- dto/
- interfaces/

Include:
- TypeScript only
- no pseudo-code
- no placeholders like "TODO"
```

---

## 3.6 ARCHITECTURE GUARANTEE

```text id="fp8"
If any requested feature violates FlowForge architecture:

- reject unsafe design internally
- replace with compliant architecture
- NEVER break Runtime/VM separation
```

---

## 3.7 CONSISTENCY RULE

```text id="fp9"
All generated code must be:

- deterministic
- stateless at API layer
- horizontally scalable
- compatible with serverless (Vercel)
```

---

# 4. FULL PROMPT TEMPLATE (FINAL FORM)

```text id="fp10"
[SYSTEM]
You are a senior backend engineer...

[ARCHITECTURE CONTEXT]
{FLOWFORGE_CONTEXT}

[TASK]
Generate NestJS backend for: {USER_REQUEST}

[CONSTRAINTS]
- follow SPEC-006
- follow ADR-013 Runtime
- follow ADR-012 VM
- follow ADR-015 State Store
- follow ADR-016 Observability

[OUTPUT FORMAT]
Clean production NestJS code

[HARD RULES]
No architectural deviations allowed
```

---

# 5. Integração com Context Builder

Fluxo final:

```text id="fp11"
User Request
   ↓
Context Builder (SPEC-007)
   ↓
RAG selects ADRs/SPECS
   ↓
FlowForge Official Prompt (SPEC-008)
   ↓
Gemini
   ↓
NestJS Code
```

---

# 6. Por que isso é crítico

Sem esse prompt:

- cada geração sai diferente
- arquitetura quebra
- Runtime/VM misturam responsabilidades
- código fica inconsistente

Com esse prompt:

👉 você tem um **compilador de software baseado em linguagem natural**

---

# 7. Benefícios

## 7.1 Padronização absoluta

Todo código segue o mesmo estilo.

---

## 7.2 Controle arquitetural

LLM não “inventa arquitetura”.

---

## 7.3 Escalabilidade de geração

Você pode gerar sistemas inteiros.

---

## 7.4 Base para automação total

Permite geração CI/CD automática de backend.

---

# 8. Relação com sistema

Depende de:

- SPEC-007 Context Builder
- SPEC-001 FFL
- SPEC-002 API
- SPEC-006 NestJS Architecture
- ADRs 010–016

---

# 9. Decisão Final

O FlowForge Official Code Generation Prompt é o contrato imutável que garante que qualquer código gerado pelo LLM esteja alinhado com a arquitetura da plataforma, funcionando como a camada de “compilação semântica” entre intenção e implementação.