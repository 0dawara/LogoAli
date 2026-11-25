# Logo Ali: frontend

Interface em **Preact + Vite**, em JavaScript (JSX), com o visual e os textos do protótipo (`../prototipo/`). Em produção roda como o Worker `logo-ali` do Cloudflare, que serve os arquivos pela CDN e repassa `/api/*` ao backend.

- **Dependências:** `preact` (mais `vite`, `@preact/preset-vite` e `wrangler` para desenvolvimento e publicação). Sem roteador, sem *framework* de CSS e sem biblioteca de formulário.
- **Validação:** `../shared/regras.js`, o mesmo arquivo que a API usa.

## Estrutura de `src/`

| Caminho | Papel |
| :--- | :--- |
| `main.jsx` | Entrada: importa o CSS e renderiza `<App />` em `#raiz` |
| `app.jsx` | Rotas por hash, carga do catálogo, topo, rodapé, aviso (toast), foco no título a cada tela |
| `api.js` | `api()` para `/api/*`, `ErroApi` e a *dica de sessão* (`localStorage`, só para a interface) |
| `contexto.js` | Contexto (`catalogo`, `recarregar`, `mostrarAviso`, `dica`) e funções puras sobre o catálogo |
| `hooks.js` | `useHash`, `useTitulo` e `useEu` (carrega `GET /api/eu` e trata o 401) |
| `util.js` | Telefone, link do WhatsApp, nomes, bairros, datas, `focarCampo` |
| `icones.jsx` | Ícones SVG como componentes |
| `telas/` | Uma tela por rota |
| `componentes/` | `Card`, `Campo`, `CamposPrestador`, `CamposServico`, `EtapaCodigo`, `LinkVoltar`, `Falha` |
| `estilos.css` | Todo o CSS (do protótipo, mais o bloco "Conta do prestador" no fim) |

## Rotas por hash

| Rota | Tela | Requisitos |
| :--- | :--- | :--- |
| `#inicio` (ou sem hash) | `Home`: busca por texto, chips de categoria, filtro por bairro, cards | RF-04, RF-05, US-02 |
| `#servico-<id>` | `Detalhe`: descrição, bairros, WhatsApp, ligar, e-mail (se o prestador mostrar), copiar link, "Editar este anúncio" (só para o dono) | RF-06, RF-07, US-03 |
| `#anunciar` | `Cadastro`: prévia ao vivo, código por e-mail para quem não entrou, LGPD | RF-01, RF-02, RF-03, RNF-05, US-01 |
| `#editar-<id>` | `EditarAnuncio`: edita um anúncio do próprio usuário | RF-08 |
| `#entrar` | `Entrar`: e-mail e código de 6 números | RF-08 |
| `#meus-anuncios` | `MeusAnuncios`: lista com estado, Ver, Editar, Pausar/Reativar, Excluir, Sair | RF-08 |
| `#meu-perfil` | `MeuPerfil`: edita os dados do prestador | RF-08 |
| qualquer outra | `NaoEncontrado` | — |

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

Orçamento: **JS ≤ 25 KB gzip**. Para conferir, rode `npm run build` e veja a coluna `gzip` do Vite (hoje, cerca de 17 KB de JS e 4 KB de CSS). Os arquivos de `dist/assets/` têm hash no nome e cache de um ano (`public/_headers`).

## Publicar o Worker `logo-ali`

Depois que o backend estiver publicado (ele precisa existir para o *service binding*): em Workers & Pages → Create → Import a repository → `0dawara/LogoAli`, com nome `logo-ali`, pasta raiz `frontend`, branch `main`, *build command* `npm run build` e *deploy command* `npx wrangler deploy`. A URL fica `https://logo-ali.<subdominio>.workers.dev`; coloque-a como *Site URL* no Supabase (Auth → URL Configuration). A partir daí, cada push na `main` publica sozinho. Manualmente: `npm run deploy`.

Mais em [`docs/08_operacao_e_manutencao.md`](../docs/08_operacao_e_manutencao.md).
