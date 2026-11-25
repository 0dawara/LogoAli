import { Hono } from "hono";
import {
  LIMITE_SERVICOS, MENSAGENS, emailValido, limparPrestador, limparServico,
  validarPrestador, validarServico
} from "../../shared/regras.js";
import { checar, clienteAuth, db, pingar } from "./supabase.js";
import { criarSessao, encerrarSessao, exigirSessao } from "./sessao.js";

const app = new Hono().basePath("/api");

const CAMPOS_PRESTADOR = "id,nome_completo,nome_comercial,cidade,bairro_base,whatsapp,mostrar_email";
const CAMPOS_SERVICO = "id,categoria_id,titulo,descricao,regiao_atendimento,status,data_criacao";
const ehUuid = (t) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t);

const erroCampos = (c, campos, status = 400) =>
  c.json({ erro: "validacao", mensagem: Object.values(campos)[0], campos }, status);

const corpoJson = (c) => c.req.json().catch(() => null);
const corpoInvalido = (c) =>
  c.json({ erro: "corpo_invalido", mensagem: MENSAGENS.interno }, 400);

// Nada da API deve ficar em cache, salvo se a rota disser o contrário.
app.use("*", async (c, next) => {
  await next();
  if (!c.res.headers.has("Cache-Control")) c.header("Cache-Control", "no-store");
});

app.onError((erro, c) => {
  console.error(erro);
  return c.json({ erro: "interno", mensagem: MENSAGENS.interno }, 500);
});

async function meuPrestador(c, campos = "id") {
  const r = await db(c.env).from("prestadores").select(campos).eq("usuario_id", c.get("usuarioId")).maybeSingle();
  return checar(r);
}

async function emailDoUsuario(c) {
  const { data, error } = await db(c.env).auth.admin.getUserById(c.get("usuarioId"));
  if (error) throw error;
  return data.user?.email ?? null;
}

app.get("/saude", async (c) => {
  await pingar(c.env);
  return c.json({ ok: true });
});

app.get("/catalogo", async (c) => {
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

  c.header("Cache-Control", "no-cache");
  return c.json({
    categorias: checar(categorias),
    bairros: checar(bairros).map((b) => b.nome),
    prestadores: [...prestadores.values()],
    servicos: lista
  });
});

// ---------- Login por código no e-mail (RF-08) ----------

app.post("/auth/codigo", async (c) => {
  const corpo = await corpoJson(c);
  if (!corpo) return corpoInvalido(c);
  const email = String(corpo.email ?? "").trim().toLowerCase();
  if (!emailValido(email)) return erroCampos(c, { email: MENSAGENS.email });

  const { error } = await clienteAuth(c.env).auth.signInWithOtp({
    email,
    options: { shouldCreateUser: true }
  });
  if (error?.status === 429) {
    return c.json({ erro: "muitas_tentativas", mensagem: MENSAGENS.muitas_tentativas }, 429);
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
  const r = await db(c.env).from("prestadores").select("id,nome_completo,nome_comercial").eq("usuario_id", data.user.id).maybeSingle();
  return c.json({ prestador: checar(r) });
});

app.post("/auth/sair", (c) => {
  encerrarSessao(c);
  return c.body(null, 204);
});

// ---------- Área do prestador (sessão) ----------

app.get("/eu", exigirSessao, async (c) => {
  const sb = db(c.env);
  const prestador = await meuPrestador(c, `${CAMPOS_PRESTADOR},email`);
  if (!prestador) return c.json({ email: await emailDoUsuario(c), prestador: null, servicos: [] });

  const servicos = checar(
    await sb.from("servicos").select(CAMPOS_SERVICO).eq("prestador_id", prestador.id).order("data_criacao", { ascending: false })
  );
  const { email, ...publico } = prestador;
  return c.json({ email, prestador: publico, servicos });
});

app.put("/eu", exigirSessao, async (c) => {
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
      .insert({ ...dados, usuario_id: c.get("usuarioId"), email: await emailDoUsuario(c) })
      .select(CAMPOS_PRESTADOR)
      .single();
  }
  if (resultado.error?.code === "23505") {
    return c.json({ erro: "whatsapp_em_uso", mensagem: MENSAGENS.whatsapp_em_uso, campos: { whatsapp: MENSAGENS.whatsapp_em_uso } }, 409);
  }
  return c.json(checar(resultado));
});

app.post("/servicos", exigirSessao, async (c) => {
  const corpo = await corpoJson(c);
  if (!corpo) return corpoInvalido(c);
  const dados = limparServico(corpo);
  const campos = validarServico(dados);
  if (Object.keys(campos).length) return erroCampos(c, campos);

  const sb = db(c.env);
  const prestador = await meuPrestador(c);
  if (!prestador) return c.json({ erro: "sem_perfil", mensagem: MENSAGENS.sem_sessao }, 409);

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

const naoEncontrado = (c) => c.json({ erro: "nao_encontrado", mensagem: "Anúncio não encontrado." }, 404);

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
