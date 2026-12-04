# 06 — Arquitetura e Modelo de Dados: Logo Ali

> **Equipe do Projeto:** Jonathas Dantas Limeira, Levi Aguiar de Castro Ferreira, Thiago Leal Menezes  
> **Base no Documento:** Seção 3 (*Definição do Projeto*) e Seção 4 (*Objetivos Específicos*) do [`Faz o L.docx`](original/Faz%20o%20L.docx) / [`Faz o L.pdf`](original/Faz%20o%20L.pdf)  
> **Disciplina:** Atividade de Extensão Presencial 2026.2 (UNIFOR / Dreamshaper)  

---

## 1. Visão Geral da Arquitetura Web

A aplicação **Logo Ali** adota uma arquitetura web leve, em três camadas, com poucas dependências e hospedagem gratuita:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CAMADA DE CLIENTE                              │
│                    (Navegador Web / Mobile ou Desktop)                      │
├─────────────────────────────────────────────────────────────────────────────┤
│   [ HTML5 Semântico ]       [ CSS3 Responsivo ]       [ Preact (JSX) ]      │
│   - Header & Nav            - Mobile First            - Telas por hash      │
│   - Catálogo (Cards)        - Flexbox & CSS Grid      - Filtros e Busca     │
│   - Form de Cadastro        - Variáveis CSS (Cores)   - Link WhatsApp       │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │  mesma origem: /  (assets) e /api/*
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                     CLOUDFLARE WORKERS (plano gratuito)                     │
├─────────────────────────────────────────────────────────────────────────────┤
│   Worker "logo-ali"            service binding        Worker "logo-ali-api" │
│   - serve os arquivos do   ───────────────────────▶   - API em Hono         │
│     front pela CDN                                    - valida (shared/)    │
│   - repassa /api/*                                    - sessão em cookie    │
│                                                       - cron diário (ping)  │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │  chave secreta (nunca vai ao navegador)
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         SUPABASE (região São Paulo)                         │
├─────────────────────────────────────────────────────────────────────────────┤
│   [ Postgres, fechado por RLS ]        [ Auth: código de 6 dígitos no       │
│   - categorias, bairros                  e-mail, sem senha ]                │
│   - prestadores, serviços                                                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Decisão (opção b do plano de trabalho):** os dados ficam no **Supabase** (Postgres + Auth por código no e-mail), acessado **somente pela API**. O banco é fechado por RLS, sem nenhuma policy: o navegador nunca fala direto com ele, e só a API, com a chave secreta, lê e grava. Assim, um prestador cadastrado aparece para todas as pessoas que abrirem o site. O ambiente é único: o desenvolvimento local usa o mesmo projeto Supabase da publicação. Detalhes de operação em [`08_operacao_e_manutencao.md`](08_operacao_e_manutencao.md).

---

## 2. Modelo Lógico de Dados

O modelo de informação organiza-se em três entidades centrais:

```
┌──────────────────────────────────────┐       ┌──────────────────────────────────────┐
│              PRESTADOR               │       │              CATEGORIA               │
├──────────────────────────────────────┤       ├──────────────────────────────────────┤
│ id: String (UUID)                    │       │ id: String (slug)                    │
│ nome_completo: String                │       │ nome: String                         │
│ nome_comercial: String               │       │ icone: String (emoji ou SVG)         │
│ cidade: String                       │       │ descricao: String                    │
│ bairro_base: String                  │       └──────────────────┬───────────────────┘
│ whatsapp: String                     │                          │
│ email: String (privado)              │                          │ 1
└──────────────────┬───────────────────┘                          │
                   │ 1                                            │
                   │                                              │
                   │ 1..*                                         │ *
┌──────────────────┴──────────────────────────────────────────────┴───────────────────┐
│                                       SERVIÇO                                       │
├─────────────────────────────────────────────────────────────────────────────────────┤
│ id: String (UUID)                                                                   │
│ prestador_id: String (FK -> PRESTADOR.id)                                           │
│ categoria_id: String (FK -> CATEGORIA.id)                                           │
│ titulo: String                                                                      │
│ descricao: String                                                                   │
│ regiao_atendimento: String                                                          │
│ data_criacao: ISODateString                                                         │
│ status: Enum ("ATIVO", "INATIVO", "BLOQUEADO")                                      │
│ atualizado_em: ISODateString                                                        │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Dicionário de Dados

### Entidade: `Perfil` (versão 2)
Conta de qualquer pessoa que usa o Logo Ali, contrate ou anuncie (RF-09). Quem anuncia tem também um `Prestador` ligado ao mesmo usuário.
* `usuario_id` (UUID, Chave Primária): Referência ao usuário do Supabase Auth (*cascade*: apagar o usuário apaga o perfil, o prestador e os anúncios). Nunca é exposto pela API.
* `nome` (String, Obrigatório): Como a pessoa quer ser chamada (2 a 60 letras).
* `cidade` e `bairro` (String, Obrigatórios): Onde a pessoa mora. Não aparecem para ninguém; servem para ordenar o catálogo. Para quem anuncia, são os mesmos `cidade` e `bairro_base` do prestador.
* `aceite_termos_em` (DateTime, Opcional): Quando aceitou os termos de uso e a política de privacidade. Enquanto estiver vazio, a API não libera o catálogo.

### Entidade: `Prestador`
* `id` (String, Chave Primária): Identificador único do prestador.
* `nome_completo` (String, Obrigatório): Nome civil do profissional.
* `nome_comercial` (String, Opcional): Nome de divulgação ou apelido profissional.
* `cidade` (String, Obrigatório): Cidade de residência e atuação (ex.: "Fortaleza").
* `bairro_base` (String, Obrigatório): Bairro de referência do profissional.
* `whatsapp` (String, Obrigatório): Número telefônico com DDD (ex.: "85999999999").
* `email` (String, Privado): E-mail de login (Supabase Auth). Só aparece no anúncio se `mostrar_email` for verdadeiro.
* `mostrar_email` (Boolean): Se o e-mail pode ser exibido no anúncio (RF-03). Padrão: falso.
* `usuario_id` (UUID, Único): Referência ao usuário do Supabase Auth. Nunca é exposto pela API.
* `aceite_lgpd_em` (DateTime): Momento em que a pessoa aceitou que nome, bairro e WhatsApp fiquem públicos.
* `criado_em` (DateTime): Registro temporal do cadastro.

### Entidade: `Categoria`
* `id` (String, Chave Primária): Identificador da categoria (ex.: "eletrica", "reformas", "aulas", "estetica").
* `nome` (String, Obrigatório): Rótulo exibido na interface (ex.: "Elétrica e Reparos").
* `icone` (String): Ícone visual associado para facilitar a navegação em telas pequenas.
* `descricao` (String, Opcional): Texto curto explicando a categoria.

### Entidade: `Serviço`
* `id` (String, Chave Primária): Identificador único do anúncio de serviço.
* `prestador_id` (String, Chave Estrangeira): Referência ao prestador criador do anúncio.
* `categoria_id` (String, Chave Estrangeira): Referência à categoria temática.
* `titulo` (String, Obrigatório): Resumo do serviço (ex.: "Instalação de Ventiladores e Tomadas").
* `descricao` (String, Obrigatório): Texto descritivo com detalhes, experiência e modalidades.
* `regiao_atendimento` (String, Obrigatório): Bairros ou áreas onde o profissional se desloca.
* `data_criacao` (DateTime): Registro temporal do cadastro.
* `status` (String): Controle de exibição no catálogo. "ATIVO" (no ar), "INATIVO" (pausado pelo dono) ou "BLOQUEADO" (ocultado pela equipe do Logo Ali, e o dono não consegue reverter). Só os "ATIVO" aparecem no catálogo.
* `atualizado_em` (DateTime): Última edição do anúncio.

---

## 4. Mapa de Telas e Fluxo de Navegação

O usuário navega por três telas/visões essenciais, mais três telas da área do prestador (RF-08):

```
                       ┌─────────────────────────┐
                       │   PÁGINA INICIAL (HOME) │
                       │ - Banner explicativo    │
                       │ - Barra de Busca/Filtro │
                       │ - Carrossel de Categor. │
                       │ - Grade de Cards        │
                       └────────────┬────────────┘
                                    │
            ┌───────────────────────┴───────────────────────┐
            ▼                                               ▼
┌─────────────────────────┐                     ┌─────────────────────────┐
│   DETALHES DO SERVIÇO   │                     │  CADASTRO DE SERVIÇO    │
│ - Nome do Profissional  │                     │ - Dados do Prestador    │
│ - Descrição completa    │                     │ - Seleção de Categoria  │
│ - Bairro de atendimento │                     │ - Descrição e Bairro    │
│ - [CHAMAR NO WHATSAPP]  │                     │ - WhatsApp com validação│
└─────────────────────────┘                     └─────────────────────────┘
```

1. **Tela 1 — Página Inicial / Catálogo:**
   - Cabeçalho com identidade visual do **Logo Ali** e botão de ação para "Cadastrar meu Serviço".
   - Barra de pesquisa textual imediata combinada com filtros rápidos por categoria (chips selecionáveis) e seletor de bairro.
   - Grade responsiva de cards apresentando o título, bairro, categoria e botão de ação direta.
   - Meta: da Home até o WhatsApp em no máximo 3 cliques.
2. **Tela 2 — Página de Detalhe do Prestador:**
   - Exibe nome do profissional, bairro e cidade, descrição completa e região de atendimento do serviço, e botão de contato direto para o WhatsApp.
3. **Tela 3 — Formulário de Cadastro:**
   - Formulário de seção única com prévia ao vivo do anúncio, validação de campos obrigatórios e confirmação imediata de publicação. Quem ainda não entrou confirma o e-mail com um código de 6 números antes de publicar.
4. **Tela 4 — Entrar (RF-08):**
   - Campo de e-mail e, em seguida, o código de 6 números recebido por e-mail. Sem senha.
5. **Tela 5 — Meus anúncios (RF-08):**
   - Lista os anúncios de quem entrou, com o estado de cada um (no ar, pausado ou oculto pela equipe) e as ações Ver, Editar, Pausar/Reativar e Excluir. Também leva a "Novo anúncio" (limite de 10 por prestador), "Editar meus dados" e "Sair".
6. **Tela 6 — Meu perfil (RF-08):**
   - Edita os dados do prestador (nome, bairro, WhatsApp e se o e-mail aparece no anúncio).

> **Versão 2 (no ar):** acrescenta uma landing pública, exige conta (nome e e-mail, sem senha) para ver o catálogo e os contatos, divide o cadastro de anúncio em etapas curtas, junta as telas 5 e 6 em **Minha conta** e acrescenta a tela "Seu anúncio está no ar". No banco, entra a entidade `Perfil` (seção 3); na API, as rotas e regras de acesso estão em [`backend/README.md`](../backend/README.md#endpoints). Detalhes em [`09_identidade_visual_e_experiencia.md`](09_identidade_visual_e_experiencia.md) e requisitos em [`05`](05_requisitos_e_historias_de_usuario.md) (RF-09, RF-10, RN-05).

---

## 5. Diretrizes de Codificação Frontend

* **Semântica HTML5:** Uso correto de `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` (para cada card) e `<footer>`.
* **CSS3 Moderno:**
  - Layout da grade de serviços baseado em `display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));`.
  - Paleta de cores com alto contraste para garantir acessibilidade em luz solar (uso em campo). Cores, tipografia e componentes em [`09_identidade_visual_e_experiencia.md`](09_identidade_visual_e_experiencia.md).
* **JavaScript com Preact (JSX):**
  - O front é feito em **Preact + Vite**, com as telas como componentes e rotas por hash (`#inicio`, `#servico-<id>`, `#anunciar`...). Os textos e o visual vêm do protótipo.
  - O catálogo é carregado uma vez de `GET /api/catalogo` e a filtragem acontece no navegador, instantânea, sem recarregar a página.
  - A validação de formulários fica em `shared/regras.js`, usada pelo front (feedback imediato) e pela API (autoridade).
  - Formatação da URL de contato:
    ```javascript
    const mensagem = encodeURIComponent(`Olá! Vi seu anúncio "${servico.titulo}" no Logo Ali e gostaria de solicitar um orçamento.`);
    const linkWhatsApp = `https://wa.me/55${prestador.whatsapp}?text=${mensagem}`;
    ```
