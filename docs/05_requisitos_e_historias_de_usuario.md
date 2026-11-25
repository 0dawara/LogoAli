# 05 — Requisitos e Histórias de Usuário: Logo Ali

> **Equipe do Projeto:** Jonathas Dantas Limeira, Levi Aguiar de Castro Ferreira, Thiago Leal Menezes  
> **Base no Documento:** Seção 3 (*Definição do Projeto*) e Seção 4 (*Objetivos Específicos*) do `Faz o L.docx` / `Faz o L.pdf`  
> **Disciplina:** Atividade de Extensão Presencial 2026.2 (UNIFOR / Dreamshaper)  

---

## 1. Escopo Funcional e Fundamentação

Os requisitos da aplicação web **Logo Ali** decorrem diretamente dos objetivos específicos estabelecidos na Seção 4 do documento oficial:
* Permitir cadastro autônomo com descrição, categoria, localização e formas de contato;
* Facilitar a busca por profissionais de acordo com tipo de serviço e localização;
* Garantir interface simples, organizada e intuitiva com contato direto;
* Ampliar a visibilidade de pequenos prestadores e apresentar as informações de forma clara para auxiliar na escolha do profissional.

---

## 2. Requisitos Funcionais (RF)

| Código | Nome | Descrição | Prioridade |
| :--- | :--- | :--- | :--- |
| **RF-01** | Cadastro do Prestador | O sistema deve permitir o cadastro de dados do profissional: Nome completo, Nome comercial/fantasia, Cidade e Bairro principal de atuação. | Alta (MVP) |
| **RF-02** | Cadastro e Publicação de Serviço | O sistema deve permitir que o prestador cadastre um ou múltiplos serviços contendo: Título, Categoria pré-definida, Descrição das atividades e Região de atendimento. | Alta (MVP) |
| **RF-03** | Configuração de Canais de Contato | O prestador deve informar obrigatoriamente um número de celular com WhatsApp (DDD + 9 dígitos); o e-mail é opcional. | Alta (MVP) |
| **RF-04** | Catálogo de Serviços | O sistema deve exibir, para quem entrou na conta, uma listagem em formato de cards visuais com os serviços disponíveis, indicando título, categoria, profissional, bairro e botão de ação. *(No site publicado hoje, o catálogo ainda é aberto a todos; ver RN-05.)* | Alta (MVP) |
| **RF-05** | Mecanismo de Busca e Filtro | O sistema deve disponibilizar filtros combinados: (1) Busca textual por palavra-chave; (2) Seleção por categoria; (3) Filtro por bairro/localização. | Alta (MVP) |
| **RF-06** | Detalhamento do Serviço | Ao selecionar um card, o sistema deve apresentar página de detalhe com a descrição completa, região de atendimento e canais de contato. | Alta (MVP) |
| **RF-07** | Ação Rápida via WhatsApp (*Click-to-Chat*) | O sistema deve gerar link direto para o WhatsApp do profissional (`https://wa.me/55...`), preenchendo automaticamente a mensagem inicial de contato. | Alta (MVP) |
| **RF-08** | Gestão de Anúncios | O prestador deve poder editar dados do serviço ou pausar/remover o anúncio do catálogo. Fora do cronograma de `docs/07`; implementar apenas se houver folga após E3. | Baixa (pós-MVP) |
| **RF-09** | Conta de Usuário | Qualquer pessoa deve poder criar uma conta gratuita com nome, e-mail (confirmado por código de 6 números, sem senha) e bairro, entrar e sair, editar seus dados e excluir a conta com tudo o que ela publicou. | Alta (protótipo v2) |
| **RF-10** | Página Inicial Informativa | Quem não entrou deve ver uma página que explica o serviço (como funciona, categorias, gratuidade e segurança) e leva a criar conta ou entrar. | Alta (protótipo v2) |

> **RF-09, RF-10 e RN-05** foram definidos no protótipo v2 (novembro de 2026) e já estão no código do frontend e da API, mas ainda não no site publicado. O que muda no frontend e na API está em [`09_identidade_visual_e_experiencia.md`](09_identidade_visual_e_experiencia.md#7-o-que-muda-no-frontend-e-na-api).

---

## 3. Requisitos Não-Funcionais (RNF)

| Código | Categoria | Descrição Técnica |
| :--- | :--- | :--- |
| **RNF-01** | **Responsividade Mobile-First** | O layout deve adaptar-se perfeitamente a smartphones, tablets e desktops (viewport responsivo entre 360px e 1920px), com usabilidade fluida no toque. |
| **RNF-02** | **Desempenho e Leveza** | A página deve carregar em menos de 2 segundos em conexões 3G/4G, sem scripts desnecessários ou bibliotecas pesadas. |
| **RNF-03** | **Usabilidade e Acessibilidade** | Conformidade com padrões WCAG 2.1 nível AA: contraste de cores legível, campos com rótulos semânticos e botões com área de clique mínima de 44x44px. |
| **RNF-04** | **Tecnologias Web Padrão** | Código-fonte desenvolvido prioritariamente em HTML5 semântico, CSS3 moderno (Flexbox e Grid) e JavaScript puro (ES6+). |
| **RNF-05** | **Conformidade LGPD e Privacidade** | Pedir o aceite dos termos de uso e da política de privacidade ao criar a conta, e informar expressamente ao prestador, ao publicar, que nome, bairro e contatos ficarão visíveis para quem tem conta, para fins de contratação. A pessoa deve poder corrigir e apagar seus dados a qualquer momento. |

---

## 4. Regras de Negócio (RN)

* **RN-01 (Gratuidade Soberana):** O cadastro e a visualização de serviços são 100% gratuitos para prestadores e clientes. Nenhuma taxa de intermediação pode ser cobrada.
* **RN-02 (Obrigatoriedade de Contato):** Nenhum anúncio pode ser publicado sem ao menos um número de telefone/WhatsApp válido com DDD.
* **RN-03 (Validação de Dados):** O campo de telefone deve validar se possui o padrão de dígitos exigido para telefonia móvel brasileira (DDD + 9 dígitos).
* **RN-04 (Autonomia de Negociação):** Valores, prazos e condições de execução são acordados diretamente entre prestador e cliente nos canais externos. O site não interfere na transação.
* **RN-05 (Acesso com Conta):** O catálogo e os contatos dos prestadores (WhatsApp, telefone e e-mail) só aparecem para quem entrou numa conta com e-mail confirmado. Quem abre o link de um anúncio sem conta vê o serviço, mas não o contato, e é convidado a criar a conta; depois de entrar, volta ao mesmo anúncio.

---

## 5. Histórias de Usuário (User Stories com BDD)

### US-01: Publicar Serviço Profissional
> **Como** prestador de serviço autônomo,  
> **Quero** cadastrar meu serviço com descrição, categoria e meu número de WhatsApp,  
> **Para** que clientes da minha região encontrem meu trabalho pela internet.

* **Cenário 1: Cadastro realizado com sucesso**
  * **Dado** que acesso o formulário de cadastro de serviços,
  * **Quando** preencho o título "Conserto de Ar-Condicionado", seleciono a categoria "Refrigeração", insiro a descrição dos meus serviços, o bairro "Cocó" e meu WhatsApp válido,
  * **E** clico no botão "Cadastrar Serviço",
  * **Então** o sistema exibe notificação de sucesso e o serviço passa a aparecer no catálogo público.

* **Cenário 2: Tentativa de envio com campo obrigatório em branco**
  * **Dado** que estou preenchendo o formulário de cadastro,
  * **Quando** deixo o campo "WhatsApp" vazio e clico em "Cadastrar Serviço",
  * **Então** o sistema impede a submissão e exibe a mensagem de validação: "Por favor, informe um número de contato válido".

---

### US-02: Localizar Prestadores por Categoria e Bairro
> **Como** morador que precisa de um reparo doméstico,  
> **Quero** filtrar os serviços disponíveis pela categoria desejada e pelo meu bairro,  
> **Para** encontrar alguém disponível perto da minha residência.

* **Cenário: Aplicação de filtros combinados**
  * **Dado** que entrei na minha conta e estou no catálogo do Logo Ali,
  * **Quando** seleciono a categoria "Eletricista" e seleciono o bairro "Messejana",
  * **Então** a listagem atualiza dinamicamente exibindo apenas os prestadores de elétrica que atendem no bairro selecionado.

---

### US-03: Iniciar Contato Direto via WhatsApp
> **Como** cliente que encontrou o profissional desejado,  
> **Quero** clicar em um botão direto para o WhatsApp do prestador,  
> **Para** solicitar um orçamento sem precisar copiar manualmente o número para a agenda.

* **Cenário: Acionamento do botão de contato**
  * **Dado** que estou visualizando o card de um serviço no catálogo,
  * **Quando** clico em "Falar no WhatsApp",
  * **Então** uma nova aba é aberta direcionando para o link `https://wa.me/55...` com a mensagem pré-formatada: *"Olá! Vi seu anúncio "\<título do serviço\>" no Logo Ali e gostaria de solicitar um orçamento."*

---

### US-04: Criar Conta para Usar o Logo Ali
> **Como** morador que recebeu o link de um anúncio no grupo do bairro,  
> **Quero** criar uma conta rápida, sem senha,  
> **Para** ver o contato do profissional e chamar no WhatsApp.

* **Cenário 1: Conta criada a partir de um anúncio compartilhado**
  * **Dado** que abri o link de um anúncio sem ter conta e vejo "Para falar com Raimundo, entre no Logo Ali",
  * **Quando** toco em "Criar minha conta", informo meu nome e e-mail, aceito os termos, digito o código de 6 números recebido e informo meu bairro,
  * **Então** volto para o mesmo anúncio, agora com o botão "Chamar no WhatsApp".

* **Cenário 2: E-mail que já tem conta**
  * **Dado** que estou em "Criar minha conta",
  * **Quando** informo um e-mail que já tem conta e confirmo o código que chegou nele,
  * **Então** entro na conta que já existia, com o aviso "Esse e-mail já tinha conta. Pronto, você entrou.", e a tela anterior não revela que o e-mail tinha conta.
