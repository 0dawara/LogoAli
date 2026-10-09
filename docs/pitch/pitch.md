---
marp: true
paginate: true
lang: pt-BR
---

<!-- _class: lead -->

# Faz o L

### Seu bairro tem talento. A gente conecta.

UNIFOR · Extensão 2026.2 · ODS 8 e 17

Jonathas Dantas Limeira · Levi Aguiar de Castro Ferreira · Thiago Leal Menezes

<!--
Fala: Thiago (~15s)
Oi, somos Jonathas, Levi e eu, Thiago, da UNIFOR. Nosso projeto de extensão se chama Faz o L. Em cinco minutos, vamos mostrar como o talento do nosso bairro pode ser encontrado por quem precisa dele.
-->

---

# O problema

- **Seu Raimundo**, 48 anos: eletricista e encanador, com mais de 15 anos de ofício
- Vive de boca a boca; fica semanas sem chamado quando a indicação diminui
- **Camila**, 28 anos: recém-chegada ao bairro
- Pergunta em grupos de WhatsApp e recebe indicações demoradas e desencontradas

*Fonte: docs/04, §1 (personas)*

<!--
Fala: Thiago (~40s)
Conheçam o Seu Raimundo. Ele tem 48 anos, é eletricista e encanador, com mais de 15 anos de ofício. Toda a renda dele vem de clientes antigos que passam seu telefone adiante. Quando essa indicação diminui, ficam semanas sem chamado. Agora pense na Camila: 28 anos, recém-chegada ao bairro. Quando precisa de um serviço, pergunta em grupos de WhatsApp e recebe indicações demoradas e desencontradas. Os dois se procuram, mas não se encontram. É exatamente essa distância que queremos encurtar.
-->

---

# O que ouvimos da comunidade

- Prestadores dependem do **boca a boca** e de postagens ocasionais
- Clientes têm dificuldade de achar profissional **confiável e próximo**
- Grupos e murais misturam assuntos: ofertas **se perdem no feed**
- Pedido por algo **simples, integrado e gratuito**

*Fonte: docs/03, §2 (escuta comunitária)*

<!--
Fala: Thiago (~30s)
Essas histórias apareceram nas conversas que tivemos com prestadores e com pessoas que contratam serviços. Quatro pontos se repetem. Primeiro, o prestador depende do boca a boca e de postagens ocasionais. Segundo, o cliente tem dificuldade de achar alguém confiável perto de casa. Terceiro, os grupos de WhatsApp e os murais misturam tudo, e as ofertas se perdem. Quarto, todo mundo pede algo simples, gratuito e em um só lugar.
-->

---

# A solução: Faz o L

Vitrine gratuita de serviços locais.

1. **Cadastre** seu serviço
2. **Busque** por categoria e bairro
3. **Chame** no WhatsApp

Sem comissão. Sem mensalidade.

*Fonte: docs/01, §4 (declaração de visão)*

<!--
Fala: Levi (~40s)
A nossa resposta é o Faz o L: um site de catálogo e conexão comunitária de serviços locais. É uma vitrine simples, organizada e gratuita. O prestador cadastra o próprio serviço com categoria, descrição e bairro de atendimento. O cliente busca por categoria e pelo bairro, e chama no WhatsApp com um único clique. Tudo pelo celular, pensado para quem usa sobretudo o WhatsApp. Não cobramos comissão nem mensalidade, e não intermediamos pagamento. A ideia é ampliar a clientela de quem já trabalha no bairro e fortalecer a economia da própria vizinhança.
-->

---

# O que é e o que não é

| É | Não é |
| :--- | :--- |
| Vitrine gratuita para autônomos e pequenos empreendedores | Marketplace com comissão ou taxa por contratação |
| Busca por categoria e localização | Rede social com feed aberto |
| Contato direto com o prestador | Intermediador de pagamentos |

*Fonte: docs/01, §3 (matriz de escopo)*

<!--
Fala: Levi (~25s)
Para deixar claro o escopo: o Faz o L é uma vitrine gratuita, com busca por categoria e local, e contato direto entre prestador e cliente. Não é marketplace com taxa por contratação, não é rede social com feed aberto e não é intermediador de pagamento. Também não guardamos conversas: o contato segue direto no WhatsApp do profissional.
-->

---

# Como funciona

- **Front-end:** HTML5 semântico, CSS3 mobile-first, JavaScript ES6+
- **Dados:** catálogo inicial em JSON; cadastros via LocalStorage
- **Contato:** link `wa.me` com mensagem pronta
- **Custo direto:** zero (hospedagem gratuita, open-source)
- **Em avaliação:** persistência compartilhada (Firebase ou Supabase)

*Fonte: docs/06, §1 e docs/01, §5 (custos)*

<!--
Fala: Levi (~30s)
Tecnologicamente, o site é feito com HTML5 semântico, CSS3 mobile-first e JavaScript. O catálogo inicial fica em JSON, e os cadastros são guardados via LocalStorage. O botão de contato abre um link wa.me já com uma mensagem pronta. Não há custo direto de infraestrutura: usamos hospedagem gratuita e tecnologias abertas. Uma decisão ainda está em aberto: se os cadastros passam a ser compartilhados por um serviço gratuito, como Firebase ou Supabase. Hoje não afirmamos essa escolha.
-->

---

# Metas de impacto

| Meta | Indicador | Alvo |
| :--- | :--- | :--- |
| Impacto comunitário | Pessoas impactadas (prestadores + contratantes) | ≥ 100 |
| Cobertura | Categorias no catálogo | ≥ 5 |
| Cadastro | Tempo para o prestador cadastrar | < 3 min |
| Contato | Cliques da Home até o WhatsApp | ≤ 3 |
| Desempenho | Lighthouse (Performance e Acessibilidade) | ≥ 85 |

*Fonte: docs/02, §4 (metas SMART)*

<!--
Fala: Jonathas (~40s)
Como medimos se deu certo? Cinco metas, cada uma com número, para não ficar no achismo. A primeira é impactar pelo menos 100 pessoas, somando prestadores cadastrados e contratantes ativos. A segunda é ter ao menos 5 categorias no catálogo. A terceira: um prestador deve conseguir cadastrar o serviço em menos de 3 minutos. A quarta: da página inicial até o WhatsApp, no máximo 3 cliques. E a quinta: pontuação igual ou acima de 85 no Lighthouse, em desempenho e acessibilidade. Essas metas serão testadas em campo, com cadastro assistido e teste de busca.
-->

---

# Roadmap

| Data | Entrega |
| :--- | :--- |
| 30/10 | Protótipo validado e E1: Home e Catálogo |
| 13/11 | E2: Busca, filtros e contato via WhatsApp |
| 27/11 | E3: Cadastro completo |
| 02/12 | Validação em campo |
| 09/12 | Site no ar |
| 10/12 | Devolutiva à comunidade |

**Risco principal:** resistência digital dos prestadores → cadastro presencial assistido.

*Fonte: docs/01, §5 (linha do tempo) e docs/02, §5 (riscos)*

<!--
Fala: Jonathas (~45s)
O caminho está dividido em entregas. Até 30 de outubro, validamos o protótipo com a comunidade e entregamos a Home com o catálogo navegável. Em 13 de novembro, vêm a busca, os filtros e o contato pelo WhatsApp. Em 27 de novembro, o cadastro completo. Em 2 de dezembro, validamos em campo. O site vai ao ar em 9 de dezembro, e em 10 de dezembro devolvemos o resultado à comunidade. O principal risco é a resistência digital de quem nunca usou um site para divulgar trabalho. Por isso, o cadastro será presencial e assistido pela equipe.
-->

---

<!-- _class: lead -->

# Faz o L

### Trabalho digno começa com ser encontrado.

Conhece um prestador do bairro? Indique para o cadastro.

## Obrigado! Perguntas?

<!--
Fala: Jonathas (~25s)
Faz o L parte de uma ideia simples: trabalho digno começa com ser encontrado. Se vocês conhecem um prestador do bairro que vive só de indicação, convidem essa pessoa para o cadastro. Indicar leva um minuto e pode mudar a semana de alguém. Muito obrigado! Agora estamos abertos a perguntas.
-->
