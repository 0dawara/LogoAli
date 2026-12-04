# Apresentação com as telas — Logo Ali

Complemento do [pitch](../pitch/README.md), com 17 slides focados na solução: mostra o sistema publicado tela a tela. O problema, a escuta da comunidade, as metas e o cronograma ficam no pitch. Arquivos: [`apresentacao.pdf`](apresentacao.pdf) e [`apresentacao.pptx`](apresentacao.pptx). O roteiro de fala está nas notas do apresentador do PPTX.

| Bloco | Slides |
| :--- | :--- |
| Abertura e proposta | Capa com QR code para o site, a solução em 3 passos, o que é e o que não é |
| O sistema | Página inicial, criar conta, catálogo, anúncio, link sem conta, anunciar em etapas, publicado, Minha conta, celular nos temas claro e escuro |
| Como foi feito | Identidade visual, arquitetura e segurança |
| Fechamento | Testes com usuários (fotos e quem respondeu), [pesquisa com quem usou o site](../../pesquisa/README.md) (Google Forms, 5 respostas, em gráficos) e encerramento com QR code |

No PPTX, cada slide é uma imagem (texto não editável no PowerPoint); o PDF tem o texto selecionável e a fonte Archivo embutida.

## Fotos dos testes

[`fotos/`](fotos/) guarda as fotos dos testes com usuários, como vieram do WhatsApp. Na apresentação, as duas fotos do celular (`17.33.59` e `17.34.00`) aparecem espelhadas de volta, porque foram gravadas com a câmera frontal e o texto da tela saía invertido.

## Capturas do sistema

[`capturas/`](capturas/) guarda capturas reais do site (versão 2), usadas na apresentação com as telas. Prefixo `d-` é computador (1440×900) e `m-` é celular (390×844); `escuro` marca o tema escuro.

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
node docs/apresentacoes/telas/capturas.mjs
```
