import { categoria } from "./dados.js";
import { esc, iniciais, linkWhatsApp, listaBairros, nomeExibido, normalizar } from "./util.js";

// Um conjunto, um traço: viewBox 24, stroke 1.75, cor do texto ao redor (ícones lucide, licença ISC).
const svg = (d, extra = "") =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

export const ICONE = {
  busca: svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
  buscaVazia: svg('<path d="m13.5 8.5-5 5"/><path d="m8.5 8.5 5 5"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
  pino: svg('<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'),
  conversa: svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
  telefone: svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'),
  link: svg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'),
  email: svg('<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
  voltar: svg('<path d="m15 18-6-6 6-6"/>'),
  seta: svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
  alerta: svg('<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>'),
  check: svg('<path d="M20 6 9 17l-5-5"/>', 'stroke-width="2.5"'),
  mais: svg('<path d="M5 12h14"/><path d="M12 5v14"/>'),
  fechar: svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', 'stroke-width="2.25"'),
  sair: svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>'),
  editar: svg('<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>'),
  pausar: svg('<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>'),
  retomar: svg('<path d="M6 3l14 9-14 9V3z"/>'),
  lixo: svg('<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>'),
  ver: svg('<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>'),
  escudo: svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'),
  cadeado: svg('<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'),
  carteira: svg('<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>'),
  pessoaOk: svg('<path d="m16 11 2 2 4-4"/><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>'),
  megafone: svg('<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'),
  lua: svg('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  sol: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>')
};

// ---------- Tema claro / escuro ----------
// Segue o aparelho até a pessoa tocar no botão; a escolha fica guardada neste navegador.

const CHAVE_TEMA = "logoali:tema";
const sistemaEscuro = matchMedia("(prefers-color-scheme: dark)");
export const temaAtual = () => document.documentElement.dataset.tema || (sistemaEscuro.matches ? "escuro" : "claro");

// O botão diz o que liga: "Tema escuro", pressionado quando o escuro está ativo.
export const htmlBotaoTema = () => {
  const escuro = temaAtual() === "escuro";
  return `<button class="btn btn-texto btn-pequeno botao-tema" type="button" aria-pressed="${escuro}" aria-label="Tema escuro" title="${escuro ? "Usar tema claro" : "Usar tema escuro"}">${escuro ? ICONE.sol : ICONE.lua}</button>`;
};

function atualizarBotoesTema() {
  const escuro = temaAtual() === "escuro";
  document.querySelectorAll(".botao-tema").forEach((b) => {
    b.setAttribute("aria-pressed", String(escuro));
    b.title = escuro ? "Usar tema claro" : "Usar tema escuro";
    b.innerHTML = escuro ? ICONE.sol : ICONE.lua;
  });
  const fundo = getComputedStyle(document.documentElement).getPropertyValue("--fundo").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", fundo);
}

document.addEventListener("click", (e) => {
  if (!e.target.closest(".botao-tema")) return;
  const novo = temaAtual() === "escuro" ? "claro" : "escuro";
  document.documentElement.dataset.tema = novo;
  try { localStorage.setItem(CHAVE_TEMA, novo); } catch (erro) { /* sem armazenamento: vale só nesta visita */ }
  atualizarBotoesTema();
});
sistemaEscuro.addEventListener("change", atualizarBotoesTema);
if (document.readyState === "complete") atualizarBotoesTema();
else window.addEventListener("load", atualizarBotoesTema, { once: true });

// Chave: id da categoria. Categoria nova ou desconhecida cai na chave inglesa.
const CATEGORIAS = {
  eletrica: '<path d="M15.914 4a1.5 1.5 0 00-2.474-1.561l-9 9A1.5 1.5 0 005.5 14h4.002a.5.5 0 01.471.666L8.086 20a1.5 1.5 0 002.475 1.56l9-9A1.5 1.5 0 0018.5 10h-3.997a.5.5 0 01-.472-.667z"/>',
  hidraulica: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  reformas: '<path d="m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/>',
  refrigeracao: '<path d="m10 20-1.25-2.5L6 18"/><path d="M10 4 8.75 6.5 6 6"/><path d="m14 20 1.25-2.5L18 18"/><path d="m14 4 1.25 2.5L18 6"/><path d="m17 21-3-6h-4"/><path d="m17 3-3 6 1.5 3"/><path d="M2 12h6.5L10 9"/><path d="m20 10-1.5 2 1.5 2"/><path d="M22 12h-6.5L14 15"/><path d="m4 10 1.5 2L4 14"/><path d="m7 21 3-6-1.5-3"/><path d="m7 3 3 6h4"/>',
  limpeza: '<path d="m12 19 8-3"/><path d="M14 6h-2"/><path d="M18 8.172V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v3.172"/><path d="m20 11-8 3"/><path d="M20 20a2 2 0 01-2 2h-4a2 2 0 01-2-2v-9a3 3 0 013-3h2a3 3 0 013 3z"/><path d="M4 10h.01"/><path d="M4 2h.01"/><path d="M4 6h.01"/><path d="M8 4h.01"/><path d="M8 8h.01"/>',
  beleza: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
  costura: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
  alimentacao: '<path d="M11.248 3c.273.1.808.53.747 1.36-.05.83-.938 1.2-.989 2.02-.06.78.333 1.24.727 1.62"/><path d="M16.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.725 1.62"/><path d="M19.5 12 22 6"/><path d="M4 12a1 1 0 00-.99 1.133A9 9 0 0012 21a9 9 0 008.99-7.867A1 1 0 0020 12z"/><path d="M6.252 3c.268.1.794.53.745 1.36-.06.83-.923 1.2-.993 2.02-.05.78.338 1.24.735 1.62"/><path d="M7 21h10"/>',
  aulas: '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z"/>',
  informatica: '<path d="M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z"/><path d="M20.054 15.987H3.946"/>',
  fretes: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  jardinagem: '<path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"/><path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"/><path d="M5 21h14"/>',
  outros: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z"/>'
};
export const iconeCategoria = (id) => svg(CATEGORIAS[id] || CATEGORIAS.outros);

export const etiqueta = (catId) => {
  const c = categoria(catId);
  return `<span class="etiqueta">${iconeCategoria(c.id)}${esc(c.nome)}</span>`;
};

// "Messejana e mais 3 bairros": o bairro do prestador vem primeiro.
export function resumoOnde(s, p) {
  const vistos = new Set();
  const todos = [p.bairro_base, ...listaBairros(s.regiao_atendimento)]
    .filter((b) => b && !vistos.has(normalizar(b)) && vistos.add(normalizar(b)));
  if (!todos.length) return "Seu bairro";
  const resto = todos.length - 1;
  return `${todos[0]}${resto ? ` e mais ${resto} ${resto === 1 ? "bairro" : "bairros"}` : ""}`;
}

export function htmlCard(s, p, { previa = false } = {}) {
  const nome = nomeExibido(p) || "Seu nome";
  const titulo = s.titulo || "O que você faz";
  return `
    <article class="card${previa ? " card-previa" : ""}" ${previa ? 'aria-hidden="true"' : ""}>
      ${s.categoria_id ? etiqueta(s.categoria_id) : '<span class="etiqueta">Categoria</span>'}
      <h3 class="card-titulo">${previa ? esc(titulo) : `<a href="#servico-${esc(s.id)}">${esc(titulo)}</a>`}</h3>
      <p class="card-onde">${ICONE.pino}<span>${esc(resumoOnde(s, p))}</span></p>
      <div class="card-rodape">
        <span class="pessoa-mini"><span class="avatar" aria-hidden="true">${esc(iniciais(p.nome_completo || nome))}</span><span>${esc(nome)}</span></span>
        ${previa
          ? `<span class="btn btn-zap-suave btn-pequeno">${ICONE.conversa} WhatsApp</span>`
          : `<a class="btn btn-zap-suave btn-pequeno" href="${linkWhatsApp(s, p)}" target="_blank" rel="noopener" aria-label="Chamar ${esc(nome)} no WhatsApp">${ICONE.conversa} WhatsApp</a>`}
      </div>
    </article>`;
}

export const htmlVoltar = (href = "#inicio", texto = "Voltar") =>
  `<a class="voltar" href="${href}">${ICONE.voltar}${texto}</a>`;

// ---------- Para onde voltar depois de entrar ----------
// Ex.: alguém abre o link de um anúncio sem conta, cria a conta e cai no anúncio.

const CHAVE_DESTINO = "logoali:destino";
export function guardarDestino(hash) {
  try { sessionStorage.setItem(CHAVE_DESTINO, hash); } catch (e) { /* sem armazenamento */ }
}
export function verDestino() {
  try { return sessionStorage.getItem(CHAVE_DESTINO) || ""; } catch (e) { return ""; }
}
export function tomarDestino(padrao) {
  const d = verDestino();
  try { sessionStorage.removeItem(CHAVE_DESTINO); } catch (e) { /* sem armazenamento */ }
  return d || padrao;
}

// ---------- Aviso (toast), foco e confirmação ----------

let temporizadorAviso;
export function mostrarAviso(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove("visivel"), 3600);
}

export function focarTitulo() {
  const h1 = document.querySelector("#app h1");
  if (h1) {
    h1.setAttribute("tabindex", "-1");
    h1.focus({ preventScroll: true });
  }
}

// Diálogo nativo (<dialog>) com Cancelar / confirmar. Devolve true se confirmou.
export function confirmar({ titulo, texto, botao, perigo = false }) {
  const d = document.getElementById("dialogo");
  d.querySelector("#dialogo-titulo").textContent = titulo;
  d.querySelector("#dialogo-texto").textContent = texto;
  const sim = d.querySelector("#dialogo-sim");
  sim.textContent = botao;
  sim.className = `btn ${perigo ? "btn-erro" : "btn-primario"}`;
  return new Promise((resolver) => {
    d.addEventListener("close", () => resolver(d.returnValue === "sim"), { once: true });
    d.returnValue = "";
    d.showModal();
  });
}

// ---------- Campos de formulário ----------

// Monta rótulo + controle + dica + erro, ligando tudo por aria-describedby.
export function campo(nome, rotulo, controle, dica = "") {
  const ids = [dica ? `dica-${nome}` : "", `erro-${nome}`].filter(Boolean).join(" ");
  const ctrl = controle.replace(/^(\s*<(input|textarea|select)\b)/, `$1 aria-describedby="${ids}"`);
  return `
    <div class="campo" id="campo-${nome}">
      <label class="rotulo" for="${nome}">${rotulo}</label>
      ${ctrl}
      ${dica ? `<span class="dica" id="dica-${nome}">${dica}</span>` : ""}
      <span class="erro-msg" id="erro-${nome}">${ICONE.alerta}<span></span></span>
    </div>`;
}

export const htmlErro = (nome) => `<span class="erro-msg" id="erro-${nome}">${ICONE.alerta}<span></span></span>`;

export function marcarErro(nome, mensagem) {
  const bloco = document.getElementById(`campo-${nome}`);
  if (!bloco) return;
  bloco.classList.toggle("invalido", !!mensagem);
  const alvo = bloco.querySelector(`#erro-${nome} span`);
  if (alvo) alvo.textContent = mensagem || "";
  const ctrl = document.getElementById(nome);
  if (ctrl && ctrl.matches("input:not([type=radio]), textarea, select")) ctrl.setAttribute("aria-invalid", String(!!mensagem));
}

// Mostra os erros na ordem da tela e leva o foco ao primeiro. Devolve quantos erros havia.
export function mostrarErros(erros, ordem) {
  ordem.forEach((n) => marcarErro(n, erros[n]));
  const invalidos = ordem.filter((n) => erros[n]);
  if (!invalidos.length) return 0;
  const primeiro = invalidos[0];
  const alvo = document.getElementById(primeiro) || document.querySelector(`[name="${primeiro}"]`);
  if (alvo) {
    alvo.focus({ preventScroll: true });
    alvo.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  mostrarAviso(invalidos.length === 1 ? "Falta corrigir 1 campo." : `Faltam corrigir ${invalidos.length} campos.`);
  return invalidos.length;
}
