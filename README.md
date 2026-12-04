# Logo Ali

> Plataforma web que conecta prestadores de serviços autônomos a pessoas da comunidade que precisam contratá-los.

**🌐 Acesse:** <https://logo-ali.logoali.workers.dev/>

**UNIFOR — Universidade de Fortaleza** · Atividade de Extensão Presencial 2026.2 (Plataforma Dreamshaper) · ODS 8 e ODS 17

**Sumário:** [Sobre](#-sobre-o-projeto) · [Como rodar](#-como-rodar) · [Arquitetura](#️-arquitetura) · [Documentação](#-documentação) · [Protótipo](#-protótipo) · [Estrutura](#-estrutura-do-repositório) · [Equipe](#-equipe)

---

## 📋 Sobre o projeto

Muitos trabalhadores informais dependem do "boca a boca" ou de postagens dispersas em redes sociais para conseguir clientes. Do outro lado, quem precisa de um serviço tem dificuldade para achar profissionais próximos, confiáveis e com contato claro. O **Logo Ali** reúne esses anúncios em um só lugar.

**O que o sistema faz:**

- **Página inicial** que explica o serviço, para quem ainda não tem conta (RF-10).
- **Conta para todo mundo**, sem senha: nome, e-mail e bairro, com **código de 6 números enviado ao e-mail** (RF-09).
- **Catálogo para quem tem conta**, com busca por texto, categorias e filtro por bairro (RF-04, RF-05, RN-05). O contato dos prestadores nunca sai do servidor para quem não entrou.
- **Página do anúncio** com WhatsApp, ligação e link para compartilhar (RF-06, RF-07). Quem abre o link sem conta vê o anúncio sem o contato.
- **Cadastro de anúncio em etapas** com prévia ao vivo e aviso de LGPD (RF-01 a RF-03).
- **Minha conta:** editar, pausar e excluir anúncios, corrigir os dados e excluir a conta com tudo o que ela publicou (RF-08, RF-09).
- **Tema claro e escuro**, com as cores do QuebraGalho.

**Objetivos de Desenvolvimento Sustentável (ONU):**

- **ODS 8:** Trabalho Digno e Crescimento Econômico
- **ODS 17:** Parcerias e Meios de Implementação

**Etapas do projeto:**

1. **Documentação e Discovery:** especificação de requisitos e alinhamento com a comunidade.
2. **Protótipo e Feedback:** wireframes validados com a comunidade antes da codificação ([`prototipo/`](prototipo/README.md)).
3. **Desenvolvimento Web:** Preact (front), Hono no Cloudflare Workers (API) e Supabase (banco e login), publicado em <https://logo-ali.logoali.workers.dev/>.
4. **Validação em Campo:** teste com prestadores locais, medição do impacto (meta: 100 pessoas) e devolutiva com o site publicado; primeiras respostas em [`docs/pesquisa`](docs/pesquisa/README.md).

> O projeto foi cadastrado no Dreamshaper com o nome original, *Faz o L*. Por isso os documentos-fonte se chamam [`Faz o L.docx`](docs/original/Faz%20o%20L.docx) e [`Faz o L.pdf`](docs/original/Faz%20o%20L.pdf).

---

## 🚀 Como rodar

**Pré-requisitos:** Docker Desktop aberto e acesso ao projeto Supabase da equipe.

1. Copie o modelo de variáveis e preencha (a tabela de onde tirar cada valor está em [`backend/README.md`](backend/README.md#variáveis-do-env)):
   ```bash
   cp backend/.env.exemplo backend/.env
   ```
2. Na raiz do repositório, suba frontend e backend com recarga automática:
   ```bash
   docker compose up --build --watch
   ```
3. Acesse:

   | Serviço | Endereço |
   | :--- | :--- |
   | Site (frontend) | <http://localhost:5173> |
   | API (backend) | <http://localhost:8787> (o front a acessa pelo caminho `/api`) |

**Testes** (regras compartilhadas e testes de segurança da API, com o Supabase simulado):

```bash
docker compose run --rm backend npm test
```

> ⚠️ **Ambiente único:** o desenvolvimento local usa o **mesmo** projeto Supabase da publicação. Cuidado com dados de teste (limpeza em [`docs/08`](docs/08_operacao_e_manutencao.md)).

Para rodar sem Docker, veja [`frontend/README.md`](frontend/README.md) e [`backend/README.md`](backend/README.md).

---

## 🏗️ Arquitetura

```mermaid
flowchart LR
  N[Navegador] --> F["Worker logo-ali<br/>(arquivos do front)"]
  F -- "/api/* via service binding" --> A["Worker logo-ali-api<br/>(Hono)"]
  A --> S[("Supabase<br/>Postgres + Auth")]
```

| Parte | Tecnologia | Onde |
| :--- | :--- | :--- |
| Frontend | Preact + Vite, servido pelo Worker `logo-ali` | [`frontend/`](frontend/README.md) |
| Backend | API em Hono no Worker `logo-ali-api` (sem URL pública) | [`backend/`](backend/README.md) |
| Banco e login | Supabase (Postgres + Auth), fechado por RLS: só a API acessa | [`backend/supabase/`](backend/README.md#banco-de-dados) |
| Regras de validação | JavaScript comum ao front e à API | [`shared/`](shared/regras.js) |

Publicação, contas, moderação de anúncios e problemas comuns: [`docs/08_operacao_e_manutencao.md`](docs/08_operacao_e_manutencao.md).

---

## 📚 Documentação

| Documento | Conteúdo |
| :--- | :--- |
| [01 · Visão, escopo e PM Canvas](docs/01_visao_escopo_e_pm_canvas.md) | Solução, enquadramento nos ODS, matriz É / Não é / Faz / Não faz, visão do produto e Project Model Canvas |
| [02 · Metodologia e plano de execução](docs/02_metodologia_e_plano_de_execucao.md) | Metodologia ágil em 5 passos, 5 sprints (05/10 a 18/12/2026), metas SMART e riscos |
| [03 · Público-alvo e necessidades](docs/03_publico_alvo_e_analise_de_necessidades.md) | Beneficiários, meta de 100 pessoas impactadas, dores e síntese da escuta comunitária |
| [04 · Personas, mapas de empatia e JTBD](docs/04_personas_mapas_de_empatia_e_jtbd.md) | *Prestador Autônomo* e *Contratante Local*, mapas de empatia e Jobs To Be Done |
| [05 · Requisitos e histórias de usuário](docs/05_requisitos_e_historias_de_usuario.md) | RF-01 a RF-10, RNF-01 a RNF-05, regras de negócio (RN-01 a RN-05) e histórias com critérios BDD |
| [06 · Arquitetura e modelo de dados](docs/06_arquitetura_e_modelo_de_dados.md) | Arquitetura, modelo de dados (Perfil, Prestador, Categoria, Serviço), mapa de telas e navegação |
| [07 · Plano de trabalho](docs/07_plano_de_trabalho.md) | 10 componentes, 4 contatos com a comunidade, tarefas, datas e marcos |
| [08 · Operação e manutenção](docs/08_operacao_e_manutencao.md) | Contas (Cloudflare, Supabase, Gmail), publicação, moderação, limites do plano gratuito, limpeza de dados e dados de demonstração |
| [09 · Identidade visual e experiência](docs/09_identidade_visual_e_experiencia.md) | Princípios de UX, cores (esquema do QuebraGalho) com contrastes, tema claro/escuro, tipografia, componentes, fluxos e o que mudou no frontend e na API |
| [Pitch](docs/apresentacoes/pitch/README.md) | Pitch de 5 minutos: slides Marp, roteiro e exportações em PDF/PPTX |
| [Apresentação com as telas](docs/apresentacoes/telas/README.md) | O sistema publicado tela a tela (PDF/PPTX) e o script que refaz as capturas |
| [Pesquisa com usuários](docs/pesquisa/README.md) | Respostas do Google Forms de quem usou o site publicado (dezembro de 2026) e resumo |

---

## 🧪 Protótipo

Protótipo navegável em [`prototipo/`](prototipo/README.md), em HTML5, CSS3 e JavaScript puro (RNF-04), sem dependências, com os dados salvos no `localStorage`. Desde a versão 2 cobre o produto inteiro com um visual mais leve: landing pública, conta para todo mundo (sem senha, com código no e-mail), catálogo e contatos só para quem entrou, cadastro de anúncio em etapas e Minha conta. O frontend publicado segue esse protótipo. Cores, tipografia e fluxos estão em [`docs/09`](docs/09_identidade_visual_e_experiencia.md).

```bash
cd prototipo && python3 -m http.server 8000
```

Abra <http://localhost:8000> (ou use **Open with Live Server** no VS Code em `prototipo/index.html`). Rotas, dados de exemplo e decisões estão no [`README do protótipo`](prototipo/README.md).

---

## 📁 Estrutura do repositório

```text
.
├── frontend/            # Interface Preact + Vite
├── backend/             # API Hono + migrations do Supabase (supabase/)
├── shared/              # Regras de validação usadas pelo front e pela API
├── docs/                # Documentação do produto (01 a 09)
│   ├── original/        # Documento original do projeto no Dreamshaper (Faz o L.docx e .pdf)
│   ├── pesquisa/        # Respostas da pesquisa com quem usou o site (Google Forms)
│   └── apresentacoes/   # Pitch (Marp) e apresentação com as telas do sistema
├── prototipo/           # Protótipo em HTML, CSS e JS puro (referência de visual e fluxos)
└── compose.yaml         # Docker Compose: sobe frontend e backend com recarga automática
```

---

## 👥 Equipe

Os três integrantes respondem em conjunto pelo planejamento, pela documentação e pelo desenvolvimento:

- Jonathas Dantas Limeira
- Levi Aguiar de Castro Ferreira
- Thiago Leal Menezes
