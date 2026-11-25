export class ErroApi extends Error {
  constructor(status, corpo = {}) {
    super(corpo.mensagem || corpo.erro || `HTTP ${status}`);
    this.status = status;
    this.erro = corpo.erro;
    this.campos = corpo.campos;
  }
}

// Toda chamada que altera dados leva X-Logo-Ali: a API recusa sem ele (proteção contra CSRF).
export async function api(caminho, { metodo = "GET", corpo } = {}) {
  const headers = {};
  if (metodo !== "GET") headers["X-Logo-Ali"] = "1";
  if (corpo !== undefined) headers["Content-Type"] = "application/json";
  let resp;
  try {
    resp = await fetch(`/api${caminho}`, {
      method: metodo,
      credentials: "same-origin",
      headers,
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
