# Protótipo web responsivo: Logo Ali

Protótipo navegável das três telas definidas em [`docs/06`](../docs/06_arquitetura_e_modelo_de_dados.md), feito só com HTML5, CSS3 e JavaScript puro (RNF-04), sem bibliotecas.

## Como abrir

O jeito recomendado é servir a pasta (assim a fonte carrega):

- **VS Code:** clique com o botão direito em `prototipo/index.html` e escolha **Open with Live Server**.
- **Terminal:** `cd prototipo && python3 -m http.server 8000`, depois abra <http://localhost:8000>.

Abrir o `index.html` direto com dois cliques também funciona, mas o navegador bloqueia a fonte local e usa a fonte do sistema.

## Telas e rotas

| Rota | Tela | Requisitos |
| :--- | :--- | :--- |
| `#inicio` (ou sem hash) | Home e catálogo: busca por texto, chips de categoria, filtro por bairro, cards com botão de WhatsApp | RF-04, RF-05, US-02 |
| `#servico-<id>` | Detalhe: descrição, bairros atendidos, WhatsApp, ligar e copiar link do anúncio | RF-06, RF-07, US-03 |
| `#anunciar` | Cadastro em uma página, com prévia ao vivo do card, máscara de telefone, validação e aviso de LGPD | RF-01, RF-02, RF-03, RNF-05, US-01 |

Da Home ao WhatsApp é **1 clique** pelo card, ou 2 passando pelo detalhe (a meta do doc 06 é de até 3).

## Estrutura

```
prototipo/
├── index.html          # casca: topo, <main id="app">, rodapé
├── css/estilos.css     # mobile-first, variáveis CSS, Grid/Flexbox, modo escuro automático
├── js/dados.js         # dados de exemplo (Categoria, Prestador, Serviço) no modelo do doc 06
├── js/app.js           # roteador por hash, filtros, card, detalhe, formulário e localStorage
└── fontes/             # Archivo variável (licença SIL OFL, ver OFL-Archivo.txt)
```

## Decisões do protótipo

- **Dados:** 15 serviços e 13 prestadores fictícios de bairros de Fortaleza, em 12 categorias. Os números de WhatsApp são fictícios (`85 9 0000-01xx`).
- **Persistência:** o cadastro é salvo no `localStorage` (chave `logoali:cadastros:v1`) e aparece no catálogo **só no navegador de quem cadastrou**. A página do anúncio avisa isso. É a limitação da opção (a) da decisão pendente em `docs/07` §6. Cadastros feitos antes da troca de nome (chave `fazol:cadastros:v1`) são migrados sozinhos na primeira visita. Para limpar, rode `localStorage.removeItem("logoali:cadastros:v1")` no console.
- **Filtro por bairro:** considera o bairro base do prestador **e** os bairros da região de atendimento.
- **Validação (RN-02, RN-03):** WhatsApp com DDD + 9 dígitos começando com 9. A mensagem de erro é a do cenário BDD da US-01.
- **Acessibilidade (RNF-03):** alvos de toque de 48px, rótulos em todos os campos, erros ligados por `aria-describedby`, contagem de resultados em `aria-live`, foco visível, link "Pular para o conteúdo" e respeito a `prefers-reduced-motion`.
- **Visual:** verde do pitch (`#1B5E20`) com amarelo de letreiro (`#FFC928`); títulos em Archivo condensada, no estilo das placas de serviço pintadas à mão. O modo escuro acompanha o sistema.

## Próximos passos sugeridos

1. Mostrar o protótipo para pessoas da comunidade (componente C4 do plano) e anotar onde elas travam.
2. Decidir entre `localStorage` e Firebase/Supabase antes de E3.
3. Gestão de anúncios (RF-08) se sobrar tempo depois de E3.
