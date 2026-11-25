# Logo Ali: sistema real (Preact + API Hono no Cloudflare Workers + Supabase)

## Context

O repositório (`0dawara/LogoAli`) tem só a documentação e o `prototipo/` (HTML/CSS/JS puro, cerca de 1,5 mil linhas), que já implementa RF-01 a RF-07 com `localStorage`. O pedido é transformar isso num sistema publicado, leve, rápido, com poucas dependências e pouca manutenção, mantendo a UI/UX do protótipo. Decisões já tomadas pelo usuário:

- **Frontend:** Preact + Vite.
- **Backend:** API fina em Hono entre o front e o Supabase, rodando num **Cloudflare Worker**. O runtime é o dos Workers (com `nodejs_compat`), não um servidor Node. O Hono é o mesmo código nos dois.
- **RF-08:** login do prestador por **código de 6 dígitos no e-mail** (Supabase Auth OTP).
- **Moderação:** o anúncio é publicado na hora. A equipe oculta abusos pelo painel do Supabase.

Estado final:

- O repo tem dois projetos independentes, cada um com o próprio `package.json`, `Dockerfile` e `README.md`:
  - **`frontend/`**: Preact + Vite.
  - **`backend/`**: Hono + Supabase, mais as migrations em `backend/supabase/`.
  - **`shared/`** (validação comum) fica na raiz.
- **Local:** `docker compose up --build --watch` na raiz sobe os dois, com hot reload:
  - front em `http://localhost:5173`;
  - API em `http://localhost:8787`, acessada pelo front via proxy `/api`.
  - Também dá para rodar cada projeto sem Docker.
- **Produção (Cloudflare, plano Free):** dois Workers.
  - **`logo-ali`** (frontend): serve os assets pela CDN e repassa `/api/*` ao backend por **service binding**. Endereço: `https://logo-ali.<subdominio>.workers.dev`. Para o navegador é tudo a mesma origem, então não há CORS e os cookies são de primeira parte.
  - **`logo-ali-api`** (backend): sem URL pública (`workers_dev: false`). Só é alcançável pelo binding, e roda o cron de keep-alive.
- Um projeto Supabase (região São Paulo) guarda os dados e faz o login, com o banco **fechado por RLS**. Só a API, com a chave secreta, lê e grava.
- **Ambiente único:** não há projeto de dev nem Supabase local. O ambiente local (Docker ou não) fala com o mesmo projeto Supabase de produção.
- **Documentação:** READMEs do frontend e do backend, README raiz atualizado, `docs/06` e `docs/07` alinhados à arquitetura real e um novo `docs/08_operacao_e_manutencao.md`.
- `prototipo/` fica **intocado**, como entregável histórico.

Referência QuebraGalho (`pedr0tm/QuebraGalho`): é só protótipo estático, sem backend. Não há código a reaproveitar. O layout "aside" deles, com cartão de ação fixo à direita, é o mesmo padrão do nosso `.painel-contato`, que será mantido.

## Approach

Dependências totais:

- **`frontend/package.json`:**
  - `dependencies`: `preact`.
  - `devDependencies`: `vite`, `@preact/preset-vite`, `wrangler`.
- **`backend/package.json`:**
  - `dependencies`: `hono`, `@supabase/supabase-js`.
  - `devDependencies`: `wrangler`.

Mais nenhuma: nada de router, CSS framework, lib de formulário, lint ou test runner (usar `node:test`). Versões: as mais recentes no `npm i` de cada pasta, travadas pelo `package-lock.json` de cada projeto (os dois lockfiles são versionados, porque o `npm ci` do Dockerfile exige). Código em JavaScript (JSX), sem TypeScript, como o protótipo. Não há `package.json` na raiz.

### Passo 1: Estrutura do repo e Docker Compose (raiz)

Estrutura final:

```
compose.yaml  .dockerignore  .gitignore
shared/{regras.js, regras.test.js}
backend/
  package.json  package-lock.json  wrangler.jsonc  Dockerfile  .env.exemplo  README.md
  src/{index.js, app.js, supabase.js, sessao.js}
  supabase/{config.toml, migrations/, templates/codigo.html}
frontend/
  package.json  package-lock.json  vite.config.js  wrangler.jsonc  worker.js  Dockerfile  README.md
  index.html  public/{_headers, favicon.svg, fontes/}  src/
```

**`compose.yaml`.** O build context é a **raiz**, porque os dois projetos importam `shared/`. O hot reload usa **Compose Watch** (`sync`), e não bind mount: em Windows, bind mount de pasta não propaga eventos de arquivo para o container, e o `sync` grava os arquivos dentro do container, disparando o watcher do Vite e do Wrangler.

```yaml
services:
  backend:
    build: { context: ., dockerfile: backend/Dockerfile }
    ports: ["8787:8787"]
    env_file: ./backend/.env
    develop:
      watch:
        - { action: sync, path: ./backend/src, target: /app/backend/src }
        - { action: sync, path: ./shared, target: /app/shared }
        - { action: sync+restart, path: ./backend/wrangler.jsonc, target: /app/backend/wrangler.jsonc }
        - { action: rebuild, path: ./backend/package.json }
  frontend:
    build: { context: ., dockerfile: frontend/Dockerfile }
    ports: ["5173:5173"]
    environment:
      API_URL: http://backend:8787
    depends_on: [backend]
    develop:
      watch:
        - { action: sync, path: ./frontend/src, target: /app/frontend/src }
        - { action: sync, path: ./frontend/public, target: /app/frontend/public }
        - { action: sync, path: ./frontend/index.html, target: /app/frontend/index.html }
        - { action: sync, path: ./shared, target: /app/shared }
        - { action: sync+restart, path: ./frontend/vite.config.js, target: /app/frontend/vite.config.js }
        - { action: rebuild, path: ./frontend/package.json }
```

- `env_file` falha com erro claro se `backend/.env` não existir. O Wrangler carrega as variáveis do `process.env` porque o `wrangler.jsonc` declara `secrets.required` (passo 4).
- O `.env` não entra na imagem (`.dockerignore`).

**`.dockerignore`** (raiz):

```
**/node_modules
**/dist
**/.wrangler
**/.env
**/.dev.vars
.git
docs
prototipo
backend/supabase
*.pdf
*.docx
```

**`.gitignore`:** acrescentar `node_modules/`, `dist/`, `.wrangler/`, `.env`, `.dev.vars` e `supabase/.temp/`. Os padrões sem `/` inicial valem em qualquer pasta.

O compose só sobe depois que os Dockerfiles dos passos 4 e 5 existirem.

### Passo 2: Regras compartilhadas (`shared/regras.js`)

Um só arquivo de validação, usado pelo front (feedback imediato) e pela API (autoridade). Ele move para cá a lógica de `prototipo/js/telas/cadastro.js` (`MENSAGENS`, `validarCampo`) e de `prototipo/js/util.js` (`soDigitos`, `telefoneValido`).

**Exports:**

- `LIMITE_DESCRICAO = 400`
- `LIMITE_SERVICOS = 10`
- `soDigitos(t)`, `telefoneValido(t)`: regex `/^[1-9]{2}9\d{8}$/` sobre os dígitos.
- `emailValido(t)`: regex `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`.
- `MENSAGENS`: as do protótipo, com estas mudanças:
  - `email` passa a ser `"Informe um e-mail válido. É nele que chega o código."`.
  - Novas chaves:

| Chave | Texto |
| :--- | :--- |
| `codigo` | "Digite os 6 números que chegaram no seu e-mail." |
| `codigo_invalido` | "Código errado ou vencido. Confira o e-mail ou peça outro." |
| `muitas_tentativas` | "Muitas tentativas. Espere um minuto e tente de novo." |
| `whatsapp_em_uso` | "Este WhatsApp já está em outro cadastro. Entre com o e-mail usado nele." |
| `limite` | "Você já tem 10 anúncios. Exclua um para criar outro." |
| `bloqueado` | "Este anúncio foi ocultado pela equipe do Logo Ali e não pode ser editado." |
| `sem_sessao` | "Entre com seu e-mail para continuar." |
| `interno` | "Algo deu errado do nosso lado. Tente de novo em instantes." |

- `limparPrestador(entrada)`: devolve só as chaves `nome_completo`, `nome_comercial`, `cidade`, `bairro_base`, `whatsapp` (só dígitos) e `mostrar_email` (boolean). Strings com `trim()`; ausente vira `''`.
- `limparServico(entrada)`: só `titulo`, `categoria_id`, `descricao`, `regiao_atendimento`, com trim.
- `validarPrestador(p)` e `validarServico(s)`: devolvem `{ [campo]: mensagem }`, vazio quando está ok. Regras:
  - As do protótipo:
    - `nome_completo`: 2 ou mais palavras.
    - `descricao`: 20 ou mais caracteres.
    - `whatsapp`: `telefoneValido`.
    - `categoria_id`: não vazio.
    - Demais campos: 2 ou mais caracteres.
  - Máximos, iguais às constraints do banco:
    - `nome_completo`: 80
    - `nome_comercial`: 60, opcional
    - `cidade`: 60
    - `bairro_base`: 60
    - `titulo`: 70
    - `descricao`: 400
    - `regiao_atendimento`: 200
  - Acima do máximo, usar a mesma mensagem do campo.

**`shared/regras.test.js`** (`node:test` + `node:assert/strict`), casos:

- `telefoneValido`:
  - `"(85) 9 9999-9999"` → true
  - `"85899999999"` (sem o 9) → false
  - `"05999999999"` (DDD com 0) → false
  - `"8599999999"` (10 dígitos) → false
- `validarPrestador`:
  - `{nome_completo:"Raimundo"}` → contém `nome_completo`.
  - Prestador completo e válido → `{}`.
- `validarServico`:
  - `descricao` com 19 caracteres → contém `descricao`.
  - 401 caracteres → contém `descricao`.
- `limparPrestador({whatsapp:"(85) 9 9999-9999", extra:1})` → `whatsapp === "85999999999"` e sem a chave `extra`.

### Passo 3: Banco e Auth (Supabase, ambiente único)

Há **um só** projeto Supabase, usado em desenvolvimento e produção. Este passo vem antes da API porque o ambiente local já usa o projeto real. Os comandos `npx supabase` rodam **no host**, dentro de `backend/`. O CLI é ferramenta administrativa, não faz parte das imagens Docker.

1. Criar o projeto Free `logo-ali` na região South America (São Paulo).
2. Em `backend/`:
   - `npx supabase init`: cria `backend/supabase/config.toml`, necessário só para o CLI. Não há stack local.
   - `npx supabase login`.
   - `npx supabase link --project-ref <ref>`.
3. Criar `backend/supabase/templates/codigo.html`. Sem links nem marketing, conforme as boas práticas de SMTP do Supabase:

```html
<h2>Seu código de acesso</h2>
<p>Digite este código no Logo Ali:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
<p>Ele vale por 1 hora. Se não foi você que pediu, ignore este e-mail.</p>
```

4. `backend/supabase/migrations/20261125000000_esquema_inicial.sql`:

```sql
create table public.categorias (
  id text primary key, nome text not null, icone text not null,
  descricao text not null default '', ordem int not null
);
create table public.bairros (nome text primary key);
create table public.prestadores (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null unique references auth.users(id) on delete cascade,
  email text,                                   -- e-mail de login; privado
  mostrar_email boolean not null default false, -- expor e-mail no anúncio (RF-03)
  nome_completo text not null check (char_length(nome_completo) between 3 and 80),
  nome_comercial text not null default '' check (char_length(nome_comercial) <= 60),
  cidade text not null check (char_length(cidade) between 2 and 60),
  bairro_base text not null check (char_length(bairro_base) between 2 and 60),
  whatsapp text not null unique check (whatsapp ~ '^[1-9]{2}9[0-9]{8}$'),
  aceite_lgpd_em timestamptz not null default now(),
  criado_em timestamptz not null default now()
);
create table public.servicos (
  id uuid primary key default gen_random_uuid(),
  prestador_id uuid not null references public.prestadores(id) on delete cascade,
  categoria_id text not null references public.categorias(id),
  titulo text not null check (char_length(titulo) between 2 and 70),
  descricao text not null check (char_length(descricao) between 20 and 400),
  regiao_atendimento text not null check (char_length(regiao_atendimento) between 2 and 200),
  status text not null default 'ATIVO' check (status in ('ATIVO','INATIVO','BLOQUEADO')),
  data_criacao timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index servicos_prestador_idx on public.servicos (prestador_id);
create index servicos_status_data_idx on public.servicos (status, data_criacao desc);
alter table public.categorias  enable row level security;
alter table public.bairros     enable row level security;
alter table public.prestadores enable row level security;
alter table public.servicos    enable row level security;
-- sem policies: anon/authenticated não acessam nada; só a chave secreta (API) acessa.
```

   No mesmo arquivo, fazer `insert` das 12 categorias e dos 21 bairros de `prototipo/dados/catalogo.json`:
   - Categorias: copiar `id`, `nome`, `icone` e `descricao`; `ordem` = posição no array, de 1 a 12.
   - Bairros: copiar o array `bairros`.
   - Esses dados vão para produção.

   Status:
   - `INATIVO`: pausado pelo dono.
   - `BLOQUEADO`: ocultado pela equipe no Table Editor. O dono não consegue reverter.

   Para banir uma pessoa, apagar o usuário em Auth → Users. O cascade remove o prestador e os serviços.

5. Em `backend/`, rodar `npx supabase db push`: aplica a migration no projeto.
6. No painel do Supabase:
   - Auth → Email Templates: **Magic Link** e **Confirm signup**, com assunto "Seu código do Logo Ali" e corpo = `backend/supabase/templates/codigo.html`. Usuário novo recebe o modelo de confirmação; usuário existente, o de magic link. Os dois precisam do `{{ .Token }}`.
   - Auth → Providers → Email: Email OTP length = 6.
7. Auth → SMTP: **obrigatório antes de testar**. Sem SMTP próprio, o Supabase só envia para membros da equipe e no máximo 2 e-mails por hora. Configurar o Gmail da equipe:
   - Conta nova `logoali.unifor@gmail.com` (ou equivalente), com verificação em 2 etapas e senha de app.
   - Host `smtp.gmail.com`, porta 587, remetente "Logo Ali".
   - Manter o rate limit de e-mails em 30 por hora.

Não há seed. O catálogo começa vazio: os exemplos do protótipo têm WhatsApp fictício e o ambiente é único.

### Passo 4: Projeto backend (`backend/`)

**`backend/package.json`:**

- `"name": "logo-ali-backend"`, `"private": true`, `"type": "module"`.
- Scripts:
  - `"dev": "wrangler dev --ip 0.0.0.0 --port 8787"`
  - `"deploy": "wrangler deploy"`
  - `"test": "node --test \"../shared/**/*.test.js\""`

**`backend/wrangler.jsonc`:**

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "logo-ali-api",
  "compatibility_date": "2026-11-25",
  "compatibility_flags": ["nodejs_compat"],
  "main": "./src/index.js",
  "workers_dev": false,
  "preview_urls": false,
  "triggers": { "crons": ["0 12 * * *"] },
  "secrets": { "required": ["SUPABASE_URL", "SUPABASE_CHAVE_PUBLICA", "SUPABASE_CHAVE_SECRETA", "SESSAO_SEGREDO"] },
  "observability": { "enabled": true }
}
```

- `workers_dev`/`preview_urls: false`: a API não tem URL pública e só é chamada pelo Worker do frontend.
- Cron diário: evita a pausa do Supabase Free após 7 dias sem atividade.
- Limites do Workers Free: 5 crons por conta, 100 mil requisições por dia, 10 ms de CPU por requisição. A espera de rede não conta como CPU.
- `secrets.required` tem três efeitos:
  - Em dev, o Wrangler carrega essas chaves do `backend/.env` (sem Docker) ou do `process.env` (Docker, via `env_file`).
  - O `wrangler deploy` falha se faltar algum secret.
  - Chaves extras são ignoradas.

**`backend/.env.exemplo`** (copiar para `backend/.env`):

```
SUPABASE_URL=
SUPABASE_CHAVE_PUBLICA=
SUPABASE_CHAVE_SECRETA=
SESSAO_SEGREDO=
```

- `SUPABASE_URL` = `https://<ref>.supabase.co`.
- `SUPABASE_CHAVE_PUBLICA` = anon ou publishable.
- `SUPABASE_CHAVE_SECRETA` = service_role ou secret.
- `SESSAO_SEGREDO` = 32 ou mais caracteres aleatórios (`node -e "console.log(crypto.randomBytes(32).toString('hex'))"`).
- Os valores são os mesmos de produção, porque o ambiente é único.

**`backend/Dockerfile`.** Usar Debian, não Alpine: o `workerd` do Wrangler exige glibc.

```dockerfile
FROM node:22-bookworm-slim
ENV WRANGLER_SEND_METRICS=false
RUN mkdir -p /app/backend /app/shared && chown -R node:node /app
USER node
WORKDIR /app/backend
COPY --chown=node:node backend/package.json backend/package-lock.json ./
RUN npm ci
COPY --chown=node:node shared/ /app/shared/
COPY --chown=node:node backend/ ./
EXPOSE 8787
CMD ["npm", "run", "dev"]
```

O código importa `shared/` por caminho relativo (`../../shared/regras.js` a partir de `backend/src/`). Esse caminho funciona igual no host e no container (`/app/backend/src` → `/app/shared`), e o bundler do Wrangler resolve arquivos fora da pasta do projeto.

No Worker não existe `process.env` como fonte das variáveis: elas chegam em `c.env` (Hono) ou no `env` do handler.

**`backend/src/supabase.js`:**

- `let admin; export const db = (env) => admin ??= createClient(env.SUPABASE_URL, env.SUPABASE_CHAVE_SECRETA, { auth: { persistSession: false, autoRefreshToken: false } })`. Memoizado por isolate.
- `export const clienteAuth = (env) => createClient(env.SUPABASE_URL, env.SUPABASE_CHAVE_PUBLICA, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })`.
  - Usar um cliente **novo a cada chamada de auth**.
  - Nunca chamar `signInWithOtp`/`verifyOtp` no `db`: a sessão do usuário trocaria o token das consultas e a RLS passaria a negar tudo.
- `export function checar({ data, error })`: lança `error`, senão devolve `data`.
- `export async function pingar(env)`: `checar(await db(env).from('categorias').select('id', { count: 'exact', head: true }))`. Usado por `/api/saude` e pelo cron.

Nas rotas, sempre `db(c.env)` e `clienteAuth(c.env)`.

**`backend/src/sessao.js`.** Sessão própria em cookie assinado (`hono/cookie`, `setSignedCookie`/`getSignedCookie`, HMAC via WebCrypto com `c.env.SESSAO_SEGREDO`). Os tokens do Supabase não são guardados.

- Cookie `la_sessao`:
  - Valor: `${usuarioId}.${expiraEmMs}`.
  - Opções: `{ httpOnly: true, secure: true, sameSite: 'Lax', path: '/', maxAge: 2592000 }` (30 dias).
  - `secure: true` também em dev: o Chrome e o Edge aceitam em `http://localhost`.
- `criarSessao(c, usuarioId)`.
- `encerrarSessao(c)`: `deleteCookie(c, 'la_sessao', { path: '/' })`.
- `exigirSessao`: middleware. Assinatura inválida, cookie ausente ou `Date.now() > expira` → 401 `{erro:'sem_sessao', mensagem: MENSAGENS.sem_sessao}`. Senão, `c.set('usuarioId', id)`.

Proteção contra CSRF: `SameSite=Lax` + corpo obrigatoriamente JSON + nenhum CORS habilitado. Não usar o middleware `csrf()`.

**`backend/src/app.js`:** `const app = new Hono().basePath('/api')`. Exportar `default app`.

Convenções:

- Erro: `{ erro, mensagem, campos? }`.
- Corpo: `await c.req.json().catch(() => null)`; `null` → 400 `{erro:'corpo_invalido'}`.
- Helper `checar` de `backend/src/supabase.js`.
- `app.onError`: faz `console.error` e responde 500 `{erro:'interno', mensagem: MENSAGENS.interno}`.

Rotas:

| Rota | Comportamento |
| :--- | :--- |
| `GET /api/saude` | `await pingar(c.env)` → `{ok:true}`, `Cache-Control: no-store`. |
| `GET /api/catalogo` | Ver detalhe abaixo. |
| `POST /api/auth/codigo` `{email}` | Ver detalhe abaixo. |
| `POST /api/auth/verificar` `{email, codigo}` | Ver detalhe abaixo. |
| `POST /api/auth/sair` | `encerrarSessao` → 204. |
| `GET /api/eu` (sessão) | Ver detalhe abaixo. |
| `PUT /api/eu` (sessão) | Ver detalhe abaixo. |
| `POST /api/servicos` (sessão) | Ver detalhe abaixo. |
| `PATCH /api/servicos/:id` (sessão) | Ver detalhe abaixo. |
| `DELETE /api/servicos/:id` (sessão) | Ver detalhe abaixo. |

**`GET /api/catalogo`:**

- Três consultas em `Promise.all`:
  - `categorias` (`id,nome,icone,descricao`), ordenadas por `ordem`.
  - `bairros` (`nome`), ordenados por nome.
  - `servicos` com `.eq('status','ATIVO').order('data_criacao',{ascending:false})`, selecionando `id,prestador_id,categoria_id,titulo,descricao,regiao_atendimento,data_criacao,prestador:prestadores!inner(id,nome_completo,nome_comercial,cidade,bairro_base,whatsapp,email,mostrar_email)`.
- Resposta no **mesmo formato do `catalogo.json`**, sem `status`: `{categorias, bairros: string[], prestadores, servicos}`.
  - `prestadores` sem duplicatas (via `Map`), só com `id,nome_completo,nome_comercial,cidade,bairro_base,whatsapp,email`.
  - `email = mostrar_email ? email : ''`.
  - Nunca expor `usuario_id`.
- Header `Cache-Control: no-cache`. Não há cache na borda: a Cache API dos Workers só funciona em domínio próprio, não em `workers.dev`, e a consulta é leve.

**`POST /api/auth/codigo`** com `{email}`:

- `emailValido` falhou → 400 `campos.email`.
- Senão, `clienteAuth().auth.signInWithOtp({ email, options: { shouldCreateUser: true } })`.
- Erro com status 429 → 429 `{erro:'muitas_tentativas'}`.
- Outro erro → 400 `campos.email`.
- Sucesso → 204.

**`POST /api/auth/verificar`** com `{email, codigo}`:

- Código fora de `/^\d{6}$/` → 400 `campos.codigo`.
- Senão, `clienteAuth().auth.verifyOtp({ email, token: codigo, type: 'email' })`.
- Erro 429 → 429. Outro erro → 400 `{erro:'codigo_invalido', campos:{codigo: MENSAGENS.codigo_invalido}}`.
- Sucesso:
  - `criarSessao(c, data.user.id)`.
  - Buscar o prestador por `usuario_id`.
  - Responder 200 `{prestador: {id, nome_completo, nome_comercial} | null}`.

**`GET /api/eu`** (sessão):

- Resposta: `{email, prestador | null, servicos}`.
  - `prestador`: `{id,nome_completo,nome_comercial,cidade,bairro_base,whatsapp,mostrar_email}`.
  - `servicos`: todos os do prestador, qualquer status, com `id,categoria_id,titulo,descricao,regiao_atendimento,status,data_criacao`, mais novos primeiro.
- `email` = `prestador.email`. Se não houver prestador, usar `db.auth.admin.getUserById(id)`.

**`PUT /api/eu`** (sessão). Recebe `limparPrestador(corpo)` + `aceite_lgpd`:

- Validação falhou → 400 `campos`.
- Prestador não existe:
  - `aceite_lgpd !== true` → 400 `campos.lgpd`.
  - Senão, insert com `usuario_id`, `email` (de `admin.getUserById`) e os campos.
- Prestador existe: update dos campos.
- Erro Postgres `23505` no whatsapp → 409 `{erro:'whatsapp_em_uso', campos:{whatsapp: MENSAGENS.whatsapp_em_uso}}`.
- Sucesso → 200 com o prestador.

**`POST /api/servicos`** (sessão). Recebe `limparServico(corpo)`:

- Validação falhou → 400.
- Sem prestador → 409 `{erro:'sem_perfil'}`.
- `count` dos serviços do prestador ≥ `LIMITE_SERVICOS` → 409 `{erro:'limite'}`.
- Erro `23503` (categoria inexistente) → 400 `campos.categoria_id`.
- Insert → 201 com o serviço.

**`PATCH /api/servicos/:id`** (sessão):

- Carregar o serviço com `.eq('id',id).eq('prestador_id', meuPrestadorId)`. Não achou → 404 (inclui serviço de outra pessoa).
- `status === 'BLOQUEADO'` → 403 `{erro:'bloqueado'}`.
- Corpo aceita `titulo`, `categoria_id`, `descricao`, `regiao_atendimento` e `status` (só `'ATIVO'` ou `'INATIVO'`, senão 400).
- Mesclar com a linha atual e rodar `validarServico`.
- Update com `atualizado_em: new Date().toISOString()` → 200.

**`DELETE /api/servicos/:id`** (sessão): mesmo filtro de dono → 404 ou 204.

Rate limit próprio na API: não fazer. Os isolates do Worker não compartilham memória. Os controles são os limites do Supabase Auth (1 código a cada 60 s por e-mail, teto de envios por hora), o WhatsApp único e o máximo de 10 serviços por prestador.

**`backend/src/index.js`** (entry do Worker, `main` do `wrangler.jsonc`):

```js
import app from './app.js';
import { pingar } from './supabase.js';
export default {
  fetch: app.fetch,
  scheduled(_controlador, env, ctx) { ctx.waitUntil(pingar(env)); },
};
```

### Passo 5: Projeto frontend (`frontend/`), portando o protótipo para Preact

**`frontend/package.json`:**

- `"name": "logo-ali-frontend"`, `"private": true`, `"type": "module"`.
- Scripts:
  - `"dev": "vite --host 0.0.0.0 --port 5173"`
  - `"build": "vite build"`
  - `"preview": "vite preview"`
  - `"deploy": "vite build && wrangler deploy"`

**`frontend/vite.config.js`:**

```js
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
export default defineConfig({
  plugins: [preact()],
  server: {
    proxy: { '/api': process.env.API_URL ?? 'http://localhost:8787' },
    fs: { allow: ['..'] },
  },
});
```

- O proxy mantém tudo na mesma origem também em dev, então o cookie de sessão funciona sem CORS.
- `fs.allow: ['..']` libera o import de `../../shared/regras.js`, que fica fora da pasta do Vite.

**`frontend/wrangler.jsonc`** (só produção):

```jsonc
{
  "$schema": "./node_modules/wrangler/config-schema.json",
  "name": "logo-ali",
  "compatibility_date": "2026-11-25",
  "main": "./worker.js",
  "assets": { "directory": "./dist", "run_worker_first": ["/api/*"] },
  "services": [{ "binding": "API", "service": "logo-ali-api" }]
}
```

**`frontend/worker.js`.** Só é invocado em `/api/*`; o resto é servido direto dos assets.

```js
export default { fetch: (request, env) => env.API.fetch(request) };
```

As rotas do front são por hash, então não é preciso `not_found_handling`.

**`frontend/public/_headers`.** Os arquivos de `/assets` têm hash no nome.

```
/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

**`frontend/Dockerfile`:**

```dockerfile
FROM node:22-bookworm-slim
RUN mkdir -p /app/frontend /app/shared && chown -R node:node /app
USER node
WORKDIR /app/frontend
COPY --chown=node:node frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY --chown=node:node shared/ /app/shared/
COPY --chown=node:node frontend/ ./
EXPOSE 5173
CMD ["npm", "run", "dev"]
```

Princípio do port: **copiar o visual e os textos do protótipo**. Só muda a forma de renderizar (JSX em vez de template string).

**Arquivos estáticos:**

- `prototipo/css/estilos.css` → `frontend/src/estilos.css`, importado em `frontend/src/main.jsx` (`import './estilos.css'`). O `@font-face` aponta para `/fontes/archivo-variavel.woff2`.
- `prototipo/fontes/*` → `frontend/public/fontes/`.
- `prototipo/favicon.svg` → `frontend/public/`.

**`frontend/index.html`:**

- Mesmo `<head>` do protótipo: meta, theme-color, preload da fonte com `href="/fontes/archivo-variavel.woff2"`.
- `<script type="module" src="/src/main.jsx">`.
- `<body><div id="raiz">…</div></body>`. Dentro de `#raiz`, deixar **o HTML estático** de topo + `<main><p class="estado-carregando" role="status">Carregando serviços…</p></main>` + rodapé, copiado do protótipo. Assim a página pinta antes do JS e o Preact substitui tudo no `render`.
- No rodapé, remover a frase "Protótipo com dados de exemplo e números fictícios."

Os arquivos abaixo ficam em `frontend/src/`.

**`util.js`:** port de `prototipo/js/util.js` **sem** `esc` (o JSX já escapa), `novoId`, `soDigitos` e `telefoneValido` (estes dois agora vêm de `shared/regras.js`). Mantém `normalizar`, `formatarTelefone`, `linkWhatsApp`, `nomeExibido`, `primeiroNome`, `iniciais`, `listaBairros` e `dataLegivel`.

**`icones.jsx`:** cada SVG de `ICONE` (`prototipo/js/ui.js`) vira um componente sem props (`Busca`, `Pino`, `Conversa`, `Telefone`, `Link`, `Voltar`, `Alerta`). O Preact aceita atributos SVG em kebab-case; colar os SVGs como estão.

**`api.js`:**

- `class ErroApi extends Error {status, erro, campos}`.
- `api(caminho, {metodo='GET', corpo})`:
  - Faz `fetch('/api'+caminho)` com JSON e `credentials: 'same-origin'`.
  - 204 → `null`.
  - Resposta não-ok → lança `ErroApi(status, json)`.
  - Falha de rede → `ErroApi(0, {erro:'rede', mensagem:'Sem conexão. Confira sua internet e tente de novo.'})`.
- Dica de sessão (só para UI, quem decide é o servidor): `lerDica()`, `salvarDica({prestadorId, nome})` e `limparDica()`, com `localStorage` na chave `logoali:sessao` e `try/catch` como no protótipo.

**`contexto.js`:** `export const Contexto = createContext()` com `{ catalogo, recarregar(), mostrarAviso(texto), dica, setDica }`. Os helpers do protótipo viram funções puras sobre `catalogo` e moram aqui:

- `categoria(cat, id)`: usa o fallback `{nome:'Outros', icone:'🔧'}`.
- `prestadorDe(cat, s)`.
- `porId`.

**`app.jsx`** (renderizado por `main.jsx` em `#raiz`):

- Roteador por hash, com hook `useHash()` que escuta `hashchange`.
- Rotas:
  - `''` / `inicio` → `Home`
  - `servico-<id>` → `Detalhe`
  - `anunciar` → `Cadastro`
  - `editar-<id>` → `Cadastro modo edição`
  - `entrar` → `Entrar`
  - `meus-anuncios` → `MeusAnuncios`
  - `meu-perfil` → `MeuPerfil`
  - qualquer outra → `NaoEncontrado`
- Carrega `/api/catalogo` uma vez. Enquanto carrega, mostra o "Carregando serviços…". Em caso de erro, mostra o bloco de erro de `prototipo/js/app.js` (com "Tentar de novo" chamando `recarregar`).
- A cada troca de rota, igual ao protótipo:
  - `document.title`: cada tela recebe `definirTitulo` ou chama um `useTitulo(texto)`.
  - `scrollTo(0,0)`.
  - Foco no `h1` (lógica de `focarTitulo`), exceto na Home.
  - Classe `tem-barra` no body só no Detalhe.
  - Link "Pular para o conteúdo".
- Topo:
  - CTA `#anunciar` com `aria-current` na rota de cadastro.
  - Novo link de texto `.topo-link`: "Meus anúncios" (`#meus-anuncios`) se houver `dica`; senão, "Entrar" (`#entrar`).
- Aviso (toast) com o mesmo comportamento de `mostrarAviso` (3,2 s).

**Componentes e telas:**

- `componentes/Card.jsx`: port de `htmlCard(s, p, {previa})`.
- `telas/Home.jsx`: port de `prototipo/js/telas/home.js`:
  - Mesmos filtros (texto, chips de categoria, bairro) e a mesma função `filtrar`.
  - Contagem com `aria-live`, estado vazio, "Limpar filtros".
  - Os filtros ficam num objeto no escopo do módulo, usado como estado inicial, para sobreviver à ida e volta do Detalhe, como no protótipo.
- `telas/Detalhe.jsx`: port de `detalhe.js`.
  - Remover a `nota-local`.
  - Mostrar o botão de e-mail quando `p.email` não estiver vazio.
  - Adicionar o link "Editar este anúncio" (`#editar-<id>`) quando `dica.prestadorId === p.id`.
- `telas/NaoEncontrado.jsx`: port de `renderNaoEncontrado`.

### Passo 6: Cadastro, login e gestão (RF-01..03 e RF-08)

**`componentes/Campo.jsx`:** port de `campo()`. Props: `nome`, `rotulo`, `dica`, `erro`, `children`.

- O controle recebe `aria-describedby` (dica + erro) e `aria-invalid`.
- O bloco recebe a classe `invalido`.
- A mensagem de erro aparece com o ícone `Alerta`.

**Formulários:**

- `componentes/CamposPrestador.jsx`: fieldset "Sobre você" do protótipo (nome_completo, nome_comercial, cidade padrão "Fortaleza", bairro_base com `datalist` de `catalogo.bairros`) + "WhatsApp" com máscara `formatarTelefone` no input + checkbox `mostrar_email`, com rótulo "Mostrar meu e-mail no anúncio".
- `componentes/CamposServico.jsx`: fieldset "Seu serviço" do protótipo: título, radios de categoria, descrição com contador `n/400`, bairros de atendimento.

Os dois são controlados: props `valores`, `erros`, `aoMudar(nome, valor)`.

**`componentes/EtapaCodigo.jsx`.** Props: `email`, `aoConfirmar(resposta)`, `aoTrocarEmail()`.

- Texto: "Enviamos um código de 6 números para **{email}**."
- Input `codigo` com `inputmode="numeric" autocomplete="one-time-code" maxlength="6"` e classe nova `.entrada-codigo` (fonte grande, `letter-spacing`).
- Botões:
  - "Confirmar": `POST /api/auth/verificar`.
  - "Reenviar código": desabilitado com contagem regressiva de 60 s. Chama `POST /api/auth/codigo`.
  - "Trocar e-mail".
- Erros 400 e 429 aparecem sob o campo (`codigo_invalido` / `muitas_tentativas`).

**`telas/Cadastro.jsx`** (`#anunciar`). Ao montar, se houver `dica`, faz `GET /api/eu`. Um 401 limpa a dica e trata como deslogado. Três estados:

**(a) Deslogado:**

- Campos: `CamposPrestador` + `CamposServico` + campo "Seu e-mail" (`type="email"`, dica "Enviamos um código para confirmar. Ele não aparece no anúncio, a não ser que você marque a opção acima.") + checkbox LGPD com o texto do protótipo + prévia ao vivo do `Card`. Mesmo layout `form-layout`/`previa`.
- Submit:
  1. Validar tudo com `shared/regras.js`. Se houver erro: focar o primeiro inválido, rolar até ele e mostrar o aviso "Falta corrigir 1 campo." / "Faltam corrigir N campos.", como no protótipo.
  2. `POST /api/auth/codigo`.
  3. Trocar o botão de envio pela `EtapaCodigo`. Os campos ficam `disabled`.
- Ao confirmar o código:
  1. `PUT /api/eu` (prestador + `aceite_lgpd: true`). O PUT também atualiza o perfil de quem já tinha cadastro.
  2. `POST /api/servicos`.
  3. `salvarDica`.
  4. `recarregar()`.
  5. `location.hash = '#servico-'+id`.
  6. Aviso "Serviço publicado! Para editar depois, toque em Entrar e use seu e-mail."
- 409 `whatsapp_em_uso` → sai da etapa de código (a sessão já está criada), mostra o erro no campo WhatsApp e reabilita o form. Um novo submit faz direto `PUT` + `POST`, sem código.

**(b) Logado sem prestador:** igual a (a), mas sem o campo e-mail e sem etapa de código. O submit faz `PUT` + `POST`.

**(c) Logado com prestador:**

- No lugar do "Sobre você", mostrar o `resumo-prestador` do protótipo ("Cadastrando como …", com o link "Editar meus dados" → `#meu-perfil`).
- Campos: só `CamposServico`, sem LGPD (o aceite já está gravado).
- Submit → `POST /api/servicos`.
- 409 `limite` → aviso com `MENSAGENS.limite`.

**Modo edição** (`#editar-<id>`):

- Exige sessão: 401 → `#entrar`.
- Carrega o serviço a partir de `GET /api/eu`:
  - Não achou → `NaoEncontrado`.
  - `BLOQUEADO` → mostra `MENSAGENS.bloqueado`, sem formulário.
- Pré-preenche `CamposServico`, com o título "Editar anúncio" e o botão "Salvar alterações".
- `PATCH` → `recarregar()` → `#meus-anuncios` → aviso "Anúncio atualizado."

Em todos os estados: botão desabilitado com o texto "Publicando…" / "Salvando…" enquanto a requisição está em andamento; erros 400 com `campos` vão para o campo correspondente; `ErroApi` sem `campos` vira aviso com `mensagem`.

**`telas/Entrar.jsx`** (`#entrar`):

- Título "Entrar para editar seus anúncios", campo e-mail e botão "Enviar código" → `EtapaCodigo`.
- Sucesso:
  1. `salvarDica({prestadorId: r.prestador?.id ?? null, nome: r.prestador ? nomeExibido(r.prestador) : null})`.
  2. `#meus-anuncios`.

**`telas/MeusAnuncios.jsx`** (`#meus-anuncios`). Ao montar, `GET /api/eu`. Um 401 faz `limparDica()` + `#entrar`.

- Sem prestador: estado vazio "Você ainda não tem anúncios", com botão "Cadastrar meu serviço".
- Com prestador:
  - Cabeçalho "Olá, {primeiroNome}" com os botões:
    - "Novo anúncio": oculto quando houver 10 ou mais.
    - "Editar meus dados": vai para `#meu-perfil`.
    - "Sair": `POST /api/auth/sair` → `limparDica` → `#inicio` → aviso "Você saiu."
  - Lista `.lista-meus`. Cada item tem título, categoria e o selo `.status`:
    - `.status-ativo`: "No ar"
    - `.status-pausado`: "Pausado"
    - `.status-oculto`: "Oculto pela equipe"
  - Ações por item:
    - "Ver" (`#servico-<id>`): só quando ATIVO.
    - "Editar": vai para `#editar-<id>`.
    - "Pausar" / "Reativar": `PATCH {status}`.
    - "Excluir": `confirm("Excluir este anúncio? Não dá para desfazer.")` → `DELETE`.
  - Itens BLOQUEADOS não mostram ações.
  - Após cada mutação: recarregar `/api/eu` + `recarregar()` + aviso ("Anúncio pausado." / "Anúncio no ar de novo." / "Anúncio excluído.").

**`telas/MeuPerfil.jsx`** (`#meu-perfil`): `GET /api/eu` → `CamposPrestador` pré-preenchido, sem LGPD → `PUT /api/eu` → atualizar a dica → `#meus-anuncios` → aviso "Dados atualizados." Um 409 do WhatsApp vai para o campo.

**CSS novo**, no fim de `estilos.css`, só com as variáveis existentes (`--verde`, `--sol`, `--linha`, `--erro` etc.), alvo mínimo `var(--alvo)` e suporte ao modo escuro herdado:

- `.topo-link`
- `.entrada-codigo`
- `.etapa-codigo`
- `.lista-meus` e seus itens
- `.status` com as variantes `-ativo`, `-pausado` e `-oculto`

### Passo 7: Documentação

Tudo em português, no tom dos docs existentes.

**`backend/README.md`:**

- Stack e o papel de cada arquivo de `src/`.
- Variáveis do `.env` (tabela: nome, de onde tirar no painel do Supabase, para que serve).
- Como rodar:
  - com Docker: `docker compose up --build --watch backend`, a partir da raiz;
  - sem Docker: `npm ci && npm run dev` em `backend/`.
- `npm test` (sem Docker) e `docker compose run --rm backend npm test`.
- **Tabela de endpoints:** método, rota, sessão sim/não, corpo, resposta de sucesso e erros, copiados do passo 4.
- Banco: tabelas e colunas, migrations (`npx supabase db push` em `backend/`) e como criar uma nova migration (`npx supabase migration new <nome>`).
- Configuração do Auth no painel (templates, OTP de 6 dígitos, SMTP).
- Deploy do Worker `logo-ali-api`: secrets, `wrangler deploy` e o fato de não ter URL pública.

**`frontend/README.md`:**

- Stack e estrutura de `src/` (telas, componentes, `api.js`, `contexto.js`).
- **Tabela de rotas por hash** (rota → tela → requisitos RF/US).
- Como rodar:
  - com Docker: `docker compose up --build --watch` na raiz;
  - sem Docker: backend rodando + `npm ci && npm run dev` em `frontend/`, com `API_URL` opcional.
- Como o `/api` chega ao backend: proxy do Vite em dev, `worker.js` + service binding `API` em produção.
- Orçamento de peso (JS ≤ 25 KB gzip) e como conferir (`npm run build`).
- Deploy do Worker `logo-ali`.

**`README.md` (raiz):**

- Nova seção "💻 Sistema (frontend + backend)", antes da seção do protótipo:
  - Diagrama Mermaid: navegador → Worker `logo-ali` (assets) → service binding → Worker `logo-ali-api` (Hono) → Supabase (Postgres + Auth).
  - **Início rápido com Docker:**
    1. Docker Desktop aberto.
    2. `cp backend/.env.exemplo backend/.env` e preencher.
    3. `docker compose up --build --watch`.
    4. Abrir `http://localhost:5173`.
  - Links para `frontend/README.md`, `backend/README.md` e `docs/08`.
- Atualizar a árvore de "📁 Estrutura do Repositório" com `frontend/`, `backend/`, `shared/` e `compose.yaml`.
- Acrescentar `docs/08` na tabela "🗂️ Estrutura da Documentação".
- Item 3 de "🎯 Metas de Execução": trocar "HTML5 semântico, CSS3 responsivo e JavaScript interativo" pela stack real (Preact, Hono no Cloudflare Workers, Supabase).

**`docs/06_arquitetura_e_modelo_de_dados.md`:**

- §1:
  - Trocar o diagrama "LocalStorage / Mock Data" pela arquitetura real (os 2 Workers + Supabase).
  - Substituir o parágrafo "Decisão pendente (até 30/10)" por "Decisão: Supabase (Postgres + Auth por código no e-mail), acessado só pela API".
- §2/§3: acrescentar ao modelo os campos `usuario_id`, `email` (privado), `mostrar_email`, `aceite_lgpd_em`, `criado_em` (Prestador) e `atualizado_em` (Serviço), mais o status `BLOQUEADO` (ocultado pela equipe).
- §4: acrescentar as telas Entrar, Meus anúncios e Meu perfil (RF-08).
- §5: registrar Preact (JSX) mantendo as diretrizes de HTML semântico/CSS.

**`docs/07_plano_de_trabalho.md` §6:** trocar o item "Decisão técnica até 30/10" por uma linha dizendo que a decisão foi tomada (opção b, Supabase) e apontando para `docs/06` e `docs/08`.

**`docs/08_operacao_e_manutencao.md`** (novo, no cabeçalho padrão dos outros docs: equipe, base, disciplina):

- **Contas e serviços:**
  - Cloudflare: Workers `logo-ali` e `logo-ali-api`.
  - Supabase: projeto `logo-ali`.
  - Gmail do SMTP.
  - Quem tem acesso e onde ficam os segredos: secrets do Worker, `backend/.env` local nunca commitado.
- **Deploy:** push na `main` publica pelo Workers Builds. Ordem do primeiro deploy (backend antes do frontend). Como ver logs (Observability do Worker).
- **Moderação:**
  - Ocultar um anúncio: Table Editor → `servicos.status = 'BLOQUEADO'`.
  - Banir uma pessoa: Auth → Users → apagar (cascade).
- **Pausa do Supabase:** o cron diário evita a pausa. Se o projeto pausar mesmo assim, usar Restore no painel.
- **Problemas comuns:**
  - Código não chega: SMTP, limite de 30/h, pasta de spam.
  - "Muitas tentativas": limite de 60 s por e-mail.
  - Site sem dados: conferir `/api/saude`.
- **Limites do plano grátis** (tabela): Workers 100 mil req/dia e 10 ms CPU; Supabase 500 MB e pausa por inatividade; Gmail cerca de 500 e-mails/dia.
- **Limpeza de dados de teste:** apagar os usuários de teste em Auth → Users.

### Passo 8: Publicação no Cloudflare

Passos manuais, um integrante com acesso. O backend vem primeiro, porque o service binding do frontend exige que o Worker `logo-ali-api` exista.

1. Criar uma conta Cloudflare (plano Free). No host, em `backend/`:
   1. `npx wrangler login`.
   2. Para cada um dos 4 nomes do `.env.exemplo`, rodar `npx wrangler secret put <NOME>` e colar o valor. Se o Worker `logo-ali-api` ainda não existir, o Wrangler oferece criá-lo: aceitar.
   3. `npm run deploy`.
2. Workers & Pages → `logo-ali-api` → Settings → Builds → conectar o repo `0dawara/LogoAli`:
   - Root directory `backend`.
   - Branch `main`.
   - Sem build command.
   - Deploy command `npx wrangler deploy`.
3. Workers & Pages → Create → Import a repository → `0dawara/LogoAli`:
   - Nome do Worker `logo-ali`.
   - Root directory `frontend`.
   - Branch `main`.
   - Build command `npm run build`.
   - Deploy command `npx wrangler deploy`.
   - Fazer o deploy e anotar a URL `https://logo-ali.<subdominio>.workers.dev`.
4. Supabase → Auth → URL Configuration → Site URL = essa URL.

A partir daí, cada push na `main` publica os dois Workers.

## Critical files & anchors

- `prototipo/js/telas/cadastro.js`: `MENSAGENS`, `validarCampo`, `dadosDoForm` e o fluxo de submit. É a fonte das regras e dos textos que vão para `shared/regras.js` e `Cadastro.jsx`.
- `prototipo/js/telas/home.js`: `filtrar()` e `renderResultados()`. A busca normaliza acentos, considera o bairro base **e** a região de atendimento e exige todos os termos.
- `prototipo/js/ui.js`: `htmlCard` e `ICONE`. Marcação e acessibilidade do card (aria-label do WhatsApp, prévia com `tabindex=-1`).
- `prototipo/dados/catalogo.json`: categorias e bairros, que vão para a migration.
- `prototipo/css/estilos.css`: visual completo, copiado sem redesenho.

## Verification

**Pré-requisitos:**

1. Passo 3 concluído: migration aplicada e SMTP configurado.
2. Docker Desktop aberto (está instalado na máquina, mas o daemon estava parado).
3. Na raiz: `cp backend/.env.exemplo backend/.env` e preencher com os valores do projeto Supabase.
4. Na raiz: `docker compose up --build --watch`. Esperar os logs "Ready on http://0.0.0.0:8787" (Wrangler) e "Local: http://localhost:5173/" (Vite).

Para receber os códigos, usar aliases de um Gmail da equipe (`fulano+teste1@gmail.com`, `fulano+teste2@gmail.com`). O Supabase trata cada alias como um usuário diferente, e todos chegam na mesma caixa.

**Checagens:**

1. **Regras:** `docker compose run --rm backend npm test` → todos os casos do passo 2 passam.
2. **Banco fechado:** `curl "https://<ref>.supabase.co/rest/v1/prestadores?select=*" -H "apikey: <chave pública>"` → `[]`, mesmo depois dos cadastros abaixo.
3. **API no ar (Docker):**
   - Direto no backend: `curl http://localhost:8787/api/saude` → `{"ok":true}`.
   - Pelo proxy do front: `curl http://localhost:5173/api/catalogo` → 12 categorias, 21 bairros, `servicos: []`.
4. **Hot reload (Docker no Windows):**
   - Trocar o texto do `h1` da Home em `frontend/src/telas/Home.jsx` e salvar → o navegador em `localhost:5173` atualiza sozinho.
   - Trocar o `{ok:true}` de `/api/saude` por `{ok:true, v:2}` e salvar → em poucos segundos, `curl http://localhost:8787/api/saude` mostra `"v":2`.
   - Desfazer as duas mudanças.
5. **US-01, cenário 2:** em `#anunciar`, deixar o WhatsApp vazio e enviar → "Por favor, informe um número de contato válido", com foco no campo.
6. **US-01, cenário 1 (persistência compartilhada):**
   1. Preencher: "Conserto de Ar-Condicionado", Refrigeração, bairro Cocó, atende "Cocó, Aldeota", WhatsApp `(85) 9 9999-0001`, e-mail `+teste1` → enviar.
   2. Pegar o código no Gmail → confirmar.
   3. Resultado: cai em `#servico-<id>` com o aviso de sucesso.
   4. Abrir `http://localhost:5173` numa **janela anônima**: o anúncio aparece no catálogo.
   5. `curl .../api/catalogo` mostra o serviço, sem `usuario_id` e com `email` vazio.
7. **Segundo prestador:** em outro navegador, com o e-mail `+teste2` e o WhatsApp `(85) 9 9999-0002`, publicar "Instalação de tomadas", categoria Eletricista, bairro Messejana, atende "Messejana, Cambeba".
8. **US-02:**
   - Na Home, chip "Eletricista" + bairro "Messejana" → só o serviço do teste2, com a contagem anunciada.
   - Chip "Refrigeração" + "Messejana" → estado vazio "Ninguém anunciou isso nesse bairro".
9. **US-03:** o botão "Falar no WhatsApp" do card do teste2 abre `https://wa.me/5585999990002?text=Ol%C3%A1!%20Vi%20seu%20an%C3%BAncio%20%22Instala%C3%A7%C3%A3o%20de%20tomadas%22...` em nova aba.
10. **RF-08 (teste1):**
    1. Em `#meus-anuncios`, Pausar → na janela anônima (recarregar) o anúncio some. Reativar → volta.
    2. Editar o título → o novo título aparece no detalhe.
11. **Posse:** com o cookie do teste2 (DevTools → copiar `la_sessao`), rodar `curl -X PATCH http://localhost:5173/api/servicos/<id do teste1> -H "Cookie: la_sessao=<valor>" -H "Content-Type: application/json" -d '{"status":"INATIVO"}'` → 404.
12. **WhatsApp único:** em `#meu-perfil` do teste2, trocar para `(85) 9 9999-0001` → erro no campo com `MENSAGENS.whatsapp_em_uso`.
13. **Moderação:** no Table Editor do Supabase, mudar o `status` do serviço do teste2 para `BLOQUEADO` → some do catálogo; em `#meus-anuncios` do teste2 aparece "Oculto pela equipe", sem ações.
14. **Excluir:** teste1 exclui o anúncio → some da lista e do catálogo.
15. **Leveza:** `docker compose run --rm frontend npm run build` → a saída do Vite mostra o JS total ≤ 25 KB gzip. Registrar o número.
16. **Sem Docker:**
    1. Parar o compose.
    2. Em `backend/`: `npm ci && npm run dev`.
    3. Em outro terminal, em `frontend/`: `npm ci && npm run dev`.
    4. `http://localhost:5173` carrega o catálogo. Isso prova as instruções "sem Docker" dos READMEs.
17. **Documentação:** seguir o "Início rápido com Docker" do `README.md` raiz literalmente, num clone limpo do repo (`git clone` numa pasta temporária + copiar o `backend/.env`) → o site abre em `http://localhost:5173` sem nenhum passo fora do README.
18. **Produção (após o passo 8):**
    1. `curl https://logo-ali.<subdominio>.workers.dev/api/saude` → `{"ok":true}` (passa pelo service binding).
    2. `https://logo-ali-api.<subdominio>.workers.dev` não responde com a API (o `workers_dev` está desligado).
    3. Repetir a checagem 6 na URL publicada.
    4. No painel do Worker `logo-ali-api`, a aba de Cron Triggers lista o agendamento `0 12 * * *`.
    5. Lighthouse mobile (Chrome DevTools) na Home publicada: Performance e Acessibilidade ≥ 90 (a meta do doc 07 é ≥ 85).
19. **Limpeza:** apagar os usuários `+teste1` e `+teste2` em Supabase → Auth → Users. O cascade remove prestadores e serviços, e o catálogo de produção volta a ficar vazio.

## Assumptions & contingencies

- **Produção começa vazia**, sem os exemplos do protótipo. Antes da validação de 02/12, a equipe cadastra prestadores reais.
- **SMTP via Gmail com senha de app** (sem domínio próprio). Se o Google bloquear os envios, trocar por Brevo (SMTP grátis, 300 por dia, com remetente verificado) nas mesmas telas de SMTP do Supabase.
- **Domínio próprio.** Fica em `workers.dev`. Se a equipe ganhar um domínio, basta adicioná-lo no Worker `logo-ali` → Settings → Domains & Routes; nada no código muda.
- **Hot reload no Docker.** Se o `sync` do Compose Watch não disparar o reload do Wrangler dentro do container, trocar a regra `sync` de `./backend/src` por `sync+restart`, que reinicia o `wrangler dev` a cada mudança.
- **Secrets no primeiro deploy.** Se o `wrangler secret put` não oferecer criar o Worker inexistente, rodar primeiro `npx wrangler deploy` em `backend/` com o bloco `secrets` temporariamente comentado, cadastrar os 4 secrets e então descomentar.
