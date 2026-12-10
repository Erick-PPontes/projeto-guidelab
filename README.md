# GuidLab - Guia Inteligente de Exames Laboratoriais

Aplicação web desenvolvida para a disciplina de **Projeto Integrador (Vibe Coding)** - Análise e Desenvolvimento de Sistemas (UNIFACISA). O GuidLab auxilia pacientes e equipes de recepção a consultar preparos, tempos de jejum e prazos de entrega de exames laboratoriais.

## Stack Tecnológica
- **Back-end:** Node.js, Express 5, Sequelize 6, SQLite, JWT e bcryptjs
- **Front-end:** React 19, Vite 8, React Router 7 e Axios
- **Testes:** Jest + Supertest *(em implementação na Fase 3)*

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

## Documentação e Entregáveis
- Especificação SDD e ADR: [`docs/spec.md`](docs/spec.md)
- Plano e Casos de Teste: `TestCasePlan.md` *(em construção)*
- Registro de Utilização da IA: `Registro_de_Utilização_da_IA.pdf` *(em construção)*