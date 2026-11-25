import { useEffect, useState } from "preact/hooks";

// Tema claro/escuro: segue o aparelho até a pessoa tocar no botão do topo.
// A escolha fica neste navegador; /tema.js a aplica antes da primeira pintura.
const CHAVE = "logoali:tema";
const sistemaEscuro = matchMedia("(prefers-color-scheme: dark)");

export const temaAtual = () => document.documentElement.dataset.tema || (sistemaEscuro.matches ? "escuro" : "claro");

function pintarBarra() {
  const fundo = getComputedStyle(document.documentElement).getPropertyValue("--fundo").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", fundo);
}

export function alternarTema() {
  const novo = temaAtual() === "escuro" ? "claro" : "escuro";
  document.documentElement.dataset.tema = novo;
  try { localStorage.setItem(CHAVE, novo); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
  pintarBarra();
  window.dispatchEvent(new Event("logoali:tema"));
}

export function useTema() {
  const [tema, setTema] = useState(temaAtual);
  useEffect(() => {
    const atualizar = () => { setTema(temaAtual()); pintarBarra(); };
    window.addEventListener("logoali:tema", atualizar);
    sistemaEscuro.addEventListener("change", atualizar);
    return () => {
      window.removeEventListener("logoali:tema", atualizar);
      sistemaEscuro.removeEventListener("change", atualizar);
    };
  }, []);
  return tema;
}

if (document.readyState === "complete") pintarBarra();
else window.addEventListener("load", pintarBarra, { once: true });
