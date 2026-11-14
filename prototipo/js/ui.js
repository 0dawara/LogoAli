import { categoria } from "./dados.js";
import { esc, linkWhatsApp, listaBairros, nomeExibido } from "./util.js";

const app = document.getElementById("app");
const aviso = document.getElementById("aviso");

export const ICONE = {
  busca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  pino: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>',
  conversa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 1 3.3 6.5L3.5 20l1.4-3.6A7.9 7.9 0 0 1 4 12Z"/><path d="M9 10.5h6M9 13.5h4" stroke-linecap="round"/></svg>',
  telefone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z"/></svg>',
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  voltar: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  alerta: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2 1 21h22L12 2Zm1 15h-2v-2h2v2Zm0-4h-2V9h2v4Z"/></svg>'
};

export function htmlCard(s, p, { previa = false } = {}) {
  const cat = categoria(s.categoria_id);
  const zap = previa ? "#" : linkWhatsApp(s, p);
  return `
    <article class="card">
      <a class="card-corpo" href="${previa ? "#" : `#servico-${esc(s.id)}`}" ${previa ? 'tabindex="-1" aria-hidden="true"' : ""}>
        <span class="card-cat"><span aria-hidden="true">${cat.icone}</span> ${esc(cat.nome)}</span>
        <h3>${esc(s.titulo) || "Título do seu serviço"}</h3>
        <p class="card-quem">${esc(nomeExibido(p)) || "Seu nome"}</p>
        <p class="card-onde">${ICONE.pino}<span>${esc(p.bairro_base) || "Seu bairro"}${listaBairros(s.regiao_atendimento).length > 1 ? " e região" : ""}</span></p>
      </a>
      <div class="card-acoes">
        <a class="btn btn-zap" href="${zap}" ${previa ? 'tabindex="-1" aria-hidden="true"' : 'target="_blank" rel="noopener"'}
           aria-label="Falar com ${esc(nomeExibido(p))} no WhatsApp">
          ${ICONE.conversa} Falar no WhatsApp
        </a>
      </div>
    </article>`;
}

let temporizadorAviso;
export function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove("visivel"), 3200);
}

export function focarTitulo() {
  const h1 = app.querySelector("h1");
  if (h1) {
    h1.setAttribute("tabindex", "-1");
    h1.focus({ preventScroll: true });
  }
}
