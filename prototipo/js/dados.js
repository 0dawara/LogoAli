import { novoId } from "./util.js";

const CHAVE_LOCAL = "logoali:cadastros:v1";
const CHAVE_ANTIGA = "fazol:cadastros:v1"; // nome anterior do projeto (Faz o L)

let catalogo = { categorias: [], bairros: [], prestadores: [], servicos: [] };
let local = { prestadores: [], servicos: [] };

// Leva para a chave nova os cadastros feitos antes da troca de nome.
function migrarChaveAntiga() {
  try {
    const antigo = localStorage.getItem(CHAVE_ANTIGA);
    if (antigo === null) return;
    if (localStorage.getItem(CHAVE_LOCAL) === null) localStorage.setItem(CHAVE_LOCAL, antigo);
    localStorage.removeItem(CHAVE_ANTIGA);
  } catch (e) { /* armazenamento indisponível: nada a migrar */ }
}

function lerLocal() {
  migrarChaveAntiga();
  try {
    const bruto = localStorage.getItem(CHAVE_LOCAL);
    const dados = bruto ? JSON.parse(bruto) : null;
    if (dados && Array.isArray(dados.prestadores) && Array.isArray(dados.servicos)) return dados;
  } catch (e) { /* armazenamento indisponível: segue só com os exemplos */ }
  return { prestadores: [], servicos: [] };
}

function salvarLocal(dados) {
  try {
    localStorage.setItem(CHAVE_LOCAL, JSON.stringify(dados));
    return true;
  } catch (e) {
    return false;
  }
}

export async function carregarCatalogo() {
  const resp = await fetch(new URL("../dados/catalogo.json", import.meta.url));
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  catalogo = await resp.json();
  local = lerLocal();
}

export const categorias = () => catalogo.categorias;
export const bairros = () => catalogo.bairros;
export const prestadores = () => [...local.prestadores, ...catalogo.prestadores];
export const servicos = () =>
  [...local.servicos, ...catalogo.servicos]
    .filter((s) => s.status === "ATIVO")
    .sort((a, b) => new Date(b.data_criacao) - new Date(a.data_criacao));

export const porId = (lista, id) => lista.find((x) => x.id === id);
export const categoria = (id) => porId(catalogo.categorias, id) || { nome: "Outros", icone: "🔧" };
export const prestadorDe = (s) => porId(prestadores(), s.prestador_id);
export const ehLocal = (s) => local.servicos.some((x) => x.id === s.id);
export const prestadorLocal = (id) => porId(local.prestadores, id);

export function cadastrar({ prestador, prestadorId, servico }) {
  let pid = prestadorId;
  let novosPrestadores = local.prestadores;
  if (!pid) {
    const p = { id: novoId("p"), ...prestador };
    pid = p.id;
    novosPrestadores = [p, ...local.prestadores];
  }
  const s = {
    id: novoId("s"),
    prestador_id: pid,
    ...servico,
    data_criacao: new Date().toISOString(),
    status: "ATIVO"
  };
  local = { prestadores: novosPrestadores, servicos: [s, ...local.servicos] };
  const salvou = salvarLocal(local);
  return { servico: s, salvou };
}
