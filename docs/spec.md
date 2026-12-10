# Especificação Técnica e SDD — GuidLab (Fase 3)

## 1. Visão Geral
O **GuidLab** é uma aplicação web responsiva de orientação laboratorial que permite a pacientes consultar rapidamente exames, tempos de jejum, preparos e prazos de entrega sem precisar de login, além de montar, salvar e imprimir fichas unificadas de preparo.

## 2. Registro de Decisão Arquitetural (ADR-01 - Stack da Implementação)
- **Contexto:** Na Fase 2, o projeto foi documentado inicialmente com referência em Java/Spring Boot e MySQL.
- **Decisão:** Na Fase 3, consolidou-se a implementação em **Node.js + Express + Sequelize (SQLite) + React (Vite)**.
- **Justificativa:** A escolha preserva integralmente a arquitetura em 3 camadas (SPA + API REST + banco relacional), unifica a stack em JavaScript entre front-end e back-end, reduz a complexidade operacional para o porte do MVP e garante portabilidade imediata em ambiente local com SQLite, dispensando a configuração de um servidor externo de banco de dados.

## 3. Escopo do MVP (Rastreabilidade com a Fase 1)
- **US01 — Busca de Exames:** Barra de busca com suporte a sinônimos, mnemônicos e filtro em tempo real (pública, sem login).
- **US02 — Visualização de Preparo:** Exibição destacada de `jejum_horas`, restrições alimentares/medicamentosas e orientações em linguagem simples.
- **US03 — Ficha Unificada de Orientação:** Agrupamento de múltiplos exames com cálculo automático do **maior tempo de jejum exigido** e impressão limpa (`@media print`).
- **US04 — Prazo de Entrega:** Exibição do prazo em dias úteis e alerta visual quando o exame depende de laboratório de apoio externo.

## 4. Regras de Segurança e Acesso
- Rotas de consulta (`GET /categorias`, `GET /exames`, `GET /exames/recomendados`) são **públicas**.
- Rotas de listas pessoais (`/listas`) exigem usuário autenticado via JWT (`role: paciente` ou `admin`).
- Rotas administrativas (`POST/PUT/DELETE` em `/exames` e `/categorias`) exigem usuário autenticado com `role: admin`.

## 5. Padrões de Desenvolvimento e Git
- Commits semânticos: `chore:`, `feat:`, `fix:`, `refactor:`, `test:`, `docs:`.
- Desenvolvimento em branches dedicadas com Pull Request para `main`.
- Toda correção de bug ou nova regra de negócio deve possuir teste automatizado correspondente.