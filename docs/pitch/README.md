# Pitch de 5 minutos — Logo Ali

Deck Marp em [`pitch.md`](pitch.md). Roteiro de fala está nas notas do apresentador (comentário HTML de cada slide).

## Divisão de fala e tempos

| # | Slide | Apresentador | Tempo |
| :--- | :--- | :--- | :--- |
| 1 | Capa | Thiago | 20 s |
| 2 | O problema (Seu Raimundo e Camila) | Thiago | 40 s |
| 3 | O que ouvimos da comunidade | Thiago | 30 s |
| 4 | A solução | Levi | 40 s |
| 5 | O que é / o que não é | Levi | 25 s |
| 6 | Como funciona (tecnologia) | Levi | 30 s |
| 7 | Metas de impacto | Jonathas | 40 s |
| 8 | Roadmap e risco principal | Jonathas | 45 s |
| 9 | Fechamento | Jonathas | 25 s |
| | **Total** | | **295 s** |

A divisão é sugestão: basta trocar os nomes em `Fala:` nas notas.

## Exportar

Na raiz do repositório (requer Node/npx e Chrome). São dois temas, em `themes/`: `logo-ali-claro` (verde + branco) e `logo-ali-escuro` (verde + preto). O tema vem só da CLI (`--theme`); não colocar `theme:` no front matter de `pitch.md`, porque ele sobrescreve a CLI.

```bash
npx @marp-team/marp-cli@latest docs/pitch/pitch.md --theme docs/pitch/themes/logo-ali-claro.css --pdf --allow-local-files -o docs/pitch/pitch-claro.pdf
npx @marp-team/marp-cli@latest docs/pitch/pitch.md --theme docs/pitch/themes/logo-ali-claro.css --pptx -o docs/pitch/pitch-claro.pptx
npx @marp-team/marp-cli@latest docs/pitch/pitch.md --theme docs/pitch/themes/logo-ali-escuro.css --pdf --allow-local-files -o docs/pitch/pitch-escuro.pdf
npx @marp-team/marp-cli@latest docs/pitch/pitch.md --theme docs/pitch/themes/logo-ali-escuro.css --pptx -o docs/pitch/pitch-escuro.pptx
```

Sem Node/Chrome, ou pela extensão "Marp for VS Code": adicionar `docs/pitch/themes/logo-ali-claro.css` e `docs/pitch/themes/logo-ali-escuro.css` em `markdown.marp.themes` (settings do VS Code). Depois pôr temporariamente `theme: logo-ali-claro` (ou `theme: logo-ali-escuro`) no front matter de `pitch.md`, exportar pelo menu da extensão e remover essa linha.

## Apresentação com as telas

Complemento do pitch, com 16 slides focados na solução: mostra o sistema publicado tela a tela. O problema, a escuta da comunidade, as metas e o cronograma ficam no pitch. Arquivos: [`apresentacao.pdf`](apresentacao.pdf) e [`apresentacao.pptx`](apresentacao.pptx). O roteiro de fala está nas notas do apresentador do PPTX.

| Bloco | Slides |
| :--- | :--- |
| Abertura e proposta | Capa com QR code para o site, a solução em 3 passos, o que é e o que não é |
| O sistema | Página inicial, criar conta, catálogo, anúncio, link sem conta, anunciar em etapas, publicado, Minha conta, celular nos temas claro e escuro |
| Como foi feito | Identidade visual, arquitetura e segurança |
| Fechamento | Pesquisa com quem usou o site (Google Forms, 2 respostas, em gráficos) e encerramento com QR code |

No PPTX, cada slide é uma imagem (texto não editável no PowerPoint); o PDF tem o texto selecionável e a fonte Archivo embutida.

## Telas do sistema

[`telas/`](telas/) guarda capturas reais do site (versão 2), usadas na apresentação com as telas. Prefixo `d-` é computador (1440×900) e `m-` é celular (390×844); `escuro` marca o tema escuro.

| Fluxo | Arquivos |
| :--- | :--- |
| Página inicial | `d-landing-hero`, `d-landing-como`, `d-landing-categorias`, `d-landing-confianca`, `d-landing-inteira`, `m-landing` |
| Criar conta | `d-criar-conta`, `d-codigo`, `d-boas-vindas`, `m-criar-conta`, `m-codigo`, `m-boas-vindas` |
| Catálogo | `d-catalogo`, `d-catalogo-busca`, `d-catalogo-categoria`, `m-catalogo` |
| Anúncio | `d-detalhe`, `d-detalhe-bolo`, `m-detalhe`; sem conta: `d-porta`, `m-porta` |
| Anunciar | `d-anunciar-1`, `d-anunciar-2`, `d-anunciar-3`, `d-anunciar-revisar`, `d-publicado`, `m-anunciar-1` |
| Minha conta | `d-conta`, `d-conta-dados`, `m-conta` |
| Tema escuro | `d-escuro-landing`, `d-escuro-entrar`, `d-escuro-catalogo`, `d-escuro-detalhe`, `m-escuro-landing`, `m-escuro-catalogo`, `m-escuro-detalhe`, `m-escuro-anunciar-1` |

As capturas usam a API local com o Supabase falso (`npm run dev:local`), então nenhum dado real aparece. Para refazer depois de mudar o site, siga os passos no topo de [`capturas.mjs`](capturas.mjs) e rode, na raiz do repositório:

```bash
node docs/pitch/capturas.mjs
```

## Dicas de ensaio

1. Cronometrar o ensaio com o celular; cada bloco deve ficar perto do tempo indicado.
2. Trocar de apresentador sem pausa: o próximo começa pelo slide seguinte, sem repetir a frase de transição.
3. Abrir com a história do Seu Raimundo: é o que faz o público entender o problema.
4. Se houver demo, ter o site ou o protótipo aberto em uma aba antes de começar.
