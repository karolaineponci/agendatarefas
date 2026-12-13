# Agenda de Tarefas   

Aplicação web full stack para organizar tarefas por categoria: front-end em Vue 3, API própria em Express e dados em MySQL, com rotas protegidas por token JWT.

## Integrantes

- Karolaine Ponci dos Santos

## Tema, entidades e funcionalidades

**Tema:** gerenciador de tarefas com categorias.

**Entidades**

| Entidade | Campos |
|---|---|
| `categorias` (secundária) | `id`, `nome`, `cor` |
| `tarefas` (principal) | `id`, `titulo` (texto), `descricao` (texto), `prazo` (data), `prioridade` (número: 1 baixa, 2 média, 3 alta), `concluida` (booleano), `categoria_id` (chave estrangeira para `categorias`) |

Há também a tabela `usuarios` (login).

**Funcionalidades**

- Cadastro, login e logout; a sessão continua após recarregar a página (F5) enquanto o token for válido.
- CRUD completo de tarefas e de categorias, com confirmação antes de excluir.
- Busca de tarefas com filtros combináveis: título, categoria, situação e prioridade.
- Validação de formulários em português, indicadores de carregamento e mensagens de sucesso/erro.
- API pública externa: **BrasilAPI** (próximos feriados nacionais), exibida na página inicial.
- Telas privadas protegidas por `router.beforeEach` (inclusive ao digitar a URL).

**Tecnologias:** Vue 3 + Vite, Vue Router, Pinia, Vuetify · Node.js, Express, MySQL (`mysql2/promise`), `jsonwebtoken`, `bcryptjs`.

## Autenticação

**Opção A – JWT próprio.** Usuário e senha ficam na tabela `usuarios` (senha com hash bcrypt). O token é assinado com `JWT_SECRET` (do `.env`) e expira em 1 hora.

**Usuário de teste (fictício):** `teste@agendatarefas.com` / `123456`

Para criá-lo, rode `npm run seed` na pasta `backend` (depois de criar o banco). O comando também cria 3 categorias de exemplo. Também é possível criar um usuário pela tela **Cadastre-se**.

## Como executar

Requisitos: Node.js 18+ e MySQL em execução.

1. Banco: `mysql -u USUARIO -p < backend/schema.sql`
2. Back-end:
   ```bash
   cd backend
   cp .env.example .env     # edite DB_USER, DB_PASSWORD e JWT_SECRET
   npm install
   npm run seed             # opcional: usuário de teste e categorias de exemplo
   npm run dev
   ```
   A API sobe em `http://localhost:3000`.
3. Front-end (em outro terminal):
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
   Acesse `http://localhost:5173`.

## Rotas da API

Todas as rotas de `/categorias` e `/tarefas` exigem o cabeçalho `Authorization: Bearer <token>`. Sem token, com token mal formado, inválido ou expirado, a resposta é `401`.

| Método | Caminho | Filtros (query string) | Exige token |
|---|---|---|---|
| POST | `/auth/register` | — | Não |
| POST | `/auth/login` | — | Não |
| GET | `/auth/me` | — | Sim |
| GET | `/categorias` | — | Sim |
| GET | `/categorias/:id` | — | Sim |
| POST | `/categorias` | — | Sim |
| PUT | `/categorias/:id` | — | Sim |
| DELETE | `/categorias/:id` | — | Sim |
| GET | `/tarefas` | `titulo`, `categoriaId`, `concluida` (`true`/`false`), `prioridade` (1 a 3) | Sim |
| GET | `/tarefas/:id` | — | Sim |
| POST | `/tarefas` | — | Sim |
| PUT | `/tarefas/:id` | — | Sim |
| DELETE | `/tarefas/:id` | — | Sim |

Exemplo: `GET /tarefas?titulo=vue&categoriaId=1`

Status usados: `200`, `201`, `400` (dados inválidos), `401` (token), `404` (não encontrado), `409` (e-mail ou nome duplicado, categoria com tarefas) e `500`.
