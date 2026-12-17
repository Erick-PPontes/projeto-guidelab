# GuidLab - Guia Inteligente de Exames Laboratoriais

Aplicação web desenvolvida para a disciplina de **Projeto Integrador (Vibe Coding)** — Análise e Desenvolvimento de Sistemas (UNIFACISA). O GuidLab auxilia pacientes e equipes de recepção a consultar preparos, tempos de jejum e prazos de entrega de exames laboratoriais, consolidando múltiplos exames em uma **Ficha Unificada**.

---

## Aplicação em Produção

- **Front-end (Web App):** https://guidelab.onrender.com/
- **Back-end (API REST):** https://projeto-guidelab.onrender.com/
- **Teste rápido da API (busca por sinônimo):** https://projeto-guidelab.onrender.com/exames?busca=ast

> **Nota sobre o plano gratuito (Render):** o servidor da API entra em modo de espera após períodos de inatividade. A primeira requisição pode levar cerca de 50 segundos para reativar a instância; após isso, as respostas ocorrem normalmente.

---

## Principais Funcionalidades (MVP)

- **Busca inteligente (US01):** pesquisa pública em tempo real por nome, sigla ou sinônimo, ignorando acentuação e letras maiúsculas.
- **Preparo e restrições detalhadas (US02):** exibição clara da obrigatoriedade de jejum em horas, preparo específico e restrições pré-coleta.
- **Ficha Unificada com impressão limpa (US03):** consolidação automática do maior tempo de jejum exigido e restrições de múltiplos exames, com layout otimizado para impressão (`@media print`).
- **Prazos e laboratório de apoio (US04):** cálculo do prazo máximo em dias úteis e alerta visual para exames processados em laboratório de apoio externo.
- **Segurança e listas pessoais:** autenticação via JWT com controle de acesso por perfil (`admin` vs. `paciente`) e salvamento de listas personalizadas.

---

## Stack Tecnológica

- **Back-end:** Node.js, Express 5, Sequelize 6, SQLite, JWT e bcryptjs
- **Front-end:** React 19, Vite 8, React Router 7 e Axios
- **Testes:** Jest + Supertest (16 testes automatizados: unitários e de integração)
- **Deploy / Infraestrutura:** Render (Web Service para a API e Static Site para o Front-end)

> **Nota Arquitetural (ADR-01):** Embora a especificação inicial da Fase 2 citasse Java/Spring Boot e MySQL, a implementação foi consolidada em Node.js + SQLite para unificar a stack em JavaScript, manter a arquitetura em 3 camadas proporcional ao escopo do MVP e garantir execução local imediata sem servidor de banco externo. Detalhes em [`docs/spec.md`](docs/spec.md).

---

## Como Executar Localmente

### 1. Back-end (pasta raiz)
```bash
npm install
# Crie o arquivo .env baseado no .env.example
npm run seed
npm run dev
```
API disponível em `http://localhost:3001`.

**Credencial padrão de administrador (criada pelo seed):**
- **E-mail:** `admin@lab.com`
- **Senha:** `admin123`

### 2. Front-end
Em um segundo terminal:
```bash
cd frontend
npm install
npm run dev
```
Interface disponível em `http://localhost:5173`.

---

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

---

## Manutenção e Evolução

### 1. Atualização do Catálogo de Exames
- Novos exames, sinônimos, regras de jejum e prazos de laboratório de apoio podem ser gerenciados diretamente pelas rotas protegidas da API (perfil `admin`, via token JWT) ou atualizados na carga inicial em `backend/src/database/seed.js`.
- Em produção no Render, o arquivo `server.js` executa `popularSeVazio()` na inicialização, garantindo que o banco SQLite seja repovoado automaticamente caso o disco efêmero seja reiniciado.

### 2. Verificação de Regressão antes de Novas Entregas
Antes de abrir qualquer Pull Request para a branch `main`, execute a suíte automatizada e o build de produção:
- **Testes automatizados (16 testes Jest + Supertest):** `npm test` (na raiz do projeto).
- **Build do Front-end (Vite):** `cd frontend && npm run build`.

### 3. Deploy Contínuo (CI/CD via Render)
- Tanto o **Web Service** (API) quanto o **Static Site** (Front-end) estão conectados à branch `main` com *Auto-Deploy* ativo.
- **API (`sqlite3` no Linux):** o Build Command deve manter `npm install && npm rebuild sqlite3 --build-from-source` para evitar incompatibilidades de binário (`GLIBC`) no servidor.
- **Front-end (Rotas SPA):** o Static Site utiliza regra de **Rewrite** (`/*` → `/index.html`) para suportar recarregamento direto em qualquer rota do React Router sem erro `404`.

---

## Documentação e Entregáveis

* [Especificação e ADR-01](docs/spec.md)
* [Plano e Evidências de Testes](docs/TestCasePlan.md)
* [Manual do Usuário](docs/Manual_do_Usu%C3%A1rio.pdf)
* [Registro de Utilização da IA](docs/Registro_de_Utiliza%C3%A7%C3%A3o_da_IA.pdf)
* [Apresentação Final (Slides)](docs/Apresentacao_GuidLab.pdf)

---

## Autor

**Erick Pereira Pontes** — Análise e Desenvolvimento de Sistemas (UNIFACISA)  
GitHub: [@Erick-PPontes](https://github.com/Erick-PPontes)