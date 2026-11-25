/*
 * Ilustração da marca, feita só com HTML e CSS (sem imagens): dois anúncios
 * inclinados sobre círculos, o botão do WhatsApp no meio e a primeira mensagem.
 * Conta a ideia do Logo Ali em um olhar: achar gente do bairro e chamar no WhatsApp.
 */
import { ICONE, iconeCategoria } from "./ui.js";

const miniCard = (classe, cat, nomeCat, titulo, bairro, iniciais, nome) => `
  <div class="ilu-card ${classe}">
    <span class="etiqueta">${iconeCategoria(cat)}${nomeCat}</span>
    <b>${titulo}</b>
    <span class="ilu-onde">${ICONE.pino}${bairro}</span>
    <span class="ilu-pessoa"><i class="avatar">${iniciais}</i>${nome}</span>
  </div>`;

export const htmlIlustracao = (classe = "") => `
  <div class="ilu ${classe}" aria-hidden="true">
    <span class="ilu-circulo ilu-circulo-a"></span>
    <span class="ilu-circulo ilu-circulo-b"></span>
    ${miniCard("ilu-card-a", "eletrica", "Eletricista", "Tomada, chuveiro e ventilador", "Messejana", "RF", "Seu Raimundo")}
    ${miniCard("ilu-card-b", "costura", "Costura", "Ajustes e consertos de roupa", "Montese", "FL", "Fran Costuras")}
    <span class="ilu-zap">${ICONE.conversa}</span>
    <span class="ilu-balao">Olá! Vi seu anúncio no Logo Ali.</span>
  </div>`;
