# Plano de Casos de Teste (TestCasePlan) — GuidLab

## 1. Objetivo
Validar as regras de negócio, a segurança de rotas (RBAC) e os fluxos funcionais das Histórias de Usuário (**US01 a US04**) do sistema **GuidLab**, garantindo estabilidade tanto na camada de serviço/API quanto na interface web.

## 2. Estratégia e Ambiente de Testes
* **Ferramentas:** Jest + Supertest (back-end) e validação manual guiada no navegador (front-end).
* **Isolamento de dados:** Quando `NODE_ENV=test`, o Sequelize executa o SQLite em memória (`:memory:`), impedindo qualquer alteração no banco local de desenvolvimento (`backend/database.sqlite`).
* **Execução local (na pasta raiz do projeto):**
  * `npm test` — executa toda a suíte em sequência (`--runInBand`).
  * `npm run test:coverage` — executa os testes com relatório de cobertura.

---

## 3. Casos de Teste Automatizados — Unitários (`backend/tests/fichaService.test.js`)

| ID | Cenário | Entrada | Resultado Esperado | US / Requisito | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CT-U01** | Lista vazia na ficha unificada | `[]` | Retorna `total_exames: 0`, `exige_jejum: false`, `maior_jejum_horas: 0`, `maior_prazo_dias_uteis: 0` e arrays vazios | US03 | Passou |
| **CT-U02** | Exames sem obrigatoriedade de jejum | Creatinina (0h) + Ureia (0h) | Retorna `exige_jejum: false`, resumo indicando jejum não obrigatório e 1 restrição consolidada | US02 / US03 | Passou |
| **CT-U03** | Consolidação de maior jejum, maior prazo e apoio externo | Creatinina (0h, 1d), Ácido Úrico (8h, 1d), Triglicerídeos (12h, 1d), Vitamina D (0h, 3d, apoio) | Prevalece `maior_jejum_horas: 12`, `maior_prazo_dias_uteis: 3`, `possui_laboratorio_apoio: true` com `['Vitamina D (25-OH)']` e 4 restrições | US03 / US04 | Passou |

---

## 4. Casos de Teste Automatizados — Integração API (`backend/tests/api.test.js`)

| ID | Endpoint | Cenário Testado | Status HTTP Esperado | Validação Principal | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CT-I01** | `GET /` | Health check da API | `200` | Mensagem contém `GuideLab` | Passou |
| **CT-I02** | `POST /auth/cadastrar` | Rejeição de senha curta (< 6 caracteres) | `400` | Erro informando mínimo de 6 caracteres | Passou |
| **CT-I03** | `POST /auth/cadastrar` | Cadastro de paciente e bloqueio de e-mail duplicado | `201` / `400` | Primeiro cria com ID; segundo retorna `já cadastrado` | Passou |
| **CT-I04** | `POST /auth/login` | Login inválido, login paciente e login admin | `401` / `200` / `200` | Retorna `role` (`paciente` / `admin`) e token JWT válido | Passou |
| **CT-I05** | `GET /categorias` e `GET /exames` | Acesso público ao catálogo sem token | `200` | Listagens disponíveis sem autenticação | Passou |
| **CT-I06** | `GET /exames?busca=ast` | Busca inteligente por sigla/sinônimo (US01) | `200` | Localiza exatamente `TGO` | Passou |
| **CT-I07** | `GET /exames?busca=acido` | Busca ignorando acentuação (US01) | `200` | Localiza exatamente `Ácido Úrico` | Passou |
| **CT-I08** | `GET /exames/:id` | Detalhes do exame (US02/US04) e ID inexistente | `200` / `404` | Retorna `laboratorio_apoio: true` e `prazo_dias_uteis: 3`; retorna `404` para ID `9999` | Passou |
| **CT-I09** | `GET /exames/recomendados` | Filtro por categoria e validação de idade inválida | `200` / `400` | Filtra apenas categoria informada e rejeita `idade=abc` | Passou |
| **CT-I10** | `POST /exames/ficha-unificada` | Geração da ficha consolidada e rejeição de lista vazia (US03/US04) | `200` / `400` | Calcula `maior_jejum_horas: 8`, `maior_prazo_dias_uteis: 3` e lista apoio externo | Passou |
| **CT-I11** | `POST /exames` | Bloqueio RBAC sem token e com token de paciente | `401` / `403` | Apenas perfil `admin` pode alterar o catálogo | Passou |
| **CT-I12** | `POST/PUT/DELETE /exames` | CRUD administrativo completo e `404` ao deletar novamente | `201` / `200` / `200` / `404` | Admin cria, atualiza jejum, exclui e recebe `404` na segunda exclusão | Passou |
| **CT-I13** | `POST/GET/DELETE /listas` | Gestão de listas pessoais pelo paciente autenticado | `201` / `200` / `200` | Paciente salva, consulta e remove sua própria lista | Passou |

---

## 5. Casos de Teste Funcionais Manuais — Front-end (Navegador)

| ID | Fluxo | Ação Executada | Resultado Observado | US | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CT-M01** | Busca em tempo real na Home | Digitar `ast` e depois `vitamina d` no campo de busca | Exibe `TGO` pelo sinônimo e `Vitamina D (25-OH)` com selo de apoio externo | US01 / US04 | Passou |
| **CT-M02** | Combinação busca + categoria | Adicionar `Vitamina D (25-OH)` pela busca, selecionar categoria `Colesterol` e gerar ficha | Tela `Resultado` lista exames corretos e calcula `Jejum máximo: 12 horas` e `Prazo: até 3 dias úteis` | US02 / US03 / US04 | Passou |
| **CT-M03** | Impressão limpa (`@media print`) | Clicar em `Imprimir ficha unificada` | Oculta Navbar, banner, cards de seleção e botões, exibindo apenas a ficha formatada | US03 | Passou |
| **CT-M04** | Responsividade e cabeçalho | Validar alinhamento da `Navbar` sem cortes | Logo, `Entrar` e `Criar conta` exibidos integralmente sem overflow horizontal | UI | Passou |

---

## 6. Resumo da Execução Automatizada
* **Suítes executadas:** 2 (`fichaService.test.js` e `api.test.js`)
* **Total de testes automatizados:** 16 aprovados, 0 falhas

---

## Evidências de Execução e Defeitos Corrigidos

### Resultado da Suíte Automatizada (`npm test`)

Execução realizada em banco SQLite isolado em memória (`:memory:`) com Jest e Supertest:

```text
 PASS  backend/tests/api.test.js
  ● Console

    console.log
      ◇ injected env (1) from .env // tip: ⌁ auth for agents [www.vestauth.com]

      at _log (node_modules/dotenv/lib/main.js:131:11)

    console.log
      ◇ injected env (0) from .env // tip: ◈ secrets for agents [www.dotenvx.com]

      at _log (node_modules/dotenv/lib/main.js:131:11)

    console.log
      ◇ injected env (0) from .env // tip: ⌘ enable debugging { debug: true }

      at _log (node_modules/dotenv/lib/main.js:131:11)

 PASS  backend/tests/fichaService.test.js

Test Suites: 2 passed, 2 total
Tests:       16 passed, 16 total
Snapshots:   0 total
Time:        5.146 s
Ran all test suites.
```

### Defeitos Identificados e Correções Aplicadas

| Defeito / Incidente Identificado | Causa | Correção Aplicada |
| :--- | :--- | :--- |
| Banco vazio após reinício no Render | Disco efêmero da instância gratuita | Rotina de *auto-seed* (`popularSeVazio()`) na inicialização do `server.js` |
| Falha nativa do `sqlite3` no Linux | Incompatibilidade de binário (`GLIBC`) | Build ajustado para `npm install && npm rebuild sqlite3 --build-from-source` |
| Erro `404` ao recarregar `/resultado` com `F5` | Roteamento SPA sem redirecionamento | Regra de *Rewrite* (`/*` → `/index.html`) no Render Static Site |