# Pitch de 5 minutos — Faz o L

Deck Marp em [`pitch.md`](pitch.md). Roteiro de fala está nas notas do apresentador (comentário HTML de cada slide). Todos os números vêm de `docs/01`–`docs/04`, `docs/06`.

## Divisão de fala e tempos

| # | Slide | Apresentador | Tempo |
| :--- | :--- | :--- | :--- |
| 1 | Capa | Thiago | 15 s |
| 2 | O problema (Seu Raimundo e Camila) | Thiago | 40 s |
| 3 | O que ouvimos da comunidade | Thiago | 30 s |
| 4 | A solução | Levi | 40 s |
| 5 | O que é / o que não é | Levi | 25 s |
| 6 | Como funciona (tecnologia) | Levi | 30 s |
| 7 | Metas de impacto | Jonathas | 40 s |
| 8 | Roadmap e risco principal | Jonathas | 45 s |
| 9 | Fechamento | Jonathas | 25 s |
| | **Total** | | **290 s** |

A divisão é sugestão: basta trocar os nomes em `Fala:` nas notas.

## Exportar

Na raiz do repositório (requer Node/npx e Chrome). São dois temas, em `themes/`: `faz-o-l-claro` (verde + branco) e `faz-o-l-escuro` (verde + preto). O tema vem só da CLI (`--theme`); não colocar `theme:` no front matter de `pitch.md`, porque ele sobrescreve a CLI.

```bash
npx @marp-team/marp-cli@latest docs/pitch/pitch.md --theme docs/pitch/themes/faz-o-l-claro.css --pdf --allow-local-files -o docs/pitch/pitch-claro.pdf
npx @marp-team/marp-cli@latest docs/pitch/pitch.md --theme docs/pitch/themes/faz-o-l-claro.css --pptx -o docs/pitch/pitch-claro.pptx
npx @marp-team/marp-cli@latest docs/pitch/pitch.md --theme docs/pitch/themes/faz-o-l-escuro.css --pdf --allow-local-files -o docs/pitch/pitch-escuro.pdf
npx @marp-team/marp-cli@latest docs/pitch/pitch.md --theme docs/pitch/themes/faz-o-l-escuro.css --pptx -o docs/pitch/pitch-escuro.pptx
```

Sem Node/Chrome, ou pela extensão "Marp for VS Code": adicionar `docs/pitch/themes/faz-o-l-claro.css` e `docs/pitch/themes/faz-o-l-escuro.css` em `markdown.marp.themes` (settings do VS Code). Depois pôr temporariamente `theme: faz-o-l-claro` (ou `theme: faz-o-l-escuro`) no front matter de `pitch.md`, exportar pelo menu da extensão e remover essa linha.

## Dicas de ensaio

1. Cronometrar o ensaio com o celular; cada bloco deve ficar perto do tempo indicado.
2. Trocar de apresentador sem pausa: o próximo começa pelo slide seguinte, sem repetir a frase de transição.
3. Abrir com a história do Seu Raimundo: é o que faz o público entender o problema.
4. Se houver demo, ter o site ou o protótipo aberto em uma aba antes de começar.
