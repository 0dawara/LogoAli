/*
 * Testes de segurança da API, com o Supabase simulado em memória (o fetch é trocado
 * por um falso). Nada sai da máquina e o banco real não é tocado.
 * Rodar: npm test (em backend/).
 */
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import { instalarSupabaseFalso } from "./supabase-falso.js";

const SB = "https://teste.supabase.co";
const env = {
  SUPABASE_URL: SB,
  SUPABASE_CHAVE_PUBLICA: "chave-publica-de-teste",
  SUPABASE_CHAVE_SECRETA: "chave-secreta-de-teste",
  SESSAO_SEGREDO: "segredo-de-teste-com-mais-de-32-caracteres"
};
const CODIGO_CERTO = "123456";
const ID = {
  ana: "00000000-0000-4000-8000-00000000000a",
  raimundo: "00000000-0000-4000-8000-00000000000b",
  pRaimundo: "00000000-0000-4000-8000-0000000000b1",
  sAtivo: "00000000-0000-4000-8000-0000000000c1",
  sPausado: "00000000-0000-4000-8000-0000000000c2"
};

let usuarios, banco, otps;

beforeEach(() => {
  usuarios = new Map([
    [ID.ana, { id: ID.ana, email: "ana@exemplo.com" }],
    [ID.raimundo, { id: ID.raimundo, email: "raimundo@exemplo.com" }]
  ]);
  otps = [];
  banco = {
    categorias: [{ id: "eletrica", nome: "Eletricista", icone: "⚡", descricao: "Tomadas.", ordem: 1 }],
    bairros: [{ nome: "Messejana" }, { nome: "Montese" }],
    perfis: [
      { usuario_id: ID.ana, nome: "Ana", cidade: "Fortaleza", bairro: "Montese", aceite_termos_em: "2026-11-01T00:00:00Z" },
      // Prestador antigo: ganhou perfil na migração, mas ainda não aceitou os termos novos.
      { usuario_id: ID.raimundo, nome: "Raimundo", cidade: "Fortaleza", bairro: "Messejana", aceite_termos_em: null }
    ],
    prestadores: [{
      id: ID.pRaimundo, usuario_id: ID.raimundo, email: "raimundo@exemplo.com", mostrar_email: false,
      nome_completo: "Raimundo Ferreira", nome_comercial: "", cidade: "Fortaleza", bairro_base: "Messejana",
      whatsapp: "85900000101", aceite_lgpd_em: "2026-10-01T00:00:00Z"
    }],
    servicos: [
      { id: ID.sAtivo, prestador_id: ID.pRaimundo, categoria_id: "eletrica", titulo: "Tomadas e chuveiros", descricao: "Instalo tomadas, chuveiros e ventiladores.", regiao_atendimento: "Messejana", status: "ATIVO", data_criacao: "2026-10-21T09:00:00Z" },
      { id: ID.sPausado, prestador_id: ID.pRaimundo, categoria_id: "eletrica", titulo: "Pausado", descricao: "Anúncio pausado pelo dono, não pode aparecer.", regiao_atendimento: "Messejana", status: "INATIVO", data_criacao: "2026-10-22T09:00:00Z" }
    ]
  };
});

// ---------- Supabase falso (supabase-falso.js) ----------

let estado;
beforeEach(() => {
  estado = instalarSupabaseFalso({ url: SB, codigo: CODIGO_CERTO, usuarios, banco });
  otps = estado.otps;
});

// ---------- Ajudantes ----------

const pedir = (caminho, { metodo = "GET", corpo, cookie, semCabecalho = false } = {}) => {
  const headers = {};
  if (corpo !== undefined) headers["content-type"] = "application/json";
  if (!semCabecalho && metodo !== "GET") headers["x-logo-ali"] = "1";
  if (cookie) headers.cookie = cookie;
  return app.request(`/api${caminho}`, { method: metodo, headers, body: corpo === undefined ? undefined : JSON.stringify(corpo) }, env);
};

async function entrarComo(email) {
  const r = await pedir("/auth/verificar", { metodo: "POST", corpo: { email, codigo: CODIGO_CERTO } });
  assert.equal(r.status, 200);
  return { cookie: r.headers.get("set-cookie").split(";")[0], corpo: await r.json() };
}

// ---------- Testes ----------

test("requisição que altera dados sem o cabeçalho X-Logo-Ali é barrada (CSRF)", async () => {
  const { cookie } = await entrarComo("ana@exemplo.com");
  assert.equal((await pedir("/auth/sair", { metodo: "POST", semCabecalho: true })).status, 403);
  assert.equal((await pedir("/eu", { metodo: "DELETE", cookie, semCabecalho: true })).status, 403);
  assert.ok(usuarios.has(ID.ana), "a conta não pode ter sido apagada");
});

test("catálogo sem sessão: 401 e nenhum dado", async () => {
  const r = await pedir("/catalogo");
  assert.equal(r.status, 401);
  assert.doesNotMatch(await r.text(), /85900000101|raimundo@/);
});

test("catálogo exige conta completa: sem termos aceitos dá 403", async () => {
  const { cookie } = await entrarComo("raimundo@exemplo.com");
  const r = await pedir("/catalogo", { cookie });
  assert.equal(r.status, 403);
  assert.equal((await r.json()).erro, "sem_perfil");
});

test("catálogo com conta: tem WhatsApp, mas e-mail só se o prestador quiser", async () => {
  const { cookie } = await entrarComo("ana@exemplo.com");
  const r = await pedir("/catalogo", { cookie });
  assert.equal(r.status, 200);
  const dados = await r.json();
  assert.equal(dados.prestadores[0].whatsapp, "85900000101");
  assert.equal(dados.prestadores[0].email, "");
  assert.ok(dados.servicos.every((s) => s.id !== ID.sPausado), "anúncio pausado não aparece");
});

test("anúncio público não leva contato, e-mail nem nome completo", async () => {
  const r = await pedir(`/anuncios/${ID.sAtivo}`);
  assert.equal(r.status, 200);
  const texto = await r.text();
  assert.doesNotMatch(texto, /85900000101|whatsapp|raimundo@|email|Ferreira|prestador_id|usuario_id/);
  const dados = JSON.parse(texto);
  assert.equal(dados.prestador.nome, "Raimundo");
  assert.equal(dados.servico.titulo, "Tomadas e chuveiros");
});

test("anúncio público: pausado, inexistente ou id malformado dão 404", async () => {
  assert.equal((await pedir(`/anuncios/${ID.sPausado}`)).status, 404);
  assert.equal((await pedir("/anuncios/00000000-0000-4000-8000-000000000999")).status, 404);
  assert.equal((await pedir("/anuncios/1%20or%201=1")).status, 404);
});

test("/publico tem categorias e bairros, e nada de prestadores", async () => {
  const r = await pedir("/publico");
  assert.equal(r.status, 200);
  const dados = await r.json();
  assert.deepEqual(Object.keys(dados).sort(), ["bairros", "categorias"]);
});

test("pedir código não revela se o e-mail tem conta", async () => {
  const existe = await pedir("/auth/codigo", { metodo: "POST", corpo: { email: "ana@exemplo.com", modo: "entrar" } });
  const naoExiste = await pedir("/auth/codigo", { metodo: "POST", corpo: { email: "ninguem@exemplo.com", modo: "entrar" } });
  assert.equal(existe.status, 204);
  assert.equal(naoExiste.status, 204);
  assert.equal(await existe.text(), await naoExiste.text());
  assert.ok(otps.every((o) => o.criar === false), "entrar nunca cria usuário");
  assert.equal([...usuarios.values()].some((u) => u.email === "ninguem@exemplo.com"), false);

  // Criar conta com e-mail que já existe também responde igual (o código entra na conta existente).
  const jaTem = await pedir("/auth/codigo", { metodo: "POST", corpo: { email: "ana@exemplo.com", modo: "criar" } });
  assert.equal(jaTem.status, 204);
});

test("código errado não abre sessão", async () => {
  const r = await pedir("/auth/verificar", { metodo: "POST", corpo: { email: "ana@exemplo.com", codigo: "000000" } });
  assert.equal(r.status, 400);
  assert.equal(r.headers.get("set-cookie"), null);
});

test("falha no banco depois do código certo responde 500 em JSON", async () => {
  delete banco.perfis;
  const r = await pedir("/auth/verificar", { metodo: "POST", corpo: { email: "ana@exemplo.com", codigo: CODIGO_CERTO } });
  assert.equal(r.status, 500);
  assert.equal((await r.json()).erro, "interno");
});

test("conta nova: só usa o catálogo depois de aceitar os termos", async () => {
  await pedir("/auth/codigo", { metodo: "POST", corpo: { email: "bia@exemplo.com", modo: "criar" } });
  const { cookie, corpo } = await entrarComo("bia@exemplo.com");
  assert.equal(corpo.perfil, null);
  assert.equal((await pedir("/catalogo", { cookie })).status, 403);

  const semAceite = await pedir("/eu", { metodo: "PUT", cookie, corpo: { nome: "Bia", bairro: "Montese", cidade: "Fortaleza" } });
  assert.equal(semAceite.status, 400);
  assert.ok("termos" in (await semAceite.json()).campos);

  const comAceite = await pedir("/eu", { metodo: "PUT", cookie, corpo: { nome: "Bia", bairro: "Montese", cidade: "Fortaleza", aceite_termos: true } });
  assert.equal(comAceite.status, 200);
  assert.equal((await pedir("/catalogo", { cookie })).status, 200);
});

test("quem não anuncia não cria anúncio; anunciar exige aceite de LGPD", async () => {
  const { cookie } = await entrarComo("ana@exemplo.com");
  const servico = { titulo: "Bolos", categoria_id: "eletrica", descricao: "Bolos caseiros por encomenda no bairro.", regiao_atendimento: "Montese" };
  assert.equal((await pedir("/servicos", { metodo: "POST", cookie, corpo: servico })).status, 409);

  const prestador = { nome_completo: "Ana Lima", nome_comercial: "", cidade: "Fortaleza", bairro_base: "Montese", whatsapp: "85988887777" };
  assert.equal((await pedir("/eu/prestador", { metodo: "PUT", cookie, corpo: prestador })).status, 400);
  assert.equal((await pedir("/eu/prestador", { metodo: "PUT", cookie, corpo: { ...prestador, aceite_lgpd: true } })).status, 200);
  assert.equal((await pedir("/servicos", { metodo: "POST", cookie, corpo: servico })).status, 201);
});

test("não dá para mexer no anúncio de outra pessoa", async () => {
  const { cookie } = await entrarComo("ana@exemplo.com");
  assert.equal((await pedir(`/servicos/${ID.sAtivo}`, { metodo: "PATCH", cookie, corpo: { status: "INATIVO" } })).status, 404);
  assert.equal((await pedir(`/servicos/${ID.sAtivo}`, { metodo: "DELETE", cookie })).status, 404);
  assert.equal(estado.banco.servicos.find((s) => s.id === ID.sAtivo).status, "ATIVO");
});

test("excluir conta apaga tudo e o cookie antigo deixa de servir", async () => {
  const { cookie } = await entrarComo("raimundo@exemplo.com");
  const r = await pedir("/eu", { metodo: "DELETE", cookie });
  assert.equal(r.status, 204);
  assert.match(r.headers.get("set-cookie") || "", /la_sessao=;|Max-Age=0/);
  assert.equal(estado.usuarios.has(ID.raimundo), false);
  assert.equal(estado.banco.prestadores.length, 0);
  assert.equal(estado.banco.servicos.length, 0);
  assert.equal(estado.banco.perfis.some((p) => p.usuario_id === ID.raimundo), false);

  // Mesmo que alguém tenha guardado o cookie, ele não abre mais nada.
  assert.equal((await pedir("/eu", { cookie })).status, 401);
  assert.equal((await pedir("/catalogo", { cookie })).status, 403);
});
