# GuidLab - Guia Inteligente de Exames Laboratoriais

Aplicação web desenvolvida para a disciplina de **Projeto Integrador (Vibe Coding)** - Análise e Desenvolvimento de Sistemas (UNIFACISA). O GuidLab auxilia pacientes e equipes de recepção a consultar preparos, tempos de jejum e prazos de entrega de exames laboratoriais.

## Principais Funcionalidades (MVP)
- **Busca inteligente (US01):** pesquisa pública em tempo real por nome, sigla ou sinônimo, ignorando acentuação e letras maiúsculas.
- **Preparo e restrições detalhadas (US02):** exibição clara da obrigatoriedade de jejum em horas, preparo específico e restrições pré-coleta.
- **Ficha Unificada com impressão limpa (US03):** consolidação automática do maior tempo de jejum exigido e restrições de múltiplos exames, com layout otimizado para impressão (`@media print`).
- **Prazos e laboratório de apoio (US04):** cálculo do prazo máximo em dias úteis e alerta visual para exames processados em laboratório de apoio externo.
- **Segurança e listas pessoais:** autenticação via JWT com controle de acesso por perfil (`admin` vs. `paciente`) e salvamento de listas personalizadas.

## Stack Tecnológica
- **Back-end:** Node.js, Express 5, Sequelize 6, SQLite, JWT e bcryptjs
- **Front-end:** React 19, Vite 8, React Router 7 e Axios
- **Testes:** Jest + Supertest (16 testes automatizados: unitários e de integração)

> **Nota Arquitetural (ADR-01):** Embora a especificação inicial da Fase 2 citasse Java/Spring Boot e MySQL, a implementação foi consolidada em Node.js + SQLite para unificar a stack em JavaScript, manter a arquitetura em 3 camadas proporcional ao escopo do MVP e garantir execução local imediata sem servidor de banco externo. Detalhes em [`docs/spec.md`](docs/spec.md).

## Como executar localmente

### 1. Back-end
```bash
npm install
# Crie o arquivo .env baseado no .env.example
npm run seed
npm run dev
```
API disponível em `http://localhost:3001`.

### 2. Front-end
```bash
cd frontend
npm install
npm run dev
```
Interface disponível em `http://localhost:5173`.

## Testes Automatizados e Qualidade

A aplicação conta com testes unitários (regras de consolidação da ficha unificada) e testes de integração da API utilizando **Jest**, **Supertest** e **SQLite em memória** (`:memory:`), garantindo execução isolada sem alterar o banco local.

Na pasta raiz do projeto, execute:

```bash
npm test
```

Para gerar o relatório de cobertura de código:

```bash
npm run test:coverage
```

## Documentação e Entregáveis
- Especificação SDD e ADR: [`docs/spec.md`](docs/spec.md)
- Plano e Casos de Teste: [`docs/TestCasePlan.md`](docs/TestCasePlan.md)
- Registro de Utilização da IA: `Registro_de_Utilização_da_IA.pdf` *(em construção)*