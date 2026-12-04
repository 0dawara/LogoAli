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
npx @marp-team/marp-cli@latest docs/apresentacoes/pitch/pitch.md --theme docs/apresentacoes/pitch/themes/logo-ali-claro.css --pdf --allow-local-files -o docs/apresentacoes/pitch/pitch-claro.pdf
npx @marp-team/marp-cli@latest docs/apresentacoes/pitch/pitch.md --theme docs/apresentacoes/pitch/themes/logo-ali-claro.css --pptx -o docs/apresentacoes/pitch/pitch-claro.pptx
npx @marp-team/marp-cli@latest docs/apresentacoes/pitch/pitch.md --theme docs/apresentacoes/pitch/themes/logo-ali-escuro.css --pdf --allow-local-files -o docs/apresentacoes/pitch/pitch-escuro.pdf
npx @marp-team/marp-cli@latest docs/apresentacoes/pitch/pitch.md --theme docs/apresentacoes/pitch/themes/logo-ali-escuro.css --pptx -o docs/apresentacoes/pitch/pitch-escuro.pptx
```

Sem Node/Chrome, ou pela extensão "Marp for VS Code": adicionar `docs/apresentacoes/pitch/themes/logo-ali-claro.css` e `docs/apresentacoes/pitch/themes/logo-ali-escuro.css` em `markdown.marp.themes` (settings do VS Code). Depois pôr temporariamente `theme: logo-ali-claro` (ou `theme: logo-ali-escuro`) no front matter de `pitch.md`, exportar pelo menu da extensão e remover essa linha.

## Apresentação com as telas

Para mostrar o sistema publicado tela a tela, use a [apresentação com as telas](../telas/README.md), que complementa este pitch.

## Dicas de ensaio

1. Cronometrar o ensaio com o celular; cada bloco deve ficar perto do tempo indicado.
2. Trocar de apresentador sem pausa: o próximo começa pelo slide seguinte, sem repetir a frase de transição.
3. Abrir com a história do Seu Raimundo: é o que faz o público entender o problema.
4. Se houver demo, ter o site ou o protótipo aberto em uma aba antes de começar.
