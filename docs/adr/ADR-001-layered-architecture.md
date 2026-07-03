# ADR-001 — Layered Architecture

| Campo | Valor |
|------|------|
| ID | ADR-001 |
| Título | Layered Architecture |
| Status | Approved |
| Versão | 1.0.0 |
| Data | 2026-06-29 |

---

# 1. Contexto

A FlowForge Platform necessita de uma arquitetura capaz de suportar:

- alto desacoplamento entre componentes;
- fácil substituição de módulos;
- testabilidade isolada;
- escalabilidade horizontal;
- separação clara de responsabilidades.

---

# 2. Problema

Sem uma arquitetura em camadas bem definida:

- o Runtime tende a depender de detalhes de infraestrutura;
- a lógica de domínio fica misturada com implementação técnica;
- plugins podem invadir o núcleo da plataforma;
- a manutenção do sistema se torna complexa;
- testes isolados se tornam difíceis.

---

# 3. Decisão

A FlowForge Platform adotará uma arquitetura em camadas baseada nos princípios de Clean Architecture.

A estrutura será organizada da seguinte forma:

```text id="k2m9qp"
┌──────────────────────────────┐
│            API               │
├──────────────────────────────┤
│        Application           │
├──────────────────────────────┤
│          Domain              │
├──────────────────────────────┤
│      Infrastructure         │
└──────────────────────────────┘
```

---

# 4. Descrição das Camadas

## 4.1 Domain Layer

Contém:

- entidades;
- regras de negócio;
- agregados;
- value objects;
- interfaces de domínio.

Regras:

- NÃO depende de nenhuma outra camada;
- NÃO conhece infraestrutura;
- NÃO conhece frameworks.

---

## 4.2 Application Layer

Contém:

- casos de uso;
- orquestração de fluxos;
- regras de aplicação;
- coordenação entre Domain e Infrastructure.

Regras:

- depende apenas do Domain;
- NÃO contém lógica de negócio pura;
- NÃO conhece detalhes de infraestrutura.

---

## 4.3 Infrastructure Layer

Contém:

- bancos de dados;
- sistemas de mensageria;
- APIs externas;
- implementações de plugins;
- storage;
- cache.

Regras:

- implementa interfaces definidas no Domain;
- pode depender de bibliotecas externas;
- NÃO pode alterar regras de negócio.

---

## 4.4 API Layer

Contém:

- controllers;
- rotas HTTP;
- validação de entrada;
- adaptação de requests.

Regras:

- converte entrada externa para Application Layer;
- NÃO contém lógica de negócio;
- NÃO acessa infraestrutura diretamente.

---

# 5. Regras Arquiteturais

## RA-001 — Dependência Unidirecional

Dependências devem sempre apontar para dentro:

```text id="z8x4kd"
API → Application → Domain
Infrastructure → Domain
```

---

## RA-002 — Domínio Independente

O Domain Layer:

- NÃO pode importar frameworks;
- NÃO pode depender de APIs externas;
- NÃO pode conhecer infraestrutura.

---

## RA-003 — Infraestrutura Substituível

Qualquer componente de infraestrutura pode ser substituído sem alterar o Domain.

---

## RA-004 — Application como Orquestrador

A Application Layer é responsável apenas por orquestração de casos de uso.

---

# 6. Benefícios

A adoção desta arquitetura garante:

- alto desacoplamento;
- fácil testabilidade;
- modularidade;
- substituição de componentes sem impacto no domínio;
- evolução independente de infraestrutura;
- maior clareza do sistema.

---

# 7. Consequências

## Positivas

- código mais organizado;
- facilidade de manutenção;
- escalabilidade arquitetural;
- clareza de responsabilidades.

## Negativas

- aumento inicial de complexidade;
- mais abstrações;
- necessidade de disciplina arquitetural.

---

# 8. Decisão Final

A FlowForge Platform ADOTA arquitetura em camadas baseada em Clean Architecture como padrão estrutural obrigatório.

---

# 9. Referências

- ADR-002 — Clean Architecture Principles
- ADR-003 — Runtime Stateless Design
- FPC-001 — Platform Constitution