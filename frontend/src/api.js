export class ErroApi extends Error {
  constructor(status, corpo = {}) {
    super(corpo.mensagem || corpo.erro || `HTTP ${status}`);
    this.status = status;
    this.erro = corpo.erro;
    this.campos = corpo.campos;
  }
}

export async function api(caminho, { metodo = "GET", corpo } = {}) {
  let resp;
  try {
    resp = await fetch(`/api${caminho}`, {
      method: metodo,
      credentials: "same-origin",
      headers: corpo === undefined ? undefined : { "Content-Type": "application/json" },
      body: corpo === undefined ? undefined : JSON.stringify(corpo)
    });
  } catch (e) {
    throw new ErroApi(0, { erro: "rede", mensagem: "Sem conexão. Confira sua internet e tente de novo." });
  }
  if (resp.status === 204) return null;
  const json = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new ErroApi(resp.status, json);
  return json;
}

// Dica de sessão: só serve para a interface (mostrar "Meus anúncios").
// Quem decide se há sessão é o servidor.
const CHAVE_DICA = "logoali:sessao";

export function lerDica() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_DICA)) || null;
  } catch (e) { return null; }
}

export function salvarDica({ prestadorId, nome }) {
  const dica = { prestadorId, nome };
  try { localStorage.setItem(CHAVE_DICA, JSON.stringify(dica)); } catch (e) { /* sem armazenamento: segue sem dica */ }
  return dica;
}

export function limparDica() {
  try { localStorage.removeItem(CHAVE_DICA); } catch (e) { /* idem */ }
}
