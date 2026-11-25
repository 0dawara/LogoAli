/*
 * Anunciar em etapas curtas (uma ideia por tela, pensando no celular).
 * Só para quem entrou; bairro, cidade e nome já vêm da conta.
 *   #anunciar           O que você faz?       título, categoria, descrição
 *   #anunciar/local     Onde você atende?     bairro, cidade, bairros atendidos
 *   #anunciar/contato   Como te chamam?       nome completo, apelido, WhatsApp
 *   #anunciar/revisar   Confira e publique    prévia, resumo, aviso de LGPD
 * Quem já anuncia pula "Como te chamam?" e o aviso de LGPD (já aceitou antes).
 * O rascunho fica no sessionStorage: recarregar a página não perde nada.
 */
import { categoria, criarServico, eu, prestadorDe, salvarPrestador, servico, whatsappEmUso } from "../dados.js";
import { htmlCard, htmlVoltar, ICONE, mostrarAviso, mostrarErros } from "../ui.js";
import {
  esc, formatarTelefone, LIMITE_SERVICOS, linkCompartilhar, MENSAGENS, nomeExibido, soDigitos, validar
} from "../util.js";
import {
  campoBairros, campoCategoria, campoDescricao, campoMostrarEmail,
  camposBase, camposPessoa, campoTitulo, ligar, regiaoDe
} from "./campos.js";

const CHAVE_RASCUNHO = "logoali:rascunho";
const VAZIO = {
  titulo: "", categoria_id: "", descricao: "",
  cidade: "", bairro_base: "", bairros: [],
  nome_completo: "", nome_comercial: "", whatsapp: "", mostrar_email: false,
  lgpd: false
};

let rascunho = lerRascunho();

function lerRascunho() {
  try {
    const d = JSON.parse(sessionStorage.getItem(CHAVE_RASCUNHO) || "null");
    if (d && typeof d === "object") return { ...VAZIO, ...d };
  } catch (e) { /* sem armazenamento */ }
  return { ...VAZIO, bairros: [] };
}
function guardarRascunho() {
  try { sessionStorage.setItem(CHAVE_RASCUNHO, JSON.stringify(rascunho)); } catch (e) { /* sem armazenamento */ }
}
export function descartarRascunho() {
  rascunho = { ...VAZIO, bairros: [] };
  try { sessionStorage.removeItem(CHAVE_RASCUNHO); } catch (e) { /* sem armazenamento */ }
}

// Começa o rascunho com o que a conta já sabe.
function preencherDaConta({ conta }) {
  if (!rascunho.bairro_base && conta.bairro) rascunho.bairro_base = conta.bairro;
  if (!rascunho.cidade) rascunho.cidade = conta.cidade || "Fortaleza";
  if (!rascunho.nome_completo && conta.nome) rascunho.nome_completo = conta.nome;
}

function etapas(sessao) {
  const comPerfil = !!sessao.prestador;
  const lista = [
    { id: "servico", titulo: "O que você faz?", lead: "É grátis e leva uns 3 minutos.", campos: ["titulo", "categoria_id", "descricao"] },
    {
      id: "local", titulo: "Onde você atende?", lead: "Quem buscar por esses bairros vai te encontrar.",
      campos: comPerfil ? ["regiao_atendimento"] : ["bairro_base", "cidade", "regiao_atendimento"]
    }
  ];
  if (!comPerfil) {
    lista.push({
      id: "contato", titulo: "Como te chamam?", lead: "É por aqui que os clientes vão falar com você.",
      campos: ["nome_completo", "nome_comercial", "whatsapp"]
    });
  }
  lista.push({
    id: "revisar", titulo: "Confira e publique", lead: "Veja como vai ficar. Se algo estiver errado, é só alterar.",
    campos: comPerfil ? [] : ["lgpd"]
  });
  return lista;
}

const valores = () => ({ ...rascunho, regiao_atendimento: regiaoDe(rascunho) });

function errosDaEtapa(etapa) {
  const erros = validar(valores(), etapa.campos);
  if (etapa.campos.includes("whatsapp") && !erros.whatsapp && whatsappEmUso(rascunho.whatsapp)) {
    erros.whatsapp = MENSAGENS.whatsapp_em_uso;
  }
  return erros;
}

export function renderCadastro(sub) {
  const app = document.getElementById("app");
  const sessao = eu();

  if (sessao.servicos.length >= LIMITE_SERVICOS) {
    app.innerHTML = `
      <div class="container pagina">
        ${htmlVoltar("#conta", "Minha conta")}
        <div class="vazio mt">
          <h1>Você chegou ao limite</h1>
          <p>${MENSAGENS.limite}</p>
          <div class="acoes"><a class="btn btn-primario" href="#conta">Ver meus anúncios</a></div>
        </div>
      </div>`;
    return "Limite de anúncios | Logo Ali";
  }

  preencherDaConta(sessao);
  const lista = etapas(sessao);
  let i = Math.max(0, lista.findIndex((e) => e.id === sub));
  // Não deixa pular etapa: volta para a primeira que ainda tem erro.
  const pendente = lista.slice(0, i).findIndex((e) => Object.keys(errosDaEtapa(e)).length);
  if (pendente !== -1) i = pendente;
  const etapa = lista[i];
  const hashCerto = i === 0 ? "#anunciar" : `#anunciar/${etapa.id}`;
  if (location.hash !== hashCerto && !(i === 0 && location.hash === "#anunciar/servico")) history.replaceState(null, "", hashCerto);

  const anterior = i === 0 ? "#servicos" : i === 1 ? "#anunciar" : `#anunciar/${lista[i - 1].id}`;
  const ultima = etapa.id === "revisar";
  const botao = ultima ? "Publicar anúncio" : `Continuar ${ICONE.seta}`;

  app.innerHTML = `
    <div class="container pagina">
      ${htmlVoltar(anterior, i === 0 ? "Serviços" : "Voltar")}
      <header>
        ${htmlEtapas(i, lista.length)}
        <h1 class="titulo-pagina">${etapa.titulo}</h1>
        <p class="lead">${etapa.lead}</p>
      </header>

      <div class="form-layout">
        <form id="form-etapa" novalidate>
          <div class="form-corpo">${corpo(etapa.id, sessao)}</div>
          <div class="form-nav">
            <button class="btn btn-primario btn-grande" type="submit">${botao}</button>
          </div>
        </form>
        <aside class="previa" aria-label="Prévia do anúncio">
          <h2 class="previa-titulo">Assim seu anúncio vai aparecer</h2>
          <div id="previa"></div>
        </aside>
      </div>
    </div>`;

  const form = document.getElementById("form-etapa");
  const ligacao = ligar(form, rascunho, () => { guardarRascunho(); atualizarPrevia(sessao); });
  atualizarPrevia(sessao);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    ligacao.adicionarPendente();
    const erros = errosDaEtapa(etapa);
    if (mostrarErros(erros, etapa.campos)) return;
    guardarRascunho();
    if (ultima) publicar();
    else location.hash = `#anunciar/${lista[i + 1].id}`;
  });

  return `${etapa.titulo} | Anunciar | Logo Ali`;
}

function htmlEtapas(i, total) {
  return `
    <div class="etapas">
      <p class="etapas-texto">Passo ${i + 1} de ${total}</p>
      <div class="etapas-barra" aria-hidden="true">${Array.from({ length: total }, (_, k) => `<span class="${k <= i ? "feita" : ""}"></span>`).join("")}</div>
    </div>`;
}

function corpo(id, sessao) {
  const v = rascunho;
  switch (id) {
    case "servico":
      return campoTitulo(v) + campoCategoria(v) + campoDescricao(v);
    case "local":
      return sessao.prestador
        ? campoBairros(v, { comLista: true })
        : camposBase(v) + campoBairros(v);
    case "contato":
      return camposPessoa(v) + campoMostrarEmail(v);
    case "revisar":
      return htmlRevisar(sessao);
  }
  return "";
}

function htmlRevisar(sessao) {
  const v = rascunho;
  const p = sessao.prestador;
  const cat = categoria(v.categoria_id);
  const contato = p
    ? `${esc(nomeExibido(p))} · ${esc(formatarTelefone(p.whatsapp))}`
    : `${esc(v.nome_comercial || v.nome_completo)} · ${esc(formatarTelefone(v.whatsapp))}${v.mostrar_email ? `<br>${esc(sessao.email)}` : ""}`;
  return `
    <div class="previa-mobile">${htmlCard(servicoDaPrevia(), prestadorDaPrevia(sessao), { previa: true })}</div>
    <dl class="resumo">
      <div>
        <dt>Serviço</dt>
        <dd>${esc(v.titulo)} · ${esc(cat.nome)}</dd>
        <a href="#anunciar">Alterar</a>
      </div>
      <div>
        <dt>Atende em</dt>
        <dd>${esc(regiaoDe(v))}</dd>
        <a href="#anunciar/local">Alterar</a>
      </div>
      <div>
        <dt>${p ? "Publicando como" : "Contato"}</dt>
        <dd>${contato}</dd>
        <a href="${p ? "#conta/dados" : "#anunciar/contato"}">${p ? "Editar dados" : "Alterar"}</a>
      </div>
    </dl>
    ${p ? "" : `
      <div class="campo" id="campo-lgpd">
        <label class="marcar caixa-lgpd">
          <input type="checkbox" id="lgpd" name="lgpd" aria-describedby="erro-lgpd" ${v.lgpd ? "checked" : ""}>
          <span>Entendo que meu nome, bairro e WhatsApp vão ficar visíveis para quem tem conta no Logo Ali, para que possam me contratar.</span>
        </label>
        <span class="erro-msg" id="erro-lgpd">${ICONE.alerta}<span></span></span>
      </div>`}`;
}

function servicoDaPrevia() {
  return { titulo: rascunho.titulo.trim(), categoria_id: rascunho.categoria_id, regiao_atendimento: regiaoDe(rascunho) };
}
function prestadorDaPrevia(sessao) {
  return sessao.prestador || {
    nome_completo: rascunho.nome_completo.trim(),
    nome_comercial: rascunho.nome_comercial.trim(),
    bairro_base: rascunho.bairro_base.trim(),
    whatsapp: soDigitos(rascunho.whatsapp)
  };
}
function atualizarPrevia(sessao) {
  const alvo = document.getElementById("previa");
  if (alvo) alvo.innerHTML = htmlCard(servicoDaPrevia(), prestadorDaPrevia(sessao), { previa: true });
}

// ---------- Publicar ----------

function publicar() {
  const sessao = eu();
  const v = rascunho;
  if (!sessao.prestador) {
    salvarPrestador({
      nome_completo: v.nome_completo.trim(),
      nome_comercial: v.nome_comercial.trim(),
      cidade: v.cidade.trim(),
      bairro_base: v.bairro_base.trim(),
      whatsapp: soDigitos(v.whatsapp),
      mostrar_email: !!v.mostrar_email,
      aceite_lgpd: new Date().toISOString()
    });
  }
  const r = criarServico({
    titulo: v.titulo.trim(),
    categoria_id: v.categoria_id,
    descricao: v.descricao.trim(),
    regiao_atendimento: regiaoDe(v)
  });
  if (r.erro) { mostrarAviso(MENSAGENS.limite); location.hash = "#conta"; return; }
  descartarRascunho();
  location.hash = `#publicado-${r.servico.id}`;
  if (!r.salvou) mostrarAviso("Publicado só nesta visita: este navegador não deixou salvar.");
}

// ---------- Tela de sucesso ----------

export function renderPublicado(id) {
  const s = servico(id);
  const p = s && prestadorDe(s);
  if (!s || !p) { location.replace("#servicos"); return null; }
  const url = `${location.origin}${location.pathname}#servico-${s.id}`;
  const texto = `Agora estou no Logo Ali! ${s.titulo}. Me chama por lá: ${url}`;

  document.getElementById("app").innerHTML = `
    <div class="container pagina">
      <div class="sucesso">
        <div class="sucesso-cab">
          <span class="selo" aria-hidden="true">${ICONE.check}</span>
          <h1 class="titulo-pagina">Seu anúncio está no ar</h1>
          <p class="lead">Agora é divulgar: mande o link nos grupos do bairro. Quem abrir vê o anúncio e cria a conta em 1 minuto para te chamar.</p>
        </div>
        ${htmlCard(s, p)}
        <div class="acoes">
          <a class="btn btn-zap btn-grande" href="${linkCompartilhar(texto)}" target="_blank" rel="noopener">${ICONE.conversa} Enviar no WhatsApp</a>
          <button class="btn btn-secundario btn-grande" type="button" id="copiar">${ICONE.link} Copiar link</button>
        </div>
        <p class="links-linha"><a href="#conta">Ir para Minha conta</a><span aria-hidden="true">·</span><a href="#anunciar">Anunciar outro serviço</a></p>
      </div>
    </div>`;

  document.getElementById("copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(url);
      mostrarAviso("Link copiado. Agora é só colar no grupo.");
    } catch (e) {
      mostrarAviso("Não deu para copiar. Abra o anúncio e copie o endereço.");
    }
  });
  return "Anúncio publicado | Logo Ali";
}
