/*
 * Dados do protótipo: o catálogo de exemplo (dados/catalogo.json, só leitura)
 * mais o que foi feito neste navegador (localStorage). As contas simulam o
 * login por código no e-mail do sistema real: nada sai do aparelho.
 *
 * Toda pessoa tem uma conta (nome, e-mail, bairro). Quem anuncia ganha também
 * um perfil de prestador, ligado à conta por prestador_id.
 */
import { LIMITE_SERVICOS, novoId, primeiroNome, soDigitos } from "./util.js";

const CHAVE = "logoali:prototipo:v2";
const CHAVE_V1 = "logoali:cadastros:v1"; // versão 1 do protótipo, sem contas

let catalogo = { categorias: [], bairros: [], prestadores: [], servicos: [] };
let local = { prestadores: [], servicos: [], contas: {}, sessao: null };

// Contas antigas guardavam só o id do prestador; agora guardam os dados da pessoa.
function normalizarContas(contas, prestadores) {
  const saida = {};
  for (const [email, c] of Object.entries(contas || {})) {
    if (c && typeof c === "object") { saida[email] = c; continue; }
    const p = prestadores.find((x) => x.id === c);
    saida[email] = {
      nome: p ? primeiroNome(p) : "", cidade: p?.cidade || "", bairro: p?.bairro_base || "",
      prestador_id: c || null, criada_em: new Date().toISOString()
    };
  }
  return saida;
}

function ler() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      const d = JSON.parse(bruto);
      if (d && Array.isArray(d.prestadores) && Array.isArray(d.servicos)) {
        return { prestadores: d.prestadores, servicos: d.servicos, contas: normalizarContas(d.contas, d.prestadores), sessao: d.sessao || null };
      }
    }
    // Traz os cadastros da versão 1 (ficam no catálogo, sem dono).
    const v1 = JSON.parse(localStorage.getItem(CHAVE_V1) || "null");
    if (v1 && Array.isArray(v1.prestadores) && Array.isArray(v1.servicos)) {
      const migrado = { prestadores: v1.prestadores, servicos: v1.servicos, contas: {}, sessao: null };
      localStorage.setItem(CHAVE, JSON.stringify(migrado));
      localStorage.removeItem(CHAVE_V1);
      return migrado;
    }
  } catch (e) { /* armazenamento indisponível: segue só com os exemplos */ }
  return { prestadores: [], servicos: [], contas: {}, sessao: null };
}

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(local));
    return true;
  } catch (e) {
    return false;
  }
}

export async function carregarCatalogo() {
  const resp = await fetch(new URL("../dados/catalogo.json", import.meta.url));
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  catalogo = await resp.json();
  local = ler();
}

// ---------- Catálogo ----------

export const categorias = () => catalogo.categorias;
export const bairros = () => catalogo.bairros;
export const prestadores = () => [...local.prestadores, ...catalogo.prestadores];
const todos = () => [...local.servicos, ...catalogo.servicos];
const recentes = (a, b) => new Date(b.data_criacao) - new Date(a.data_criacao);

export const servicos = () => todos().filter((s) => s.status === "ATIVO").sort(recentes);
export const porId = (lista, id) => lista.find((x) => x.id === id);
export const servico = (id) => porId(todos(), id);
export const categoria = (id) => porId(catalogo.categorias, id) || { id: "outros", nome: "Outros" };
export const prestadorDe = (s) => porId(prestadores(), s.prestador_id);

// ---------- Contas e sessão (simulam o login por código no e-mail) ----------

const chave = (email) => String(email || "").trim().toLowerCase();
export const contaExiste = (email) => chave(email) in local.contas;
export const sessao = () => local.sessao;

export function eu() {
  const email = local.sessao;
  const conta = email && local.contas[email];
  if (!conta) return null;
  const prestador = conta.prestador_id ? porId(local.prestadores, conta.prestador_id) || null : null;
  const meus = prestador ? local.servicos.filter((s) => s.prestador_id === prestador.id).sort(recentes) : [];
  return { email, conta, prestador, servicos: meus };
}

export function criarConta({ email, nome }) {
  const k = chave(email);
  local.contas[k] = {
    nome: nome.trim(), cidade: "Fortaleza", bairro: "", prestador_id: null,
    aceite_termos: new Date().toISOString(), criada_em: new Date().toISOString()
  };
  local.sessao = k;
  return salvar();
}

export function entrar(email) {
  const k = chave(email);
  if (!(k in local.contas)) return false;
  local.sessao = k;
  salvar();
  return true;
}

export function sair() {
  local.sessao = null;
  salvar();
}

// Nome, bairro e cidade da conta. O perfil de prestador acompanha bairro e cidade.
export function atualizarConta(dados) {
  const e = eu();
  if (!e) return false;
  Object.assign(e.conta, dados);
  if (e.prestador) {
    if (dados.bairro) e.prestador.bairro_base = dados.bairro;
    if (dados.cidade) e.prestador.cidade = dados.cidade;
  }
  return salvar();
}

// LGPD: apaga a conta, o perfil de prestador e os anúncios deste navegador.
export function excluirConta() {
  const e = eu();
  if (!e) return false;
  if (e.prestador) {
    local.servicos = local.servicos.filter((s) => s.prestador_id !== e.prestador.id);
    local.prestadores = local.prestadores.filter((p) => p.id !== e.prestador.id);
  }
  delete local.contas[e.email];
  local.sessao = null;
  return salvar();
}

export const ehMeu = (s) => {
  const e = eu();
  return !!(e?.prestador && s?.prestador_id === e.prestador.id);
};

// RN: um WhatsApp por cadastro.
export function whatsappEmUso(whatsapp) {
  const meu = eu()?.prestador?.id;
  const d = soDigitos(whatsapp);
  return prestadores().some((p) => p.id !== meu && soDigitos(p.whatsapp) === d);
}

// ---------- Perfil de prestador e anúncios ----------

export function salvarPrestador(dados) {
  const e = eu();
  if (!e) throw new Error("sem sessão");
  if (e.prestador) {
    Object.assign(e.prestador, dados);
    salvar();
    return e.prestador;
  }
  const p = { id: novoId("p"), email: e.email, mostrar_email: false, ...dados };
  local.prestadores.unshift(p);
  e.conta.prestador_id = p.id;
  if (dados.bairro_base) e.conta.bairro = dados.bairro_base;
  if (dados.cidade) e.conta.cidade = dados.cidade;
  salvar();
  return p;
}

export function criarServico(dados) {
  const e = eu();
  if (!e?.prestador) throw new Error("sem perfil");
  if (e.servicos.length >= LIMITE_SERVICOS) return { erro: "limite" };
  const s = {
    id: novoId("s"),
    prestador_id: e.prestador.id,
    ...dados,
    data_criacao: new Date().toISOString(),
    status: "ATIVO"
  };
  local.servicos.unshift(s);
  return { servico: s, salvou: salvar() };
}

function meuServico(id) {
  const s = porId(local.servicos, id);
  return ehMeu(s) ? s : null;
}

export function atualizarServico(id, dados) {
  const s = meuServico(id);
  if (!s) return false;
  Object.assign(s, dados);
  return salvar();
}

export function alternarPausa(id) {
  const s = meuServico(id);
  if (!s) return null;
  s.status = s.status === "ATIVO" ? "PAUSADO" : "ATIVO";
  salvar();
  return s.status;
}

export function excluirServico(id) {
  const s = meuServico(id);
  if (!s) return false;
  local.servicos = local.servicos.filter((x) => x.id !== id);
  return salvar();
}
