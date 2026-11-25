# Protótipo web responsivo: Logo Ali

Protótipo navegável do produto inteiro, feito só com HTML5, CSS3 e JavaScript puro (RNF-04), sem bibliotecas. É a referência de visual, textos e fluxos para o frontend em Preact (`../frontend/`).

> **Versão 2 (nov/2026):** visual mais leve com o esquema de cores do **QuebraGalho** e botão de tema claro/escuro, landing pública, conta para todo mundo (nome e e-mail, sem senha), cadastro de anúncio em etapas curtas e Minha conta. A landing e as telas de conta foram inspiradas no protótipo do TrocaTroca.ai. Cores, tipografia, componentes e fluxos estão em [`docs/09`](../docs/09_identidade_visual_e_experiencia.md).

## Como abrir

O jeito recomendado é servir a pasta (assim a fonte carrega):

- **VS Code:** clique com o botão direito em `prototipo/index.html` e escolha **Open with Live Server**.
- **Terminal:** `cd prototipo && python3 -m http.server 8000`, depois abra <http://localhost:8000>.

Abrir o `index.html` direto com dois cliques não funciona: o navegador bloqueia a leitura de `dados/catalogo.json`.

## Telas e rotas

**Para quem não entrou:**

| Rota | Tela | Requisitos |
| :--- | :--- | :--- |
| `#inicio` (ou sem hash) | Landing: o que é, como funciona, categorias, para quem anuncia, confiança e chamada final. `#inicio/<seção>` rola até a seção | RF-10 |
| `#criar-conta` | Criar minha conta: nome, e-mail e aceite dos termos | RF-09, RNF-05 |
| `#entrar` | Entrar sem senha: só o e-mail | RF-09 |
| `#verificar` | Código de 6 números, com "Reenviar em 0:30" | RF-09 |
| `#servico-<id>` | Anúncio **sem o contato**, com "Criar minha conta" (para links compartilhados) | RN-05, US-04 |
| `#privacidade` | Termos de uso e privacidade (aberta a todos) | RNF-05 |

**Com conta** (as outras rotas mandam para Entrar e voltam depois):

| Rota | Tela | Requisitos |
| :--- | :--- | :--- |
| `#boas-vindas` | Bairro, cidade e "O que você veio fazer?" (logo depois de criar a conta) | RF-09 |
| `#servicos` | Catálogo: busca por texto, bairro, chips de categoria e cards com WhatsApp | RF-04, RF-05, US-02 |
| `#servico-<id>` | Anúncio: descrição, bairros atendidos, WhatsApp, ligar e copiar link | RF-06, RF-07, US-03 |
| `#anunciar` → `/local` → `/contato` → `/revisar` | Anunciar em etapas, com prévia ao vivo e aviso de LGPD | RF-01, RF-02, RF-03, RNF-05, US-01 |
| `#publicado-<id>` | Anúncio no ar: enviar o link no WhatsApp ou copiar | RF-07 |
| `#conta` | Minha conta: dados, anúncios (ver, editar, pausar, excluir), sair e excluir conta | RF-08, RF-09 |
| `#conta/dados` · `#editar-<id>` | Editar meus dados · editar um anúncio | RF-08, RF-09 |

Do catálogo ao WhatsApp é **1 toque** pelo card, ou 2 passando pelo anúncio (a meta do doc 06 é de até 3).

## O que mudou na versão 2

| Antes | Agora | Por quê |
| :--- | :--- | :--- |
| A primeira tela já era o catálogo, aberto a todos | Landing que explica o serviço; catálogo e contatos só com conta | Protege o WhatsApp dos prestadores de robôs e golpes, e a pessoa entende o que é antes de usar |
| Só o prestador tinha conta, criada no fim do cadastro | Conta para todo mundo: nome e e-mail, código no e-mail, depois o bairro | Uma conta só, leve, sem senha |
| Link de anúncio abria tudo | Sem conta, o link mostra o anúncio sem o contato; depois de entrar, volta para ele | O link continua funcionando para divulgar |
| Faixa amarela com título gigante e formulário de busca de 3 campos | Título curto, uma busca e um seletor de bairro | No celular, o primeiro anúncio aparece sem rolar |
| Botão "Buscar" | Resultados filtram enquanto a pessoa digita; quem atende no seu bairro vem primeiro | Um passo a menos |
| Bordas grossas, topo e rodapé escuros, verde e amarelo fortes | Fundo claro, linhas finas e uma cor de marca: o laranja do QuebraGalho | Tela mais leve e calma |
| Botão verde grande em todo card | Botão "WhatsApp" suave no rodapé do card; verde cheio só no anúncio | O verde fica reservado para a ação de contato |
| Emojis nas categorias | Ícones SVG (os mesmos do frontend) | Ficam iguais em qualquer celular |
| Cadastro numa página só, com 10 campos | 4 etapas curtas com barra de progresso e revisão no fim; bairro e nome vêm da conta | Uma ideia por tela; menos medo de errar |
| Bairros atendidos separados por vírgula | Digita, toca em **+** e tira com **×**; atalho "seu bairro" | Sem regra de pontuação para lembrar |
| Cadastro terminava no anúncio | Tela "Seu anúncio está no ar" com **Enviar no WhatsApp** | Ajuda o prestador a divulgar no grupo do bairro |
| Sem área do prestador | **Minha conta** (dados e anúncios numa tela só), com excluir conta | Espelha o sistema real, com uma tela a menos, e atende à LGPD |

## Estrutura

```
prototipo/
├── index.html            # casca: topo, <main id="app">, rodapé, aviso e diálogo
├── css/
│   ├── cores.css         # esquema do QuebraGalho em tokens (--fundo, --tinta, --acento, --zap, --faixa...), claro e escuro
│   └── estilos.css       # tipografia, espaçamento e componentes; só usa os tokens
├── dados/catalogo.json   # dados de exemplo (Categoria, Prestador, Serviço) no modelo do doc 06
├── js/
│   ├── app.js            # roteador por hash, portões (com ou sem conta) e topo
│   ├── dados.js          # catálogo + contas, perfis e anúncios deste navegador + sessão simulada
│   ├── ui.js             # ícones, card, aviso, diálogo de confirmação, campos, erros e "para onde voltar"
│   ├── ilustracao.js     # ilustração da marca em HTML e CSS (landing e telas de entrada)
│   ├── util.js           # telefone, WhatsApp, nomes, datas e validação (espelha shared/regras.js)
│   └── telas/            # landing, acesso (criar conta, entrar, código, boas-vindas), home (catálogo),
│                         # detalhe, cadastro (etapas), conta e campos compartilhados
└── fontes/               # Archivo variável (licença SIL OFL, ver OFL-Archivo.txt)
```

## Decisões do protótipo

- **Dados:** 15 serviços e 13 prestadores fictícios de bairros de Fortaleza, em 12 categorias. Os números de WhatsApp são fictícios (`85 9 0000-01xx`).
- **Contas:** toda pessoa tem uma conta (nome, e-mail, bairro, cidade e data do aceite dos termos). Quem anuncia ganha também um perfil de prestador, ligado à conta. Criar conta e entrar respondem igual com ou sem conta para aquele e-mail, como a API: assim ninguém descobre quem usa o Logo Ali. No protótipo, a caixa **Protótipo** avisa quando nenhum código chegaria. Sem conta, o link de um anúncio mostra só o apelido (ou o primeiro nome) e o bairro, nunca o nome completo nem o contato.
- **Sem senha:** o protótipo mantém o login por código no e-mail do sistema real, em vez de senha ou Google/Apple. É um campo a menos para lembrar e não muda a API.
- **Persistência:** contas, perfis, anúncios e sessão ficam no `localStorage` (chave `logoali:prototipo:v2`) e aparecem **só no navegador de quem cadastrou**. Cadastros da versão 1 (`logoali:cadastros:v1`) são trazidos sozinhos, sem dono. O rascunho do anúncio (`logoali:rascunho`) e o "para onde voltar depois de entrar" (`logoali:destino`) ficam no `sessionStorage`. Para zerar tudo: `localStorage.removeItem("logoali:prototipo:v2")` no console.
- **Código no e-mail:** nenhum e-mail é enviado. O código aparece numa caixa marcada **Protótipo**, para dar para testar com a comunidade.
- **Regras (iguais às do sistema real):** WhatsApp com DDD + 9 dígitos começando com 9 (RN-03) e um WhatsApp por cadastro; descrição de 20 a 400 letras; até 10 anúncios por prestador; anúncio pausado some da busca e só o dono vê.
- **Filtro por bairro:** considera o bairro do prestador **e** os bairros atendidos. A grafia é corrigida pela lista oficial ("coco" vira "Cocó").
- **Termos de uso e privacidade:** texto provisório em linguagem simples, marcado como protótipo. Precisa de revisão antes de ir ao ar.
- **Acessibilidade (RNF-03):** alvos de toque de 44px ou mais, rótulos em todos os campos, erros ligados por `aria-describedby` e com foco no primeiro, contagem de resultados em `aria-live`, foco visível, foco no título a cada tela, "Pular para o conteúdo" e respeito a `prefers-reduced-motion`.
- **Visual:** esquema do QuebraGalho (laranja `#EC6F2D` na marca, `#B84A14` nos botões, grafite e cinza claro), Archivo em largura normal, linhas de 1px e cantos arredondados. O verde só aparece em ações de contato. O tema segue o aparelho até a pessoa escolher no botão de lua/sol do topo (guardado em `logoali:tema`). Detalhes em [`docs/09`](../docs/09_identidade_visual_e_experiencia.md).

## Cores

O protótipo usa o esquema de cores do [QuebraGalho](https://pedr0tm.github.io/QuebraGalho/dev/), com um modo escuro derivado dele (antes, a paleta Caju). Os tokens ficam em [`css/cores.css`](css/cores.css) e o `estilos.css` só usa os tokens, então trocar uma cor é mudar uma linha. Todos os pares de texto passam em WCAG AA nos dois modos; a tabela completa está em [`docs/09`](../docs/09_identidade_visual_e_experiencia.md#2-cores-esquema-do-quebragalho).

## Próximos passos sugeridos

1. Mostrar o protótipo para prestadores e contratantes (componente C4 do plano) e anotar onde travam, principalmente em criar conta e no cadastro em etapas.
2. Revisar o texto de termos de uso e privacidade.
3. Levar o visual e os fluxos para o frontend em Preact e ajustar a API (lista em [`docs/09`](../docs/09_identidade_visual_e_experiencia.md#7-o-que-muda-no-frontend-e-na-api)).
