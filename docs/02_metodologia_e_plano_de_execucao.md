# 02 — Metodologia e Plano de Execução: Logo Ali

> **Equipe do Projeto:** Jonathas Dantas Limeira, Levi Aguiar de Castro Ferreira, Thiago Leal Menezes  
> **Base no Documento:** Seção 4 (*Objetivos e Resultados Esperados*) e Seção 7 (*Metodologia*) do [`Faz o L.docx`](original/Faz%20o%20L.docx) / [`Faz o L.pdf`](original/Faz%20o%20L.pdf)  
> **Disciplina:** Atividade de Extensão Presencial 2026.2 (UNIFOR / Dreamshaper)  

---

## 1. Abordagem Metodológica Geral

A metodologia do projeto **Logo Ali** articula os princípios da **Extensão Universitária** (interação dialógica com a sociedade, impacto na formação do estudante e transformação social) com as boas práticas da **Engenharia de Software Ágil**, assegurando que a plataforma atenda com precisão às necessidades concretas da comunidade.

Metodologia ágil e participativa, com foco em entregar um site funcional validado pela comunidade.

---

## 2. Os Cinco Passos da Metodologia

```
[ Passo 1 ]                  [ Passo 2 ]                  [ Passo 3 ]                  [ Passo 4 ]                  [ Passo 5 ]
Escuta Rápida            ──> Sprints Quinzenais       ──> Feedback Contínuo        ──> Validação em Campo       ──> Devolutiva
```

### Passo 1: Escuta rápida
* Conversas curtas com prestadores autônomos e pessoas que contratam serviços.
* Levantamento de como essas pessoas conseguem clientes hoje (indicação, WhatsApp, redes sociais).
* Definição das categorias iniciais (mínimo de 5) e das prioridades do catálogo.
* **Componente no plano de trabalho:** C2 (12/10 a 20/10).

### Passo 2: Desenvolvimento em sprints de duas semanas
* Entregas funcionais incrementais: catálogo, busca, cadastro e contato via WhatsApp.
* Construção em HTML5 semântico, CSS3 responsivo (*mobile-first*) e JavaScript.
* Divisão de tarefas entre os membros da equipe e retrospectiva ao fim de cada sprint.
* **Componente no plano de trabalho:** C5 (E1 em 30/10, E2 em 13/11, E3 em 27/11).

### Passo 3: Feedback contínuo
* Protótipo (wireframes) apresentado a membros da comunidade antes da codificação das telas.
* **Componentes no plano de trabalho:** C3 (12/10 a 30/10) e C4 (28/10 a 30/10).

### Passo 4: Validação em campo
* Sessão de cadastro assistido com prestadores e teste de busca por clientes, medindo tempo e dificuldades.
* Metas: cadastro em menos de 3 minutos; da Home ao WhatsApp em no máximo 3 cliques.
* **Componente no plano de trabalho:** C6 (02/12).

### Passo 5: Devolutiva
* Apresentação do site publicado aos participantes, com avaliação em formulário curto.
* Fechamento da meta de 100 pessoas impactadas.
* Relatório final e submissão no Dreamshaper.
* **Componentes no plano de trabalho:** C9 (10/12 e 11/12) e C10 (até 17/12).

---

## 3. Cronograma de Desenvolvimento Ágil (Sprints Quinzenais)

| Período | Sprint | Foco e Entregáveis |
| :--- | :--- | :--- |
| **Semanas 1–2 (05/10 a 16/10)** | **Sprint 1: Planejamento e escuta** | Plano de trabalho, Kanban, escuta rápida (C2), wireframes da Home e do Catálogo. |
| **Semanas 3–4 (19/10 a 30/10)** | **Sprint 2: Protótipo e E1** | Wireframes restantes, guia de estilo, feedback do protótipo (C4) e **E1: Home e Catálogo** com dados em JSON. |
| **Semanas 5–6 (02/11 a 13/11)** | **Sprint 3: Busca e contato** | **E2:** busca textual, filtros por categoria e localização, página do prestador e link do WhatsApp. |
| **Semanas 7–8 (16/11 a 27/11)** | **Sprint 4: Cadastro completo** | **E3:** validação do formulário, persistência e testes de aceite BDD; início da divulgação (C8). |
| **Semanas 9–10 (30/11 a 11/12)** | **Sprint 5: Validação, publicação e devolutiva** | Validação em campo (02/12), correções, Lighthouse, publicação (09/12) e apresentação final (10/12). |
| **Semana 11 (14/12 a 18/12)** | **Margem** | Relatório final e submissão no Dreamshaper (até 17/12). |

Detalhamento de tarefas, responsáveis e datas em [`07_plano_de_trabalho.md`](07_plano_de_trabalho.md).

---

## 4. Metas SMART e Indicadores de Sucesso (KPIs)

| Meta SMART | Indicador / Métrica | Meta Numérica |
| :--- | :--- | :--- |
| **Impacto Comunitário** | Total de pessoas impactadas (prestadores cadastrados + contratantes ativos). | ≥ 100 pessoas |
| **Cobertura de Categorias** | Diversidade de áreas de atuação cadastradas no catálogo. | ≥ 5 categorias |
| **Usabilidade do Cadastro** | Tempo médio gasto pelo prestador para cadastrar seu serviço. | < 3 minutos |
| **Agilidade de Contato** | Número de cliques necessários da Home até a abertura do WhatsApp do profissional. | ≤ 3 cliques |
| **Desempenho Mobile** | Pontuação no Google Lighthouse (Performance e Acessibilidade). | ≥ 85 pontos |

---

## 5. Matriz de Gestão de Riscos

| Risco Mapeado | Severidade | Medida Preventiva / Mitigação |
| :--- | :--- | :--- |
| **Resistência digital do prestador autônomo** | Alta | Realização de sessões de cadastro presencial assistido pela equipe, simplificando os campos ao essencial. |
| **Dificuldade de atingir a meta de 100 pessoas** | Média | Ações de divulgação junto a redes comunitárias, comércios do bairro e canais da UNIFOR. |
| **Incompatibilidade em navegadores antigos** | Média | Utilização de HTML5/CSS3 padrão sem dependências pesadas de bibliotecas de terceiros. |
| **Perda ou indisponibilidade dos dados (Supabase gratuito pausa por inatividade)** | Média | Os cadastros ficam no Supabase, não no navegador. Um cron diário na API mantém o projeto ativo, e o procedimento de restauração está em [`08_operacao_e_manutencao.md`](08_operacao_e_manutencao.md). |
