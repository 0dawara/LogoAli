# 08 — Operação e Manutenção: Logo Ali

> **Equipe do Projeto:** Jonathas Dantas Limeira, Levi Aguiar de Castro Ferreira, Thiago Leal Menezes  
> **Base no Documento:** Seção 3 (*Definição do Projeto*) e Seção 8 (*Planejamento do Projeto*) do [`Faz o L.docx`](original/Faz%20o%20L.docx) / [`Faz o L.pdf`](original/Faz%20o%20L.pdf), com a arquitetura de [`06_arquitetura_e_modelo_de_dados.md`](06_arquitetura_e_modelo_de_dados.md)  
> **Disciplina:** Atividade de Extensão Presencial 2026.2 (UNIFOR / Dreamshaper)  

Guia para quem vai manter o Logo Ali no ar: onde estão as contas, como publicar, como moderar e o que fazer quando algo dá errado. Os detalhes de código estão em [`backend/README.md`](../backend/README.md) e [`frontend/README.md`](../frontend/README.md).

---

## 1. Contas e Serviços

| Serviço | O que guarda | Nome |
| :--- | :--- | :--- |
| **Cloudflare** (plano gratuito) | Os dois Workers do sistema | `logo-ali` (frontend) e `logo-ali-api` (backend) |
| **Supabase** (plano gratuito, região São Paulo) | Banco de dados e login por código | Projeto `logo-ali` |
| **Gmail da equipe** | Remetente dos e-mails com o código de acesso (SMTP do Supabase) | Conta dedicada ao projeto, com verificação em 2 etapas e **senha de app** |
| **GitHub** | Código e publicação automática | Repositório `0dawara/LogoAli` |

**Segredos.** Nunca vão para o Git.

| Onde | Segredo |
| :--- | :--- |
| Secrets do Worker `logo-ali-api` (Cloudflare) | `SUPABASE_URL`, `SUPABASE_CHAVE_PUBLICA`, `SUPABASE_CHAVE_SECRETA`, `SESSAO_SEGREDO` |
| `backend/.env` (cada máquina de desenvolvimento) | Os mesmos quatro valores. O arquivo está no `.gitignore` |
| Supabase → Auth → SMTP | Senha de app do Gmail |

O ambiente é **único**: não existe projeto de desenvolvimento. O `backend/.env` local aponta para o **mesmo** projeto Supabase da publicação. Por isso, mexa com cuidado nos dados quando estiver testando em casa e apague os usuários de teste ao terminar (seção 7).

---

## 2. Publicação (Deploy)

A cada **push na `main`**, o Cloudflare (Workers Builds) publica os dois Workers. Não há passo manual depois da configuração inicial.

| Worker | Pasta | Build | Deploy |
| :--- | :--- | :--- | :--- |
| `logo-ali-api` | `backend` | — | `npx wrangler deploy` |
| `logo-ali` | `frontend` | — | `npx wrangler deploy` |

**Primeira publicação** (um integrante, uma vez). O **backend vem antes do frontend**, porque o frontend se liga ao backend por *service binding* e exige que `logo-ali-api` já exista.

1. Aplicar a migration no Supabase (`npx supabase db push`, em `backend/`) e configurar o Auth (seção 3 do [`backend/README.md`](../backend/README.md)).
2. Em `backend/`: `npx wrangler login`, depois `npx wrangler secret put <NOME>` para cada um dos 4 segredos e `npm run deploy`.
3. No painel da Cloudflare, conectar o repositório aos dois Workers com os dados da tabela acima.
4. No Supabase, em **Auth → URL Configuration**, colocar como *Site URL* o endereço do frontend: `https://logo-ali.<subdominio>.workers.dev`.

**Atualização "conta para todo mundo" (versão 2, nov/2026).** Como o push na `main` publica sozinho, a ordem importa:

1. **Antes do push**, aplicar a migration nova no Supabase, em `backend/`: `npx supabase db push`. Ela cria a tabela `perfis` e dá um perfil a cada prestador que já existia. Antes disso, a API nova responderia erro 500 em `/api/eu` e no catálogo.
2. Fazer o push. Os dois Workers sobem juntos; o site antigo para de chamar o catálogo sem conta.
3. Conferir em produção: `/api/saude` responde `{"ok":true}`; `/api/catalogo` sem entrar responde 401; a landing abre; criar uma conta de teste, entrar no catálogo e excluir a conta em Minha conta.
4. Avisar os prestadores que já anunciavam: na próxima vez que entrarem, o site pede o bairro e o aceite dos novos termos.

**Teste sem tocar no banco.** Para testar o frontend sem usar o projeto Supabase de produção: em `backend/`, `npm run dev:local` (API de verdade com Supabase simulado, código sempre `123456`); em `frontend/`, `npm run dev`.

**Logs.** No painel da Cloudflare, abra o Worker `logo-ali-api` → **Observability**. Os erros 500 da API aparecem ali com a mensagem original.

---

## 3. Moderação

O anúncio é publicado **na hora**, sem aprovação prévia. A equipe age depois, se houver abuso.

| Quero... | Como fazer |
| :--- | :--- |
| **Ocultar um anúncio** | Supabase → Table Editor → `servicos` → trocar `status` para `BLOQUEADO`. Ele some do catálogo e do link público. Em "Minha conta", o dono vê "Ocultado pela equipe" e não consegue editar nem reativar |
| **Reexibir um anúncio** | Mesma tela, trocar `status` de volta para `ATIVO` |
| **Banir uma pessoa** | Supabase → Authentication → Users → apagar o usuário. O *cascade* remove o perfil, o prestador e todos os anúncios dele |

---

## 4. Pausa do Supabase

O plano gratuito do Supabase **pausa o projeto após 7 dias sem atividade**. O Worker `logo-ali-api` tem um **cron diário** (`0 12 * * *`) que faz uma consulta mínima ao banco e evita a pausa. Para conferir, abra o Worker `logo-ali-api` → **Settings → Trigger Events** e veja se o agendamento está listado.

Se o projeto pausar mesmo assim, abra o painel do Supabase e use **Restore project**. Os dados são mantidos.

---

## 5. Problemas Comuns

| Sintoma | Causa provável | O que fazer |
| :--- | :--- | :--- |
| O **código não chega** no e-mail | SMTP mal configurado, limite de 30 e-mails por hora atingido, ou e-mail na pasta de spam | Conferir o spam. No Supabase, revisar Auth → SMTP e o limite de envios. Ver os logs de Auth |
| "**Muitas tentativas**" ao pedir o código | O Supabase só envia 1 código a cada 60 segundos por e-mail | Esperar um minuto e pedir de novo |
| "**Código errado ou vencido**" | O código vale por 1 hora e só funciona uma vez | Pedir um novo código |
| O **site abre sem serviços** ou com erro | API ou banco fora do ar | Abrir `/api/saude` no endereço do site. Se não responder `{"ok":true}`, ver os logs do `logo-ali-api` e se o Supabase está pausado |
| "**Este WhatsApp já está em outro cadastro**" | O número é único: já existe um prestador com ele | A pessoa deve entrar com o e-mail usado no primeiro cadastro |
| Depois de entrar, o site pede **bairro e aceite dos termos** | Conta antiga (de antes da versão 2) ou que não terminou o cadastro: o perfil ainda não tem os termos aceitos | É esperado: basta preencher uma vez |
| "**Algo deu errado**" em tudo depois de publicar a versão 2 | A migration `perfis` não foi aplicada. Nos logs do `logo-ali-api` (Observability) aparece `PGRST205` (tabela não encontrada) | Rodar `npx supabase db push` em `backend/` (seção 2) |
| O `wrangler deploy` falha com secret faltando | Algum dos 4 segredos não foi cadastrado | Rodar `npx wrangler secret put <NOME>` |

---

## 6. Limites do Plano Gratuito

| Serviço | Limite | Folga para o projeto |
| :--- | :--- | :--- |
| Cloudflare Workers | 100 mil requisições por dia e 10 ms de CPU por requisição (a espera de rede não conta) | Muito acima da meta de 100 pessoas |
| Cloudflare Workers | 5 cron triggers por conta | Usamos 1 |
| Supabase | 500 MB de banco, pausa após 7 dias sem atividade | Cada anúncio ocupa menos de 1 KB |
| Gmail (SMTP) | Cerca de 500 e-mails por dia | O Supabase limita a 30 por hora |

Se o Gmail bloquear os envios, trocar por um SMTP gratuito como o Brevo (300 e-mails por dia, com remetente verificado), nas mesmas telas de SMTP do Supabase. Nada muda no código.

**Domínio próprio.** O site fica em `workers.dev`. Se a equipe ganhar um domínio, basta adicioná-lo no Worker `logo-ali` → Settings → Domains & Routes. Nada no código muda.

---

## 7. Limpeza dos Dados de Teste

Os testes usam o mesmo banco da publicação. Ao terminar, apague os usuários de teste em **Supabase → Authentication → Users**. O *cascade* remove os prestadores e os anúncios deles, e o catálogo volta a ficar só com os cadastros reais.

Dica para testar: use *aliases* de um mesmo Gmail (`fulano+teste1@gmail.com`, `fulano+teste2@gmail.com`). O Supabase trata cada um como um usuário diferente, e todos os códigos chegam na mesma caixa.

**Dados de demonstração.** Para apresentar o site com o catálogo cheio, em `backend/`: `npm run demo:criar` grava os prestadores e anúncios de exemplo do protótipo no banco real (`npm run demo:simular` mostra antes o que seria criado, sem gravar). Ao terminar, `npm run demo:remover` apaga só esses cadastros, sem tocar nos reais. Detalhes e a opção `--dono` em [`backend/README.md`](../backend/README.md#como-rodar).
