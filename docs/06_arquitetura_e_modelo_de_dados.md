# 06 — Arquitetura e Modelo de Dados: Logo Ali

> **Equipe do Projeto:** Jonathas Dantas Limeira, Levi Aguiar de Castro Ferreira, Thiago Leal Menezes  
> **Base no Documento:** Seção 3 (*Definição do Projeto*) e Seção 4 (*Objetivos Específicos*) do `Faz o L.docx` / `Faz o L.pdf`  
> **Disciplina:** Atividade de Extensão Presencial 2026.2 (UNIFOR / Dreamshaper)  

---

## 1. Visão Geral da Arquitetura Web

A aplicação **Logo Ali** adota uma arquitetura web leve e desacoplada, orientada a padrões abertos e de fácil execução no navegador do usuário:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CAMADA DE CLIENTE                              │
│                    (Navegador Web / Mobile ou Desktop)                      │
├─────────────────────────────────────────────────────────────────────────────┤
│   [ HTML5 Semântico ]       [ CSS3 Responsivo ]       [ JavaScript ES6+ ]   │
│   - Header & Nav            - Mobile First            - Manipulação do DOM  │
│   - Catálogo (Cards)        - Flexbox & CSS Grid      - Filtros e Busca     │
│   - Form de Cadastro        - Variáveis CSS (Cores)   - Link WhatsApp       │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            CAMADA DE PERSISTÊNCIA                           │
├─────────────────────────────────────────────────────────────────────────────┤
│   [ LocalStorage / Mock Data Inicial ]                                      │
│   - Armazenamento em JSON de categorias, prestadores e serviços             │
│   - Persistência imediata de novos cadastros sem complexidade de servidor   │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Decisão pendente (até 30/10):** com LocalStorage, os cadastros ficam salvos apenas no navegador de quem cadastrou; o catálogo público é alimentado pelos dados de exemplo em JSON. A alternativa é um serviço gratuito de dados (Firebase ou Supabase), com cerca de 2 a 3 dias a mais em E3. Ver [`07_plano_de_trabalho.md`](07_plano_de_trabalho.md) §6.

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
│ email: String (opcional)             │                          │ 1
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
│ status: Enum ("ATIVO", "INATIVO")                                                   │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Dicionário de Dados

### Entidade: `Prestador`
* `id` (String, Chave Primária): Identificador único do prestador.
* `nome_completo` (String, Obrigatório): Nome civil do profissional.
* `nome_comercial` (String, Opcional): Nome de divulgação ou apelido profissional.
* `cidade` (String, Obrigatório): Cidade de residência e atuação (ex.: "Fortaleza").
* `bairro_base` (String, Obrigatório): Bairro de referência do profissional.
* `whatsapp` (String, Obrigatório): Número telefônico com DDD (ex.: "85999999999").
* `email` (String, Opcional): E-mail para contato complementar.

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
* `status` (String): Controle de exibição no catálogo ("ATIVO" ou "INATIVO"). Usado pela Gestão de Anúncios (RF-08, pós-MVP); no MVP, todo serviço é criado como "ATIVO".

---

## 4. Mapa de Telas e Fluxo de Navegação

O usuário navega através de três telas/visões essenciais:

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
   - Interface passo a passo ou formulário de seção única, com validação de campos obrigatórios e confirmação imediata de publicação.

---

## 5. Diretrizes de Codificação Frontend

* **Semântica HTML5:** Uso correto de `<header>`, `<nav>`, `<main>`, `<section>`, `<article>` (para cada card) e `<footer>`.
* **CSS3 Moderno:**
  - Layout da grade de serviços baseado em `display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));`.
  - Paleta de cores com alto contraste para garantir acessibilidade em luz solar (uso em campo).
* **JavaScript:**
  - Carregamento assíncrono dos dados e escutas de eventos (`input`, `change`, `click`) para filtragem instantânea sem recarregar a página.
  - Formatação da URL de contato:
    ```javascript
    const mensagem = encodeURIComponent(`Olá! Vi seu anúncio "${servico.titulo}" no Logo Ali e gostaria de solicitar um orçamento.`);
    const linkWhatsApp = `https://wa.me/55${prestador.whatsapp}?text=${mensagem}`;
    ```
