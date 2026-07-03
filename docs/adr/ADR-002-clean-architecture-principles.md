# ADR-002 — Clean Architecture Principles

| Campo | Valor |
|------|------|
| ID | ADR-002 |
| Título | Clean Architecture Principles |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform utiliza arquitetura em camadas (ADR-001).

No entanto, apenas definir camadas não garante qualidade arquitetural.

É necessário estabelecer princípios rígidos que governem dependências, fluxo de dados e responsabilidades.

---

# 2. Problema

Sem regras claras:

- camadas podem ser violadas indiretamente;
- Domain pode ser contaminado por infraestrutura;
- Application pode acumular lógica de negócio indevida;
- dependências circulares podem surgir;
- testes se tornam dependentes de frameworks;
- o sistema perde previsibilidade.

---

# 3. Decisão

A FlowForge Platform adota formalmente os princípios da Clean Architecture como regras obrigatórias de implementação.

Esses princípios definem restrições estruturais que NÃO podem ser violadas.

---

# 4. Princípios Fundamentais

## CP-001 — Regra de Dependência (Dependency Rule)

Dependências de código devem apontar sempre para o centro do sistema:

```text id="x1k9pm"
External → API → Application → Domain
```

O Domain Layer não pode depender de nenhuma camada externa.

---

## CP-002 — Independência do Domínio

O Domain Layer deve ser completamente independente de:

- frameworks (NestJS, Express, etc);
- bancos de dados;
- APIs externas;
- sistemas de mensageria;
- bibliotecas de infraestrutura.

O Domain representa apenas regras de negócio.

---

## CP-003 — Casos de Uso como Orquestradores

A Application Layer:

- NÃO contém regras de negócio puras;
- NÃO implementa lógica de domínio;
- APENAS coordena entidades do Domain;
- controla fluxo de execução.

---

## CP-004 — Infraestrutura como Detalhe

Tudo que está na Infrastructure Layer é considerado detalhe técnico.

Isso inclui:

- banco de dados;
- filas;
- HTTP clients;
- cache;
- storage;
- serviços externos.

O Domain NÃO pode depender desses elementos.

---

## CP-005 — Inversão de Dependência

Toda dependência externa deve ser invertida através de interfaces definidas no Domain ou Application Layer.

Exemplo:

- Domain define interface `WorkflowRepository`
- Infrastructure implementa `MongoWorkflowRepository`

---

## CP-006 — Isolamento de Frameworks

Frameworks podem ser utilizados apenas na API e Infrastructure layers.

Eles NÃO podem:

- vazar para Domain;
- influenciar regras de negócio;
- definir estruturas de domínio.

---

## CP-007 — Testabilidade Nativa

Cada camada deve ser testável isoladamente:

- Domain → testes unitários puros
- Application → testes de caso de uso
- Infrastructure → testes de integração
- API → testes de contrato

---

## CP-008 — Fluxo de Controle Unidirecional

Fluxo de execução deve seguir direção previsível:

```text id="t8v3mk"
API → Application → Domain → Infrastructure
```

Retornos seguem o caminho inverso sem alterar regras de domínio.

---

## CP-009 — Domínio como Núcleo Imutável

O Domain Layer é o núcleo mais estável da plataforma.

Mudanças no Domain devem ser:

- raras;
- altamente justificadas;
- acompanhadas de ADR obrigatório.

---

## CP-010 — Anti-Contaminação de Camadas

Nenhuma camada pode:

- acessar diretamente outra camada não permitida;
- compartilhar modelos internos sem adaptação;
- misturar responsabilidades.

---

# 5. Consequências

## Positivas

- maior estabilidade arquitetural;
- domínio isolado e protegido;
- facilidade de testes;
- maior previsibilidade;
- evolução independente de infraestrutura.

---

## Negativas

- maior rigor na implementação;
- necessidade de mapeamento entre camadas;
- mais abstrações iniciais;
- curva de aprendizado maior.

---

# 6. Relação com outros ADRs

Este documento complementa:

- ADR-001 — Layered Architecture
- ADR-003 — Runtime Stateless Design
- ADR-008 — Workflow Representations

---

# 7. Decisão Final

A FlowForge Platform ADOTA os princípios da Clean Architecture como regras obrigatórias de implementação, garantindo isolamento do domínio, previsibilidade do sistema e independência de infraestrutura.