# 09 — Identidade Visual e Experiência: Logo Ali

> **Equipe do Projeto:** Jonathas Dantas Limeira, Levi Aguiar de Castro Ferreira, Thiago Leal Menezes  
> **Base no Documento:** personas de [`04_personas_mapas_de_empatia_e_jtbd.md`](04_personas_mapas_de_empatia_e_jtbd.md), requisitos de [`05_requisitos_e_historias_de_usuario.md`](05_requisitos_e_historias_de_usuario.md) e telas de [`06_arquitetura_e_modelo_de_dados.md`](06_arquitetura_e_modelo_de_dados.md)  
> **Disciplina:** Atividade de Extensão Presencial 2026.2 (UNIFOR / Dreamshaper)  

Referência de cores, tipografia, componentes e fluxos do Logo Ali, definida na versão 2 do [protótipo](../prototipo/README.md) (novembro de 2026). A landing e as telas de conta foram inspiradas no protótipo do TrocaTroca.ai, outro projeto da equipe. O site publicado ainda usa o visual e as regras anteriores; a seção 7 lista o que muda no frontend e na API quando eles forem atualizados.

---

## 1. Princípios

1. **Leve.** Fundo claro, linhas finas e uma só cor de marca. Nada de faixas coloridas ocupando a tela.
2. **Direto.** No catálogo, o primeiro anúncio aparece sem rolar no celular. Do catálogo ao WhatsApp é 1 toque.
3. **Uma ideia por tela.** Formulários longos viram etapas curtas, com progresso visível e revisão no fim.
4. **O verde é do WhatsApp.** O verde aparece só em ações de contato, para ser reconhecido de longe.
5. **Conta para todo mundo, sem atrito.** O catálogo e os contatos são só para quem tem conta: isso protege o WhatsApp dos prestadores de robôs e golpes. Por isso a conta tem que ser leve: nome e e-mail, sem senha (código no e-mail), e o bairro logo depois. Quem não entrou vê a landing e, por link compartilhado, o anúncio sem o contato e sem o nome completo. A proteção é do servidor: o dado nem chega ao navegador de quem não entrou.
6. **Acessível para todos (RNF-03).** Contraste AA, alvos de toque de 44px ou mais, rótulos visíveis, erros claros e foco sempre visível.

---

## 2. Cores: esquema do QuebraGalho

O Logo Ali usa o esquema de cores do [QuebraGalho](https://pedr0tm.github.io/QuebraGalho/dev/), outro projeto da equipe:

- **laranja vivo** `#EC6F2D` na marca;
- **laranja forte** `#B84A14` nos botões;
- **grafite** `#252525` no texto;
- **cinza claro** `#F5F5F5` de fundo.

O QuebraGalho não tem modo escuro, então o escuro daqui foi derivado dele: grafite quente e laranja mais claro. Antes disso, o protótipo usou a paleta Caju (terracota), escolhida entre Caju, Mar, Anil e Folha.

Duas cores mudaram em relação ao QuebraGalho, para passar no AA:

- A **borda de campo** ficou mais escura (`#8A847E` em vez de `#D9D3CD`): a original tem 1,5:1 contra o branco, e borda de campo precisa de 3:1.
- O **link** ficou um pouco mais escuro (`#A9430F`), para ter 4,5:1 também sobre o laranja-claro.

As cores são **tokens** (variáveis CSS) em [`prototipo/css/cores.css`](../prototipo/css/cores.css), copiados para `frontend/src/cores.css`. Os componentes só usam os tokens, nunca um hex solto.

**Tema claro e escuro.** O site segue o aparelho até a pessoa tocar no botão de lua/sol do topo (também presente nas telas de entrada). A escolha fica guardada no navegador (`localStorage`, chave `logoali:tema`) e é aplicada antes da primeira pintura, sem piscar. O botão se anuncia como "Tema escuro", pressionado quando o escuro está ligado.

| Token | Claro | Escuro | Uso |
| :--- | :--- | :--- | :--- |
| `--fundo` | `#F5F5F5` | `#161514` | Fundo da página |
| `--superficie` | `#FFFFFF` | `#1F1D1C` | Cards, campos, painéis |
| `--superficie-2` | `#EFECE9` | `#2A2725` | Fundo de bairros, caixa de LGPD, item ativo |
| `--linha` | `#E6E1DC` | `#383431` | Bordas de card e divisórias |
| `--borda-campo` | `#8A847E` | `#7D7670` | Borda de campo de formulário |
| `--tinta` | `#252525` | `#F3F0ED` | Texto principal |
| `--tinta-2` | `#5F5B57` | `#BDB5AE` | Texto de apoio, dicas, contagens |
| `--marca` / `--marca-tinta` | `#EC6F2D` / `#252525` | `#EC6F2D` / `#1F1009` | Logotipo, círculo da ilustração, chamada final da landing |
| `--acento` / `--acento-tinta` | `#B84A14` / `#FFFFFF` | `#F28A52` / `#1F1009` | Botão principal, progresso, foco |
| `--acento-texto` | `#A9430F` | `#F59A66` | Links |
| `--acento-suave` / `--acento-forte` | `#FDEBDD` / `#8F3A10` | `#3F2416` / `#FFC6A3` | Etiqueta de categoria, chip e opção escolhidos |
| `--zap` / `--zap-tinta` | `#1E6B43` / `#FFFFFF` | `#4CB881` / `#0B1F13` | Botão "Chamar no WhatsApp" (o verde do QuebraGalho) |
| `--zap-suave` / `--zap-forte` | `#E3F3EA` / `#1A5E3B` | `#163223` / `#A8E2BF` | Botão "WhatsApp" do card, selo "No ar" |
| `--erro` / `--erro-suave` | `#A12A1E` / `#FBE9E6` | `#F28B7F` / `#3B1C18` | Mensagens de erro, botão Excluir |
| `--faixa-fundo` / `--faixa-tinta` / `--faixa-tinta-2` | `#252525` / `#FFFFFF` / `#CFC8C1` | `#23201E` / `#F3F0ED` / `#BDB5AE` | Faixa escura da landing e painel das telas de entrada |

**Contraste conferido (WCAG AA):**

| Par | Claro | Escuro |
| :--- | :--- | :--- |
| Texto principal sobre o fundo | 14.1:1 | 16.1:1 |
| Texto de apoio sobre card | 6.7:1 | 8.3:1 |
| Texto do botão principal | 5.2:1 | 7.5:1 |
| Link sobre o fundo | 5.5:1 | 8.4:1 |
| Texto sobre o laranja da marca | 5.0:1 | 6.1:1 |
| Texto do botão do WhatsApp | 6.5:1 | 7.0:1 |
| Erro sobre card | 7.3:1 | 7.0:1 |
| Texto de apoio na faixa escura | 9.3:1 | 8.0:1 |
| Borda de campo sobre card (mínimo 3:1) | 3.7:1 | 3.8:1 |

O "L" branco do logotipo sobre o laranja vivo fica abaixo de 4,5:1, como no QuebraGalho. Logotipos não entram na regra de contraste; o nome "Logo Ali" ao lado usa a cor do texto.

---

## 3. Tipografia

- **Fonte:** Archivo variável (licença SIL OFL), um arquivo só para todos os pesos. Sempre em largura normal: a versão estreitada da identidade anterior pesava na leitura.
- **Pesos:** 400 no texto, 550 a 650 em rótulos e títulos de card, 700 nos títulos de página, 750 no nome da marca.
- **Tamanhos:** texto em 17px (`1.0625rem`), que também evita o zoom automático do iOS nos campos. Título de página de 26px a 44px, conforme a largura da tela. Título de card em 18px. Dicas e etiquetas de 13px a 15px.
- **Ritmo:** entrelinha de 1.55 no texto e 1.15 nos títulos, com leve aperto de letra (`-0.015em`) nos títulos.

---

## 4. Forma, espaço e movimento

| Elemento | Valor |
| :--- | :--- |
| Cantos | 10px (campo, botão pequeno), 14px (botão, busca), 20px (card, painel); pílula nos chips e etiquetas |
| Linhas | 1px em `--linha`; campos com 1px em `--borda-campo` |
| Sombra | Só na busca, no painel de contato, no card ao passar o mouse e na ilustração; no escuro vira contorno |
| Alvos de toque | 48px nos botões e campos principais (56px nos botões de fim de etapa); mínimo de 44px |
| Margens laterais | 16px no celular, 24px a partir de 600px, 32px a partir de 960px; conteúdo até 1120px |
| Movimento | 150ms nas cores e bordas; o aviso sobe em 220ms. Com "reduzir movimento" ligado, tudo é instantâneo |

---

## 5. Componentes

| Componente | Como é | Onde aparece |
| :--- | :--- | :--- |
| **Botão principal** | Fundo `--acento`, texto claro | Anunciar, Continuar, Publicar, Salvar |
| **Botão WhatsApp** | Fundo `--zap`; versão suave (`--zap-suave`) no card | Anúncio, barra fixa do celular, card |
| **Botão secundário** | Card branco com borda fina | Ligar, Copiar link, Editar, Cancelar |
| **Botão de texto** | Só o texto em cor de link | Entrar, Limpar filtros, Enviar outro código |
| **Card de serviço** | Etiqueta da categoria, título, "Bairro e mais N bairros" e rodapé com pessoa e WhatsApp; o card inteiro leva ao anúncio | Catálogo, Veja também, prévia do cadastro, landing |
| **Chip de categoria** | Pílula com ícone; escolhido fica em `--acento-suave` | Catálogo |
| **Ilustração** | Dois anúncios inclinados sobre círculos terracota e verde, o botão do WhatsApp e a primeira mensagem; feita em HTML e CSS, sem imagem | Landing e painel das telas de entrada |
| **Seções da landing** | Hero com selo, título, dois botões e três "checks"; passos numerados; categorias com ícone; faixa escura de confiança; chamada final em `--acento-suave` | Landing |
| **Tela de entrada** | No computador, painel escuro com a marca à esquerda e formulário à direita; no celular, só o formulário, com a nota "Grátis. Não pedimos cartão, CPF nem senha." | Criar conta, Entrar, Código, Boas-vindas |
| **Escolha** | Quadro de opção com ícone, título e linha de apoio (rádio por baixo) | "O que você veio fazer?" |
| **Botão de tema** | Lua (liga o escuro) ou sol (volta ao claro), 44×44, `aria-pressed` | Topo de todas as telas e telas de entrada |
| **Opção de categoria** | Quadro com ícone, duas colunas no celular | Cadastro e edição |
| **Fichas de bairro** | Digita, toca em **+**, tira com **×**; atalho "seu bairro" | Cadastro e edição |
| **Etapas** | "Passo 2 de 4" e barra em segmentos | Cadastro |
| **Estado do anúncio** | Selo "No ar" (verde suave) ou "Pausado" (neutro) | Minha conta |
| **Faixa** | Aviso curto com ação ao lado | "Este anúncio é seu", "Pausado" |
| **Diálogo** | `<dialog>` nativo, botão de risco em `--erro` | Excluir anúncio, excluir conta |
| **Aviso (toast)** | Caixa escura no rodapé, some em 3,6s, lida por leitor de tela | Link copiado, Dados salvos |

**Ícones:** traço de 1.75px, 24×24, cor do texto ao redor (conjunto lucide, licença ISC). Cada categoria tem o seu; categoria nova cai na chave inglesa. Emojis não são usados porque mudam de um celular para outro.

---

## 6. Fluxos

| Fluxo | Telas | Detalhes |
| :--- | :--- | :--- |
| **Conhecer** | Landing (`#inicio`) | O que é, como funciona, categorias, para quem anuncia e por que é seguro. Todo botão leva a "Criar minha conta" ou "Já tenho conta". Quem já entrou vai direto para o catálogo |
| **Criar conta** | Criar minha conta → Confira seu e-mail → Onde você mora? → catálogo ou anunciar | Nome, e-mail e aceite dos termos; código de 6 números com "Reenviar em 0:30"; bairro, cidade e "O que você veio fazer?". Quem veio de "Criar conta e anunciar" já encontra "Anunciar" marcado |
| **Entrar** | Entrar → Confira seu e-mail → para onde a pessoa ia | Sem senha. A tela é a mesma com ou sem conta ("Se esse e-mail tiver conta, o código chega em instantes"), para ninguém descobrir quem usa o Logo Ali; ao lado, o caminho para criar conta |
| **Link compartilhado** | Anúncio sem contato → Criar conta (ou Entrar) → o mesmo anúncio, com WhatsApp | Quem não tem conta vê o serviço, quem faz e onde atende, mas não o contato. Depois de entrar, volta para o anúncio |
| **Encontrar e chamar** | Catálogo → (Anúncio) → WhatsApp | Quem atende no bairro da pessoa aparece primeiro. A lista filtra enquanto a pessoa digita, sem botão "Buscar". Os filtros ficam guardados ao voltar do anúncio. No celular, a barra fixa do anúncio tem WhatsApp e Ligar |
| **Anunciar (primeira vez)** | O que você faz? → Onde você atende? → Como te chamam? → Confira e publique → Seu anúncio está no ar | Bairro, cidade e nome já vêm da conta. Valida cada etapa antes de seguir; não deixa pular etapa pelo link; o rascunho sobrevive a recarregar a página. O aviso de LGPD fica na revisão (RNF-05) |
| **Anunciar (já anuncia)** | O que você faz? → Onde você atende? → Confira e publique → no ar | 3 etapas: os dados de contato já estão salvos |
| **Divulgar** | Seu anúncio está no ar | "Enviar no WhatsApp" abre o WhatsApp com o link pronto para mandar num grupo |
| **Cuidar da conta** | Minha conta → Ver / Editar / Pausar / Excluir anúncio; Editar meus dados; Sair; Excluir minha conta | Dados e anúncios numa tela só. Quem não anuncia vê um convite para anunciar. Excluir pede confirmação; excluir a conta apaga também o perfil e os anúncios (LGPD) |

**Textos:** falar com "você", frases curtas, verbos de ação nos botões ("Chamar no WhatsApp", "Publicar anúncio"). Erro diz o que fazer, não o que está errado ("Informe seu nome completo."). As mensagens são as mesmas de `shared/regras.js`.

---

## 7. O que muda no frontend e na API

**Situação (26/11/2026):** feito no código e testado localmente (testes da API e frontend contra a API local com Supabase simulado). **Falta publicar**: aplicar a migration `perfis` no Supabase **antes** do push na `main` (passo a passo em [`08_operacao_e_manutencao.md`](08_operacao_e_manutencao.md#2-publicação-deploy)). O login por código no e-mail continua o mesmo; muda quem precisa entrar e o que cada um vê.

**Frontend (`frontend/`, Preact):**

| Antes | Agora |
| :--- | :--- |
| `tokens.css` com verde `#1B5E20` e amarelo `#FFC928` | `cores.css` com o esquema do QuebraGalho (seção 2) e botão de tema claro/escuro |
| Archivo estreitada nos títulos (90%) e na marca (70%) | Archivo em largura normal (seção 3) |
| Catálogo é a primeira tela, aberto a todos | Landing pública em `#inicio`; catálogo em `#servicos`, só com conta |
| Só o prestador cria conta, no meio do cadastro | `#criar-conta`, `#entrar`, `#verificar` e `#boas-vindas` para todo mundo; telas de entrada em duas colunas |
| Anúncio com contato para qualquer um | Sem conta: anúncio sem contato e sem nome completo, com "Criar minha conta"; depois de entrar, volta ao anúncio |
| Início com faixa de destaque, busca, bairro e botão "Buscar" | Título curto, busca e bairro; filtro enquanto digita; quem atende no bairro da pessoa primeiro |
| Botão de WhatsApp cheio em todo card | Botão suave no rodapé do card |
| Cadastro numa página só (`Cadastro.jsx`), com código no fim | Etapas `#anunciar`, `/local`, `/contato`, `/revisar` e tela `#publicado-<id>`; sem código, porque a pessoa já entrou |
| Bairros atendidos em texto separado por vírgula | Fichas (o valor gravado continua sendo o texto separado por vírgula) |
| `#meus-anuncios` e `#meu-perfil` | `#conta` (dados e anúncios, convite para quem não anuncia, excluir conta) e `#conta/dados` |
| Excluir com `confirm()` do navegador | Diálogo próprio que sugere Pausar |
| Sem página de termos | `#privacidade`, com termos de uso e privacidade em linguagem simples (**revisar o texto antes de publicar**) |
| Sem cabeçalhos de segurança | CSP, `X-Frame-Options`, `Referrer-Policy` e `Permissions-Policy` em `public/_headers` |

**API e banco (`backend/`):**

- `GET /api/catalogo` exige conta completa (sessão e perfil com os termos aceitos).
- `GET /api/publico` (categorias e bairros) e `GET /api/anuncios/:id` são as únicas rotas de dados abertas. A do anúncio devolve só título, categoria, descrição, bairros, apelido (ou primeiro nome), bairro e cidade.
- Tabela nova `perfis` (`usuario_id`, `nome`, `cidade`, `bairro`, `aceite_termos_em`), ligada a `auth.users` com *cascade*. O bairro do perfil e o `bairro_base` do prestador ficam iguais.
- `POST /api/auth/codigo` recebe `modo`: "criar" cria o usuário se ele não existir; "entrar" não cria. A resposta é sempre 204, para ninguém descobrir quem tem conta.
- `GET/PUT /api/eu` leem e gravam o perfil; os dados de quem anuncia vão para `PUT /api/eu/prestador`.
- `DELETE /api/eu` apaga o usuário no Supabase Auth e, em cascata, o perfil, o prestador e os anúncios (LGPD).
- Toda requisição que altera dados precisa do cabeçalho `X-Logo-Ali: 1` (proteção contra CSRF).
- Testes em `backend/test/api.test.js` conferem cada uma dessas regras.

**Peso:** cerca de 23 KB de JS gzip na primeira carga (dentro da meta de 25 KB). As telas de quem entrou (7 KB) só baixam depois do login.
