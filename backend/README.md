# Logo Ali: backend

API fina em **Hono** que roda num **Cloudflare Worker** (`logo-ali-api`) e fala com o **Supabase** (Postgres + Auth). Só ela lê e grava no banco, com a chave secreta. O navegador nunca acessa o Supabase direto.

- **Runtime:** Cloudflare Workers (`nodejs_compat`), em JavaScript, sem TypeScript.
- **Dependências:** `hono` e `@supabase/supabase-js` (mais `wrangler` para rodar e publicar).
- **Validação:** `../shared/regras.js`, o mesmo arquivo que o frontend usa.
- **Sem URL pública:** em produção o Worker só é alcançável pelo *service binding* do Worker do frontend (`workers_dev: false`). Também roda o cron diário que evita a pausa do Supabase.

## Arquivos de `src/`

| Arquivo | Papel |
| :--- | :--- |
| `index.js` | Entrada do Worker: `fetch` (Hono) e `scheduled` (cron diário que chama `pingar`) |
| `app.js` | Rotas da API (`/api/...`), erros e cabeçalhos |
| `supabase.js` | Clientes do Supabase (`db` administrativo, `clienteAuth` para o código por e-mail), `checar` e `pingar` |
| `sessao.js` | Sessão em cookie assinado (`la_sessao`, HMAC) e o middleware `exigirSessao` |

## Variáveis do `.env`

Copie `.env.exemplo` para `.env` e preencha. O arquivo não vai para o Git. Os valores são os mesmos de produção, porque o ambiente é único.

| Variável | De onde tirar | Para que serve |
| :--- | :--- | :--- |
| `SUPABASE_URL` | Supabase → Project Settings → API → Project URL (`https://<ref>.supabase.co`) | Endereço do projeto |
| `SUPABASE_CHAVE_PUBLICA` | Mesma tela → chave `anon` / *publishable* | Pedir e confirmar o código por e-mail (Auth) |
| `SUPABASE_CHAVE_SECRETA` | Mesma tela → chave `service_role` / *secret* | Ler e gravar no banco. **Nunca** vai ao navegador |
| `SESSAO_SEGREDO` | Gerar: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` | Assinar o cookie de sessão (32 ou mais caracteres) |

O `wrangler.jsonc` declara essas quatro como `secrets.required`: em desenvolvimento o Wrangler as lê do `.env` (ou do ambiente do container), e o `wrangler deploy` falha se faltar alguma.

## Como rodar

**Com Docker** (sobe backend e frontend, com recarga automática), a partir da raiz do repositório:

```bash
docker compose up --build --watch
# só o backend:
docker compose up --build --watch backend
```

API em <http://localhost:8787>.

**Sem Docker**, dentro de `backend/`:

```bash
npm ci && npm run dev
```

**Testes** (regras compartilhadas, `node:test`):

```bash
npm test                                  # sem Docker, em backend/
docker compose run --rm backend npm test  # com Docker, na raiz
```

## Endpoints

Erros têm o formato `{ erro, mensagem, campos? }`. O corpo das requisições é sempre JSON. As rotas com sessão exigem o cookie `la_sessao` e respondem **401** `sem_sessao` sem ele.

| Método e rota | Sessão | Corpo | Sucesso | Erros |
| :--- | :---: | :--- | :--- | :--- |
| `GET /api/saude` | não | — | `200 {ok:true}` | 500 |
| `GET /api/catalogo` | não | — | `200 {categorias, bairros, prestadores, servicos}` (só anúncios `ATIVO`; e-mail do prestador só se `mostrar_email`) | 500 |
| `POST /api/auth/codigo` | não | `{email}` | `204` (código enviado por e-mail) | 400 `campos.email`; 429 `muitas_tentativas` |
| `POST /api/auth/verificar` | não | `{email, codigo}` | `200 {prestador: {id, nome_completo, nome_comercial} \| null}` e cria a sessão | 400 `campos.codigo` / `codigo_invalido`; 429 |
| `POST /api/auth/sair` | não | — | `204` e apaga o cookie | — |
| `GET /api/eu` | sim | — | `200 {email, prestador \| null, servicos}` (todos os anúncios, qualquer status) | 401 |
| `PUT /api/eu` | sim | `{nome_completo, nome_comercial, cidade, bairro_base, whatsapp, mostrar_email, aceite_lgpd}` | `200` com o prestador. Cria na primeira vez (exige `aceite_lgpd: true`) e atualiza nas seguintes | 400 `campos`; 409 `whatsapp_em_uso` |
| `POST /api/servicos` | sim | `{titulo, categoria_id, descricao, regiao_atendimento}` | `201` com o anúncio | 400 `campos`; 409 `sem_perfil` ou `limite` (10 por prestador) |
| `PATCH /api/servicos/:id` | sim | qualquer campo acima, mais `status` (`ATIVO` ou `INATIVO`) | `200` com o anúncio | 400; 403 `bloqueado`; 404 (inclui anúncio de outra pessoa) |
| `DELETE /api/servicos/:id` | sim | — | `204` | 404 |

**Segurança.** A proteção contra CSRF vem de `SameSite=Lax`, corpo obrigatoriamente JSON e nenhum CORS habilitado. Não há *rate limit* próprio: os Workers não compartilham memória entre instâncias. Os controles são os limites do Supabase Auth (1 código por minuto por e-mail e teto de envios por hora), o WhatsApp único e o máximo de 10 anúncios por prestador.

## Banco de dados

Tabelas (esquema completo em `supabase/migrations/`):

| Tabela | Colunas principais |
| :--- | :--- |
| `categorias` | `id`, `nome`, `icone`, `descricao`, `ordem` |
| `bairros` | `nome` |
| `prestadores` | `id`, `usuario_id` (único, FK `auth.users`), `email` (privado), `mostrar_email`, `nome_completo`, `nome_comercial`, `cidade`, `bairro_base`, `whatsapp` (único), `aceite_lgpd_em`, `criado_em` |
| `servicos` | `id`, `prestador_id`, `categoria_id`, `titulo`, `descricao`, `regiao_atendimento`, `status` (`ATIVO`, `INATIVO`, `BLOQUEADO`), `data_criacao`, `atualizado_em` |

Todas as tabelas têm **RLS ligada e nenhuma policy**: `anon` e `authenticated` não acessam nada. Só a API, com a chave secreta, lê e grava. As categorias e os bairros do protótipo entram na própria migration.

**Aplicar a migration** no projeto Supabase (o CLI é ferramenta administrativa, não faz parte das imagens Docker). Em `backend/`:

```bash
npx supabase login
npx supabase link --project-ref <ref>
npx supabase db push
```

**Nova migration:** `npx supabase migration new <nome>`, editar o `.sql` criado em `supabase/migrations/` e rodar `npx supabase db push`.

**Stack local (opcional, só para testes).** O CLI sobe um Supabase completo em Docker, com um servidor de e-mail de teste (Mailpit) que recebe os códigos: `npx supabase start`, depois `npx supabase status -o env` para pegar as chaves e apontar o `.env` para `http://127.0.0.1:54321`. Para parar: `npx supabase stop`. O fluxo normal do projeto não depende disso.

## Configuração do Auth (painel do Supabase)

1. **Auth → Email Templates:** nos modelos **Magic Link** e **Confirm signup**, assunto "Seu código do Logo Ali" e corpo igual a `supabase/templates/codigo.html`. Usuário novo recebe o modelo de confirmação e usuário existente, o de magic link. Os dois precisam do `{{ .Token }}`.
2. **Auth → Providers → Email:** *Email OTP length* = 6.
3. **Auth → SMTP (obrigatório antes de testar):** sem SMTP próprio, o Supabase só envia para membros da equipe e no máximo 2 e-mails por hora. Use o Gmail da equipe (conta dedicada, verificação em 2 etapas e **senha de app**): host `smtp.gmail.com`, porta `587`, remetente "Logo Ali". Mantenha o limite em 30 e-mails por hora.
4. **Auth → URL Configuration:** *Site URL* = endereço do frontend publicado.

Os itens 1 e 2 também estão em `supabase/config.jsonc` (usado pela stack local).

## Publicar o Worker `logo-ali-api`

Um integrante com acesso, uma vez, em `backend/`:

```bash
npx wrangler login
npx wrangler secret put SUPABASE_URL            # repetir para os 4 nomes do .env.exemplo
npx wrangler secret put SUPABASE_CHAVE_PUBLICA
npx wrangler secret put SUPABASE_CHAVE_SECRETA
npx wrangler secret put SESSAO_SEGREDO
npm run deploy
```

Se o Worker ainda não existir, o Wrangler oferece criá-lo: aceite. Depois, conecte o repositório em Workers & Pages → `logo-ali-api` → Settings → Builds (pasta raiz `backend`, branch `main`, sem *build command*, *deploy command* `npx wrangler deploy`), e cada push na `main` publica sozinho.

O Worker **não tem URL pública**. O Worker do frontend o alcança pelo *service binding* `API`, então publique o backend **antes** do frontend. Mais em [`docs/08_operacao_e_manutencao.md`](../docs/08_operacao_e_manutencao.md).
