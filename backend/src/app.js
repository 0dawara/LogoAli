import { Hono } from "hono";
import {
  LIMITE_SERVICOS, MENSAGENS, emailValido, limparPerfil, limparPrestador, limparServico, nomePublico,
  validarPerfil, validarPrestador, validarServico
} from "../../shared/regras.js";
import { checar, clienteAuth, db, pingar } from "./supabase.js";
import { criarSessao, encerrarSessao, exigirSessao } from "./sessao.js";

/*
 * API do Logo Ali. Regras de acesso (RN-05):
 *   público     /saude, /publico (categorias e bairros), /anuncios/:id (sem contato), /auth/*
 *   sessão      /eu (ler, completar e apagar a conta), PATCH e DELETE /servicos/:id
 *   conta       /catalogo, /eu/prestador, POST /servicos: sessão + perfil com os termos aceitos
 * Contato (WhatsApp, e-mail) e nome completo só saem do servidor para quem tem conta.
 */
const app = new Hono().basePath("/api");

const CAMPOS_PERFIL = "nome,cidade,bairro,aceite_termos_em";
const CAMPOS_PRESTADOR = "id,nome_completo,nome_comercial,cidade,bairro_base,whatsapp,mostrar_email";
const CAMPOS_SERVICO = "id,categoria_id,titulo,descricao,regiao_atendimento,status,data_criacao";
const ehUuid = (t) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t);

const erroCampos = (c, campos, status = 400) =>
  c.json({ erro: "validacao", mensagem: Object.values(campos)[0], campos }, status);

const corpoJson = (c) => c.req.json().catch(() => null);
const corpoInvalido = (c) =>
  c.json({ erro: "corpo_invalido", mensagem: MENSAGENS.interno }, 400);
const naoEncontrado = (c) => c.json({ erro: "nao_encontrado", mensagem: "Anúncio não encontrado." }, 404);
const semSessao = (c) => c.json({ erro: "sem_sessao", mensagem: MENSAGENS.sem_sessao }, 401);

// Toda requisição que altera dados precisa do cabeçalho X-Logo-Ali. Outro site não
// consegue enviá-lo sem pedir permissão de CORS, que a API nunca dá. Junto com o
// cookie SameSite=Lax, isso impede que uma página de fora aja em nome de quem entrou.
const METODOS_SEGUROS = new Set(["GET", "HEAD", "OPTIONS"]);
app.use("*", async (c, next) => {
  if (!METODOS_SEGUROS.has(c.req.method) && c.req.header("x-logo-ali") !== "1") {
    return c.json({ erro: "origem", mensagem: MENSAGENS.interno }, 403);
  }
  await next();
  // Nada da API deve ficar em cache, salvo se a rota disser o contrário.
  if (!c.res.headers.has("Cache-Control")) c.header("Cache-Control", "no-store");
  c.header("X-Content-Type-Options", "nosniff");
});

app.onError((erro, c) => {
  console.error(erro);
  return c.json({ erro: "interno", mensagem: MENSAGENS.interno }, 500);
});

const uid = (c) => c.get("usuarioId");

async function meuPerfil(c) {
  return checar(await db(c.env).from("perfis").select(CAMPOS_PERFIL).eq("usuario_id", uid(c)).maybeSingle());
}

async function meuPrestador(c, campos = "id") {
  return checar(await db(c.env).from("prestadores").select(campos).eq("usuario_id", uid(c)).maybeSingle());
}

// E-mail de login. Nulo se o usuário não existe mais (conta apagada com o cookie ainda no navegador).
async function emailDoUsuario(c) {
  const { data, error } = await db(c.env).auth.admin.getUserById(uid(c));
  if (error?.status === 404) return null;
  if (error) throw error;
  return data.user?.email ?? null;
}

// Depois de exigirSessao: a conta precisa estar completa (perfil com os termos aceitos).
async function exigirConta(c, next) {
  const perfil = await meuPerfil(c);
  if (!perfil?.aceite_termos_em) return c.json({ erro: "sem_perfil", mensagem: MENSAGENS.sem_perfil }, 403);
  c.set("perfil", perfil);
  return next();
}

// ---------- Público ----------

app.get("/saude", async (c) => {
  await pingar(c.env);
  return c.json({ ok: true });
});

// Categorias e bairros: a landing e o "Onde você mora?" usam antes de a pessoa ter conta.
app.get("/publico", async (c) => {
  const sb = db(c.env);
  const [categorias, bairros] = await Promise.all([
    sb.from("categorias").select("id,nome,icone,descricao").order("ordem"),
    sb.from("bairros").select("nome").order("nome")
  ]);
  c.header("Cache-Control", "public, max-age=300");
  return c.json({ categorias: checar(categorias), bairros: checar(bairros).map((b) => b.nome) });
});

// Anúncio aberto por link compartilhado. A resposta é montada campo a campo:
// nada de WhatsApp, e-mail ou nome completo, mesmo que a consulta mude um dia.
app.get("/anuncios/:id", async (c) => {
  const id = c.req.param("id");
  if (!ehUuid(id)) return naoEncontrado(c);
  const s = checar(
    await db(c.env)
      .from("servicos")
      .select("id,categoria_id,titulo,descricao,regiao_atendimento,data_criacao,prestador:prestadores!inner(nome_completo,nome_comercial,cidade,bairro_base)")
      .eq("id", id)
      .eq("status", "ATIVO")
      .maybeSingle()
  );
  if (!s) return naoEncontrado(c);
  return c.json({
    servico: {
      id: s.id, categoria_id: s.categoria_id, titulo: s.titulo, descricao: s.descricao,
      regiao_atendimento: s.regiao_atendimento, data_criacao: s.data_criacao
    },
    prestador: { nome: nomePublico(s.prestador), bairro_base: s.prestador.bairro_base, cidade: s.prestador.cidade }
  });
});

// ---------- Catálogo (só com conta) ----------

app.get("/catalogo", exigirSessao, exigirConta, async (c) => {
  const sb = db(c.env);
  const [categorias, bairros, servicos] = await Promise.all([
    sb.from("categorias").select("id,nome,icone,descricao").order("ordem"),
    sb.from("bairros").select("nome").order("nome"),
    sb
      .from("servicos")
      .select(
        "id,prestador_id,categoria_id,titulo,descricao,regiao_atendimento,data_criacao," +
          "prestador:prestadores!inner(id,nome_completo,nome_comercial,cidade,bairro_base,whatsapp,email,mostrar_email)"
      )
      .eq("status", "ATIVO")
      .order("data_criacao", { ascending: false })
  ]);

  const prestadores = new Map();
  const lista = checar(servicos).map(({ prestador: p, ...s }) => {
    if (!prestadores.has(p.id)) {
      prestadores.set(p.id, {
        id: p.id,
        nome_completo: p.nome_completo,
        nome_comercial: p.nome_comercial,
        cidade: p.cidade,
        bairro_base: p.bairro_base,
        whatsapp: p.whatsapp,
        email: p.mostrar_email ? p.email ?? "" : ""
      });
    }
    return s;
  });

  return c.json({
    categorias: checar(categorias),
    bairros: checar(bairros).map((b) => b.nome),
    prestadores: [...prestadores.values()],
    servicos: lista
  });
});

// ---------- Login por código no e-mail ----------

// modo "criar": cria o usuário se ele não existir. modo "entrar": só manda o código se
// a conta existir. A resposta é igual nos dois casos (204), para ninguém usar esta
// rota para descobrir quem tem conta no Logo Ali.
app.post("/auth/codigo", async (c) => {
  const corpo = await corpoJson(c);
  if (!corpo) return corpoInvalido(c);
  const email = String(corpo.email ?? "").trim().toLowerCase();
  if (!emailValido(email)) return erroCampos(c, { email: MENSAGENS.email });
  const modo = corpo.modo === "entrar" ? "entrar" : "criar";

  const { error } = await clienteAuth(c.env).auth.signInWithOtp({
    email,
    options: { shouldCreateUser: modo === "criar" }
  });
  if (error?.status === 429) {
    return c.json({ erro: "muitas_tentativas", mensagem: MENSAGENS.muitas_tentativas }, 429);
  }
  if (error && modo === "entrar") {
    // Inclui "usuário não existe". Registra sem o e-mail.
    console.warn("auth/codigo (entrar):", error.status, error.code);
    return c.body(null, 204);
  }
  if (error) {
    console.error(error);
    return erroCampos(c, { email: MENSAGENS.email });
  }
  return c.body(null, 204);
});

app.post("/auth/verificar", async (c) => {
  const corpo = await corpoJson(c);
  if (!corpo) return corpoInvalido(c);
  const email = String(corpo.email ?? "").trim().toLowerCase();
  const codigo = String(corpo.codigo ?? "").trim();
  if (!emailValido(email)) return erroCampos(c, { email: MENSAGENS.email });
  if (!/^\d{6}$/.test(codigo)) return erroCampos(c, { codigo: MENSAGENS.codigo });

  const { data, error } = await clienteAuth(c.env).auth.verifyOtp({ email, token: codigo, type: "email" });
  if (error?.status === 429) {
    return c.json({ erro: "muitas_tentativas", mensagem: MENSAGENS.muitas_tentativas, campos: { codigo: MENSAGENS.muitas_tentativas } }, 429);
  }
  if (error || !data?.user) {
    return c.json({ erro: "codigo_invalido", mensagem: MENSAGENS.codigo_invalido, campos: { codigo: MENSAGENS.codigo_invalido } }, 400);
  }

  await criarSessao(c, data.user.id);
  c.set("usuarioId", data.user.id);
  const [perfil, prestador] = await Promise.all([meuPerfil(c), meuPrestador(c, "id,nome_completo,nome_comercial")]);
  return c.json({ perfil, prestador });
});

app.post("/auth/sair", (c) => {
  encerrarSessao(c);
  return c.body(null, 204);
});

// ---------- Minha conta ----------

app.get("/eu", exigirSessao, async (c) => {
  const email = await emailDoUsuario(c);
  if (!email) { encerrarSessao(c); return semSessao(c); }
  const [perfil, prestador] = await Promise.all([meuPerfil(c), meuPrestador(c, CAMPOS_PRESTADOR)]);
  const servicos = prestador
    ? checar(
        await db(c.env).from("servicos").select(CAMPOS_SERVICO).eq("prestador_id", prestador.id).order("data_criacao", { ascending: false })
      )
    : [];
  return c.json({ email, perfil, prestador, servicos });
});

// Cria ou atualiza o perfil (nome, bairro, cidade). Na primeira vez, e para quem
// ainda não aceitou os termos, exige aceite_termos: true.
app.put("/eu", exigirSessao, async (c) => {
  const corpo = await corpoJson(c);
  if (!corpo) return corpoInvalido(c);
  const dados = limparPerfil(corpo);
  const campos = validarPerfil(dados);
  const atual = await meuPerfil(c);
  const pedeAceite = !atual?.aceite_termos_em;
  if (pedeAceite && corpo.aceite_termos !== true) campos.termos = MENSAGENS.termos;
  if (Object.keys(campos).length) return erroCampos(c, campos);

  const sb = db(c.env);
  const agora = new Date().toISOString();
  const linha = { ...dados, atualizado_em: agora, ...(pedeAceite ? { aceite_termos_em: agora } : {}) };
  const perfil = checar(
    atual
      ? await sb.from("perfis").update(linha).eq("usuario_id", uid(c)).select(CAMPOS_PERFIL).single()
      : await sb.from("perfis").insert({ ...linha, usuario_id: uid(c) }).select(CAMPOS_PERFIL).single()
  );
  // O anúncio usa o mesmo bairro e a mesma cidade da conta.
  checar(await sb.from("prestadores").update({ bairro_base: perfil.bairro, cidade: perfil.cidade }).eq("usuario_id", uid(c)));
  return c.json(perfil);
});

// Dados de quem anuncia. Na primeira vez exige aceite_lgpd: true (RNF-05).
app.put("/eu/prestador", exigirSessao, exigirConta, async (c) => {
  const corpo = await corpoJson(c);
  if (!corpo) return corpoInvalido(c);
  const dados = limparPrestador(corpo);
  const campos = validarPrestador(dados);
  if (Object.keys(campos).length) return erroCampos(c, campos);

  const sb = db(c.env);
  const existente = await meuPrestador(c);
  let resultado;
  if (existente) {
    resultado = await sb.from("prestadores").update(dados).eq("id", existente.id).select(CAMPOS_PRESTADOR).single();
  } else {
    if (corpo.aceite_lgpd !== true) return erroCampos(c, { lgpd: MENSAGENS.lgpd });
    resultado = await sb
      .from("prestadores")
      .insert({ ...dados, usuario_id: uid(c), email: await emailDoUsuario(c) })
      .select(CAMPOS_PRESTADOR)
      .single();
  }
  if (resultado.error?.code === "23505") {
    return c.json({ erro: "whatsapp_em_uso", mensagem: MENSAGENS.whatsapp_em_uso, campos: { whatsapp: MENSAGENS.whatsapp_em_uso } }, 409);
  }
  const prestador = checar(resultado);
  checar(
    await sb.from("perfis")
      .update({ bairro: prestador.bairro_base, cidade: prestador.cidade, atualizado_em: new Date().toISOString() })
      .eq("usuario_id", uid(c))
  );
  return c.json(prestador);
});

// LGPD: apaga o usuário no Supabase Auth. Perfil, prestador e anúncios saem em cascata.
app.delete("/eu", exigirSessao, async (c) => {
  const { error } = await db(c.env).auth.admin.deleteUser(uid(c));
  if (error && error.status !== 404) throw error;
  encerrarSessao(c);
  return c.body(null, 204);
});

// ---------- Anúncios de quem entrou ----------

app.post("/servicos", exigirSessao, exigirConta, async (c) => {
  const corpo = await corpoJson(c);
  if (!corpo) return corpoInvalido(c);
  const dados = limparServico(corpo);
  const campos = validarServico(dados);
  if (Object.keys(campos).length) return erroCampos(c, campos);

  const sb = db(c.env);
  const prestador = await meuPrestador(c);
  if (!prestador) return c.json({ erro: "sem_prestador", mensagem: MENSAGENS.sem_sessao }, 409);

  const { count, error } = await sb.from("servicos").select("id", { count: "exact", head: true }).eq("prestador_id", prestador.id);
  if (error) throw error;
  if (count >= LIMITE_SERVICOS) return c.json({ erro: "limite", mensagem: MENSAGENS.limite }, 409);

  const r = await sb.from("servicos").insert({ ...dados, prestador_id: prestador.id }).select(CAMPOS_SERVICO).single();
  if (r.error?.code === "23503") return erroCampos(c, { categoria_id: MENSAGENS.categoria_id });
  return c.json(checar(r), 201);
});

// Carrega o serviço só se for do usuário da sessão (serviço alheio = 404).
async function meuServico(c) {
  const id = c.req.param("id");
  if (!ehUuid(id)) return null;
  const prestador = await meuPrestador(c);
  if (!prestador) return null;
  const r = await db(c.env).from("servicos").select(CAMPOS_SERVICO).eq("id", id).eq("prestador_id", prestador.id).maybeSingle();
  return checar(r);
}

app.patch("/servicos/:id", exigirSessao, async (c) => {
  const corpo = await corpoJson(c);
  if (!corpo) return corpoInvalido(c);

  const atual = await meuServico(c);
  if (!atual) return naoEncontrado(c);
  if (atual.status === "BLOQUEADO") return c.json({ erro: "bloqueado", mensagem: MENSAGENS.bloqueado }, 403);

  if (corpo.status !== undefined && corpo.status !== "ATIVO" && corpo.status !== "INATIVO") {
    return c.json({ erro: "status_invalido", mensagem: MENSAGENS.interno }, 400);
  }
  const mesclado = limparServico({ ...atual, ...corpo });
  const campos = validarServico(mesclado);
  if (Object.keys(campos).length) return erroCampos(c, campos);

  const r = await db(c.env)
    .from("servicos")
    .update({ ...mesclado, status: corpo.status ?? atual.status, atualizado_em: new Date().toISOString() })
    .eq("id", atual.id)
    .select(CAMPOS_SERVICO)
    .single();
  if (r.error?.code === "23503") return erroCampos(c, { categoria_id: MENSAGENS.categoria_id });
  return c.json(checar(r));
});

app.delete("/servicos/:id", exigirSessao, async (c) => {
  const atual = await meuServico(c);
  if (!atual) return naoEncontrado(c);
  checar(await db(c.env).from("servicos").delete().eq("id", atual.id));
  return c.body(null, 204);
});

export default app;
