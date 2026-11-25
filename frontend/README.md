# Logo Ali: frontend

Interface em **Preact + Vite**, em JavaScript (JSX), com o visual, os textos e os fluxos do protótipo v2 (`../prototipo/`): landing pública, conta para todo mundo e catálogo só com conta. Em produção roda como o Worker `logo-ali` do Cloudflare, que serve os arquivos pela CDN e repassa `/api/*` ao backend.

- **Dependências:** `preact` (mais `vite`, `@preact/preset-vite` e `wrangler` para desenvolvimento e publicação). Sem roteador, sem *framework* de CSS e sem biblioteca de formulário.
- **Validação:** `../shared/regras.js`, o mesmo arquivo que a API usa.

## Estrutura de `src/`

| Caminho | Papel |
| :--- | :--- |
| `main.jsx` | Entrada: importa o CSS e renderiza `<App />` em `#raiz` |
| `app.jsx` | Rotas por hash, portões de acesso (público, sessão, conta completa), carga de `/publico`, `/eu` e `/catalogo`, topo, rodapé, aviso (toast), diálogo de confirmação e foco no título a cada tela |
| `api.js` | `api()` para `/api/*` (envia `X-Logo-Ali` em tudo que não é `GET`) e `ErroApi` |
| `contexto.js` | Contexto (`publico`, `catalogo`, `sessao`, `recarregarSessao`, `recarregarCatalogo`, `sairDaConta`, `mostrarAviso`, `confirmar`) e funções puras |
| `hooks.js` | `useHash` (com `irPara`), `useTitulo` e `useClasseNoCorpo` |
| `tema.js` | Tema claro/escuro: segue o aparelho até a pessoa escolher no botão; `public/tema.js` aplica a escolha antes de pintar |
| `util.js` | Telefone, links do WhatsApp, nomes, bairros, datas, foco no primeiro erro e "para onde voltar depois de entrar" |
| `icones.jsx` | Ícones SVG (lucide, ISC) |
| `telas/` | `Landing` (e termos), `Acesso` (criar conta, entrar, código, boas-vindas), `Detalhe` (anúncio e a versão sem conta), `Home` (catálogo), `Cadastro` (anunciar em etapas e "no ar") e `Conta` (minha conta, meus dados, editar anúncio). `area.js` junta as telas de quem entrou num arquivo à parte |
| `componentes/` | `Card`, `Campo`, `Campos` (grupos de campos), `Ilustracao`, `BotaoTema` |
| `cores.css` | Tokens de cor (esquema do QuebraGalho), claro e escuro; gerado igual ao do protótipo |
| `estilos.css` | Componentes e telas; o mesmo do protótipo, só com o caminho da fonte ajustado |

## Rotas por hash

| Rota | Quem vê | Tela | Requisitos |
| :--- | :--- | :--- | :--- |
| `#inicio` (ou sem hash) | quem não entrou | Landing: o que é, como funciona, categorias, confiança | RF-10 |
| `#criar-conta` · `#entrar` · `#verificar` | quem não entrou | Conta sem senha: código de 6 números no e-mail | RF-09 |
| `#boas-vindas` | quem entrou | Bairro, cidade, aceite dos termos (se faltar) e "O que você veio fazer?" | RF-09 |
| `#servicos` | conta completa | Catálogo: busca, categorias, bairro, cards | RF-04, RF-05, US-02 |
| `#servico-<id>` | todos | Com conta: anúncio com WhatsApp, ligar e copiar link. Sem conta: o anúncio sem contato e "Criar minha conta" | RF-06, RF-07, RN-05, US-03, US-04 |
| `#anunciar[/local|/contato|/revisar]` · `#publicado-<id>` | conta completa | Anunciar em etapas e "Seu anúncio está no ar" | RF-01 a RF-03, RNF-05, US-01 |
| `#conta` · `#conta/dados` · `#editar-<id>` | conta completa | Minha conta (anúncios, sair, excluir conta), meus dados, editar anúncio | RF-08, RF-09 |
| `#privacidade` | todos | Termos de uso e privacidade | RNF-05 |
| qualquer outra | todos | `NaoEncontrado` | — |

Quem cai num portão volta para onde ia depois de entrar (por exemplo, o anúncio que recebeu por link).

## Como rodar

**Com Docker** (backend e frontend, com recarga automática), na raiz do repositório:

```bash
cp backend/.env.exemplo backend/.env   # preencher
docker compose up --build --watch
```

Abra <http://localhost:5173>.

**Sem Docker:** deixe o backend rodando (`npm ci && npm run dev` em `backend/`) e, em `frontend/`:

```bash
npm ci && npm run dev
```

O proxy do Vite aponta para `http://localhost:8787`. Para usar outro endereço da API: `API_URL=http://outro-host:8787 npm run dev`.

## Como o `/api` chega ao backend

- **Desenvolvimento:** o Vite faz *proxy* de `/api` para a API (`vite.config.js`). Para o navegador é tudo a mesma origem, então não há CORS e o cookie de sessão funciona.
- **Produção:** o Worker `logo-ali` usa `run_worker_first: ["/api/*"]`. O `worker.js` repassa a requisição ao Worker `logo-ali-api` pelo *service binding* `API`. O resto vem direto dos arquivos estáticos da CDN.

## Peso

Orçamento: **JS ≤ 25 KB gzip** na primeira carga. Para conferir, rode `npm run build` e veja a coluna `gzip` do Vite. Hoje: cerca de 23 KB de JS na primeira carga, mais 7 KB das telas de quem entrou (baixadas só depois do login), e 8 KB de CSS. Os arquivos de `dist/assets/` têm hash no nome e cache de um ano.

## Segurança no navegador

`public/_headers` manda, para todas as páginas: **Content-Security-Policy** (só carrega o que vem do próprio site; por isso o tema fica em `public/tema.js`, e não num `<script>` inline), `X-Frame-Options: DENY`, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy`. Ao mudar o HTML, não use `<script>` nem `style="…"` inline: a CSP bloqueia.

Para testar sem o banco de produção: `npm run dev:local` em `backend/` (API com Supabase simulado, código `123456`) e `npm run dev` aqui.

## Publicar o Worker `logo-ali`

Depois que o backend estiver publicado (ele precisa existir para o *service binding*): em Workers & Pages → Create → Import a repository → `0dawara/LogoAli`, com nome `logo-ali`, pasta raiz `frontend`, branch `main`, *build command* vazio (o `wrangler deploy` já roda `npm run build` via `build.command` no `wrangler.jsonc`) e *deploy command* `npx wrangler deploy`. A URL fica `https://logo-ali.<subdominio>.workers.dev`; coloque-a como *Site URL* no Supabase (Auth → URL Configuration). A partir daí, cada push na `main` publica sozinho. Manualmente: `npm run deploy`.

Mais em [`docs/08_operacao_e_manutencao.md`](../docs/08_operacao_e_manutencao.md).
