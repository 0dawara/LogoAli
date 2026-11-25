# Logo Ali — Plataforma de Divulgação e Conexão de Serviços Locais

> **UNIFOR — Universidade de Fortaleza**  
> **Atividade de Extensão Presencial — 2026.2 (Plataforma Dreamshaper)**  
> **Repositório:** Desenvolvimento para Plataformas Web / Projeto de Extensão  

---

## 📋 Visão Geral

O **Logo Ali** é uma plataforma web desenvolvida para conectar prestadores de serviços autônomos e pequenos profissionais locais a pessoas da comunidade que necessitam contratá-los. 

O projeto surge da constatação prática de que muitos trabalhadores informais dependem exclusivamente do "boca a boca" ou de postagens dispersas em redes sociais para conseguir clientes, enquanto os consumidores enfrentam dificuldades para encontrar profissionais próximos, confiáveis e com informações claras de contato.

A plataforma atua diretamente nos **Objetivos de Desenvolvimento Sustentável (ODS)** da ONU:
- **ODS 8:** Trabalho Digno e Crescimento Econômico
- **ODS 17:** Parcerias e Meios de Implementação

---

## 👥 Equipe do Projeto e Responsabilidade Compartilhada

Todos os 3 integrantes do projeto são conjuntamente responsáveis pelo planejamento, pela documentação e pelo desenvolvimento integral da plataforma **Logo Ali**:

| Integrante | Matrícula / E-mail Dreamshaper | Responsabilidade no Projeto |
| :--- | :--- | :--- |
| **Jonathas Dantas Limeira** | `77732.unifor-extensao-presencial-262+sso@dreamshaper.com` | Co-autor / Responsável Conjunto (Documentação, Gestão & Desenvolvimento Web) |
| **Levi Aguiar de Castro Ferreira** | `78391.unifor-extensao-presencial-262+sso@dreamshaper.com` | Co-autor / Responsável Conjunto (Documentação, Gestão & Desenvolvimento Web) |
| **Thiago Leal Menezes** | `89579.unifor-extensao-presencial-262+sso@dreamshaper.com` | Co-autor / Responsável Conjunto (Documentação, Gestão & Desenvolvimento Web) |

---

## 🗂️ Estrutura da Documentação (`docs/`)

Fonte oficial: [`Faz o L.docx`](Faz%20o%20L.docx) e [`Faz o L.pdf`](Faz%20o%20L.pdf) (projeto cadastrado no Dreamshaper com o nome original, *Faz o L*; os arquivos mantêm esse nome).

| Arquivo | Seção Base no Documento | Conteúdo Central | Responsáveis |
| :--- | :--- | :--- | :--- |
| [`01_visao_escopo_e_pm_canvas.md`](docs/01_visao_escopo_e_pm_canvas.md) | Seções 1, 3 e 4 | Definição da solução, enquadramento nos ODS 8 e 17, Matriz É / Não é / Faz / Não faz, Visão do Produto e quadro completo do **Project Model Canvas (PM Canvas)**. | Equipe Completa (Jonathas, Levi e Thiago) |
| [`02_metodologia_e_plano_de_execucao.md`](docs/02_metodologia_e_plano_de_execucao.md) | Seções 4 e 7 | Metodologia ágil e participativa em 5 passos (escuta rápida, sprints de duas semanas, feedback contínuo, validação em campo e devolutiva), cronograma de 5 sprints (05/10 a 18/12/2026), metas SMART (100 impactados) e gestão de riscos. | Equipe Completa (Jonathas, Levi e Thiago) |
| [`03_publico_alvo_e_analise_de_necessidades.md`](docs/03_publico_alvo_e_analise_de_necessidades.md) | Seções 5 e 6 | Categorias de beneficiários, meta de 100 pessoas impactadas, análise de dores e síntese das conversas de escuta comunitária. | Equipe Completa (Jonathas, Levi e Thiago) |
| [`04_personas_mapas_de_empatia_e_jtbd.md`](docs/04_personas_mapas_de_empatia_e_jtbd.md) | Seções 5 e 6 | Personas canônicas (*Prestador Autônomo* e *Contratante Local*), Mapas de Empatia completos (6 quadrantes) e Jobs To Be Done (Funcionais, Emocionais e Sociais). | Equipe Completa (Jonathas, Levi e Thiago) |
| [`05_requisitos_e_historias_de_usuario.md`](docs/05_requisitos_e_historias_de_usuario.md) | Seções 3 e 4 | Requisitos Funcionais (RF-01 a RF-08, sendo RF-08 pós-MVP), Requisitos Não-Funcionais (RNF-01 a RNF-05), regras de negócio e Histórias de Usuário com critérios BDD (*Given/When/Then*). | Equipe Completa (Jonathas, Levi e Thiago) |
| [`06_arquitetura_e_modelo_de_dados.md`](docs/06_arquitetura_e_modelo_de_dados.md) | Seções 3 e 4 | Arquitetura da aplicação web, modelo lógico de dados (Prestador, Categoria, Serviço), mapa de telas, fluxo de navegação e diretrizes frontend (HTML5/CSS3/JS). | Equipe Completa (Jonathas, Levi e Thiago) |
| [`07_plano_de_trabalho.md`](docs/07_plano_de_trabalho.md) | Seções 7 e 8 | Plano de trabalho com 10 componentes focados no desenvolvimento e em 4 contatos curtos com a comunidade, tarefas, responsáveis, datas (05/10 a 18/12/2026) e marcos de entrega. | Equipe Completa (Jonathas, Levi e Thiago) |
| [`08_operacao_e_manutencao.md`](docs/08_operacao_e_manutencao.md) | Seções 3 e 8 | Contas e serviços (Cloudflare, Supabase, Gmail), publicação, moderação de anúncios, pausa do Supabase, problemas comuns, limites do plano gratuito e limpeza de dados de teste. | Equipe Completa (Jonathas, Levi e Thiago) |
| [`pitch.md`](docs/pitch/pitch.md) | — | Pitch de 5 min (slides Marp + roteiro nas notas) | Equipe Completa (Jonathas, Levi e Thiago) |

---

## 💻 Sistema (frontend + backend)

O sistema real publica os anúncios para todo mundo e permite que o prestador entre com um **código de 6 números enviado ao e-mail** (sem senha) para editar, pausar e excluir os próprios anúncios (RF-08). O visual e os textos vêm do protótipo.

```mermaid
flowchart LR
  N[Navegador] --> F["Worker logo-ali<br/>(arquivos do front)"]
  F -- "/api/* via service binding" --> A["Worker logo-ali-api<br/>(Hono)"]
  A --> S[("Supabase<br/>Postgres + Auth")]
```

- **Frontend:** Preact + Vite, em [`frontend/`](frontend/README.md).
- **Backend:** API em Hono no Cloudflare Workers, em [`backend/`](backend/README.md). Só ela acessa o banco, que é fechado por RLS.
- **Operação:** contas, publicação, moderação e problemas comuns em [`docs/08_operacao_e_manutencao.md`](docs/08_operacao_e_manutencao.md).

### Início rápido com Docker

1. Abra o Docker Desktop.
2. Copie o modelo de variáveis e preencha com os dados do projeto Supabase (a tabela de onde tirar cada valor está em [`backend/README.md`](backend/README.md)):
   ```bash
   cp backend/.env.exemplo backend/.env
   ```
3. Na raiz do repositório:
   ```bash
   docker compose up --build --watch
   ```
4. Abra <http://localhost:5173>. A API responde em <http://localhost:8787>, e o front a acessa pelo caminho `/api`.

O ambiente é único: o desenvolvimento local fala com o **mesmo** projeto Supabase da publicação. Também dá para rodar cada projeto sem Docker (instruções nos READMEs de `frontend/` e `backend/`).

---

## 💻 Protótipo Web (`prototipo/`)

Protótipo navegável das três telas definidas em [`docs/06_arquitetura_e_modelo_de_dados.md`](docs/06_arquitetura_e_modelo_de_dados.md), construído em HTML5, CSS3 e JavaScript puro (RNF-04), sem dependências externas. Os cadastros criados no formulário são persistidos localmente via `localStorage` e a interface utiliza a fonte variável Archivo (SIL OFL).

### Como executar

- **Terminal:** `cd prototipo && python3 -m http.server 8000` e acesse <http://localhost:8000>
- **VS Code:** clique com o botão direito em `prototipo/index.html` e escolha **Open with Live Server**

### Telas e rotas

| Rota | Tela | Requisitos |
| :--- | :--- | :--- |
| `#inicio` (ou sem hash) | Home e catálogo: busca por texto, chips de categoria, filtro por bairro, cards com botão de WhatsApp | RF-04, RF-05, US-02 |
| `#servico-<id>` | Detalhe: descrição, bairros atendidos, WhatsApp, ligar e copiar link do anúncio | RF-06, RF-07, US-03 |
| `#anunciar` | Cadastro em uma página, com prévia ao vivo do card, máscara de telefone, validação e aviso de LGPD | RF-01, RF-02, RF-03, RNF-05, US-01 |

Para detalhes de arquitetura local, dados de exemplo e decisões do protótipo, consulte [`prototipo/README.md`](prototipo/README.md).

---

## 📁 Estrutura do Repositório

```text
.
├── Faz o L.docx             # Documento original do projeto (Dreamshaper)
├── Faz o L.pdf              # Versão em PDF do documento original
├── docs/                    # Documentação técnica e de produto (01 a 08)
│   └── pitch/               # Slides Marp, temas e exportações (PDF/PPTX)
├── frontend/                # Preact + Vite (interface). Ver frontend/README.md
├── backend/                 # API Hono + Supabase (migrations em supabase/). Ver backend/README.md
├── shared/                  # Regras de validação usadas pelo front e pela API
├── compose.yaml             # Docker Compose: sobe frontend e backend com recarga automática
├── prototipo/               # Protótipo web responsivo (HTML, CSS e JS puro), entregável histórico
└── README.md                # Visão geral e guia do repositório
```

---

## 🎯 Metas de Execução

1. **Documentação e Discovery:** Especificação completa de requisitos e alinhamento comunitário.
2. **Protótipo e Feedback:** Wireframes validados com a comunidade antes da codificação — protótipo navegável disponível em `prototipo/`.
3. **Desenvolvimento Web:** Construção da aplicação com Preact (front), Hono no Cloudflare Workers (API) e Supabase (banco e login), publicada em `workers.dev`.
4. **Validação em Campo:** Teste com prestadores autônomos locais, medição do impacto comunitário (meta: 100 pessoas) e devolutiva com apresentação do site publicado.
