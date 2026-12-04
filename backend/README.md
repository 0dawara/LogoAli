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

Em `test/`: `api.test.js` (testes de segurança), `supabase-falso.js` (Supabase em memória) e `servidor-local.js` (`npm run dev:local`). Em `scripts/`: `demo.js` (dados de demonstração no banco real; ver abaixo).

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

**Testes** (`node:test`): regras compartilhadas e testes de segurança da API em `test/api.test.js`, com o Supabase simulado em memória (`test/supabase-falso.js`). Não tocam no banco real.

```bash
npm test                                  # sem Docker, em backend/
docker compose run --rm backend npm test  # com Docker, na raiz
```

**API local sem Supabase** (para testar o frontend sem mexer no banco de produção): `npm run dev:local`, em `backend/`, sobe a API de verdade em <http://localhost:8787> com o Supabase simulado e os anúncios de exemplo do protótipo. O código de entrada é sempre `123456`. Tudo some ao parar.

**Dados de demonstração** (no banco real, para apresentar o site): `scripts/demo.js` grava no projeto Supabase de produção os 13 prestadores e os anúncios de exemplo do protótipo (`prototipo/dados/catalogo.json`), mais um anúncio ocultado (`BLOQUEADO`); um anúncio entra pausado (`INATIVO`). Os dados passam pelas mesmas validações de `shared/regras.js`. Os e-mails são `demo.prestador01@example.com` a `demo.prestador13@example.com`, já confirmados, então ninguém recebe código. Cada usuário criado leva a marca `user_metadata.demo_logo_ali`, e a remoção apaga só os marcados. Usa `SUPABASE_URL` e `SUPABASE_CHAVE_SECRETA` do `.env`. Em `backend/`:

```bash
npm run demo:simular                                   # valida e mostra o que seria criado, sem rede
npm run demo:criar                                     # cria; recusa se já houver dados de demonstração
npm run demo:criar -- --dono seu.email+demo@gmail.com  # "Seu Raimundo" fica nesse e-mail
npm run demo:remover                                   # apaga os usuários marcados; perfis, prestadores e anúncios saem em cascata
```

Com `--dono`, entre com esse e-mail para ver em Minha conta os anúncios pausado e ocultado. O e-mail não pode já ter conta no Logo Ali: use um *alias* (`+demo`). Se algo falhar no meio da criação, o script apaga o que já tinha criado.

## Endpoints

Erros têm o formato `{ erro, mensagem, campos? }`. O corpo das requisições é sempre JSON. Três níveis de acesso (RN-05):

- **público:** qualquer um;
- **sessão:** exige o cookie `la_sessao` (sem ele, **401** `sem_sessao`);
- **conta:** sessão e perfil com os termos aceitos (sem isso, **403** `sem_perfil`).

Toda requisição que não é `GET` precisa do cabeçalho **`X-Logo-Ali: 1`** (sem ele, **403** `origem`).

| Método e rota | Acesso | Corpo | Sucesso | Erros |
| :--- | :---: | :--- | :--- | :--- |
| `GET /api/saude` | público | — | `200 {ok:true}` | 500 |
| `GET /api/publico` | público | — | `200 {categorias, bairros}` (nada de prestadores) | 500 |
| `GET /api/anuncios/:id` | público | — | `200 {servico, prestador: {nome, bairro_base, cidade}}`: só anúncio `ATIVO`, sem WhatsApp, e-mail ou nome completo (`nome` é o apelido ou o primeiro nome) | 404 |
| `GET /api/catalogo` | conta | — | `200 {categorias, bairros, prestadores, servicos}` (só anúncios `ATIVO`; e-mail do prestador só se `mostrar_email`) | 401; 403 |
| `POST /api/auth/codigo` | público | `{email, modo}` (`modo`: `criar` ou `entrar`) | `204` nos dois modos, exista a conta ou não. `criar` cria o usuário se preciso; `entrar` só envia se a conta existir | 400 `campos.email`; 429 `muitas_tentativas` |
| `POST /api/auth/verificar` | público | `{email, codigo}` | `200 {perfil \| null, prestador \| null}` e cria a sessão | 400 `campos.codigo` / `codigo_invalido`; 429 |
| `POST /api/auth/sair` | público | — | `204` e apaga o cookie | — |
| `GET /api/eu` | sessão | — | `200 {email, perfil \| null, prestador \| null, servicos}` (os anúncios da pessoa, qualquer status) | 401 (também se a conta foi apagada) |
| `PUT /api/eu` | sessão | `{nome, cidade, bairro, aceite_termos}` | `200` com o perfil. Cria na primeira vez; `aceite_termos: true` é exigido enquanto os termos não foram aceitos. Copia bairro e cidade para o prestador | 400 `campos` (inclui `termos`) |
| `DELETE /api/eu` | sessão | — | `204`: apaga o usuário no Auth; perfil, prestador e anúncios saem em cascata (LGPD) | 401 |
| `PUT /api/eu/prestador` | conta | `{nome_completo, nome_comercial, cidade, bairro_base, whatsapp, mostrar_email, aceite_lgpd}` | `200` com o prestador. Cria na primeira vez (exige `aceite_lgpd: true`). Copia bairro e cidade para o perfil | 400 `campos`; 409 `whatsapp_em_uso` |
| `POST /api/servicos` | conta | `{titulo, categoria_id, descricao, regiao_atendimento}` | `201` com o anúncio | 400 `campos`; 409 `sem_prestador` ou `limite` (10 por prestador) |
| `PATCH /api/servicos/:id` | sessão | qualquer campo acima, mais `status` (`ATIVO` ou `INATIVO`) | `200` com o anúncio | 400; 403 `bloqueado`; 404 (inclui anúncio de outra pessoa) |
| `DELETE /api/servicos/:id` | sessão | — | `204` | 404 |

**Segurança.**

- **Dados pessoais:** contato (WhatsApp, e-mail) e nome completo só saem do servidor para quem tem conta completa. A rota pública do anúncio monta a resposta campo a campo, então uma mudança na consulta não vaza dado por acidente.
- **Contas:** pedir código não revela se o e-mail tem conta (resposta igual nos dois modos), e o código entra só na conta do próprio e-mail. Excluir a conta apaga tudo; um cookie guardado depois disso não abre mais nada.
- **CSRF:** cookie `SameSite=Lax`, cabeçalho `X-Logo-Ali` obrigatório fora do `GET` (outro site não consegue enviá-lo sem CORS, que a API nunca libera) e nenhum CORS habilitado.
- **Cabeçalhos:** a API responde com `Cache-Control: no-store` (salvo `/publico`) e `X-Content-Type-Options: nosniff`. O site (`frontend/public/_headers`) manda CSP, `X-Frame-Options`, `Referrer-Policy` e `Permissions-Policy`.
- **Limites:** não há *rate limit* próprio, porque os Workers não compartilham memória entre instâncias. Os controles são os limites do Supabase Auth (1 código por minuto por e-mail e teto de envios por hora), o WhatsApp único e o máximo de 10 anúncios por prestador.
- **O que ainda vale saber:** quem tem conta vê o WhatsApp de todos os prestadores de uma vez (é o propósito do catálogo). Sair da conta apaga o cookie deste navegador, mas não invalida uma cópia roubada antes do fim dos 30 dias.

## Banco de dados

Tabelas (esquema completo em `supabase/migrations/`):

| Tabela | Colunas principais |
| :--- | :--- |
| `categorias` | `id`, `nome`, `icone`, `descricao`, `ordem` |
| `bairros` | `nome` |
| `perfis` | `usuario_id` (chave, FK `auth.users`, *cascade*), `nome`, `cidade`, `bairro`, `aceite_termos_em` (nulo enquanto os termos não foram aceitos), `criado_em`, `atualizado_em` |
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

**`20261126000000_perfis.sql` (conta para todo mundo):** cria a tabela `perfis` e dá um perfil a cada prestador que já existia, com os termos **ainda não aceitos**. Na próxima vez que entrar, a pessoa vê "Onde você mora?" com o aceite dos termos antes de voltar ao catálogo. **Aplique antes de publicar o código novo**: a API passa a ler `perfis` (ver [`docs/08`](../docs/08_operacao_e_manutencao.md#2-publicação-deploy)).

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
