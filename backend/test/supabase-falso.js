/*
 * Supabase falso, em memória: troca o fetch global por um que responde como o
 * Auth (código no e-mail, admin de usuários) e o PostgREST (tabelas com filtro eq).
 * Usado pelos testes e pelo servidor local; nenhum dado sai da máquina.
 *
 *   const estado = instalarSupabaseFalso({ url, codigo, usuarios, banco });
 *   estado.usuarios (Map id → { id, email }), estado.banco ({ tabela: [linhas] }), estado.otps
 */
export function instalarSupabaseFalso({ url, codigo, usuarios, banco, aoPedirCodigo = () => {} }) {
  const estado = { usuarios, banco, otps: [] };

  const json = (corpo, status = 200, extra = {}) =>
    new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json", ...extra } });

  // Igual às FKs "on delete cascade" do banco.
  function apagarUsuario(id) {
    estado.usuarios.delete(id);
    const b = estado.banco;
    b.perfis = b.perfis.filter((p) => p.usuario_id !== id);
    const meus = b.prestadores.filter((p) => p.usuario_id === id).map((p) => p.id);
    b.prestadores = b.prestadores.filter((p) => p.usuario_id !== id);
    b.servicos = b.servicos.filter((s) => !meus.includes(s.prestador_id));
  }

  async function rest(req, endereco) {
    const b = estado.banco;
    const tabela = endereco.pathname.split("/").pop();
    if (!b[tabela]) return json({ code: "PGRST205", message: `Could not find the table 'public.${tabela}' in the schema cache`, details: null, hint: null }, 404);
    const select = endereco.searchParams.get("select") || "*";
    const filtros = [...endereco.searchParams].filter(([k]) => !["select", "order", "limit", "offset", "columns"].includes(k));
    const passa = (linha) => filtros.every(([col, v]) => !v.startsWith("eq.") || String(linha[col]) === v.slice(3));
    const embutido = select.includes("prestador:prestadores");
    const comPrestador = (l) => (embutido ? { ...l, prestador: b.prestadores.find((p) => p.id === l.prestador_id) } : l);
    const umSo = (req.headers.get("accept") || "").includes("vnd.pgrst.object");
    const responder = (lista, status = 200) =>
      umSo
        ? lista.length === 1 ? json(lista[0], status) : json({ code: "PGRST116", message: "0 ou várias linhas", details: "", hint: null }, 406)
        : json(lista, status);

    if (req.method === "GET" || req.method === "HEAD") {
      let lista = b[tabela].filter(passa).map(comPrestador).filter((l) => !embutido || l.prestador);
      const ordem = endereco.searchParams.get("order");
      if (ordem) {
        const [col, sentido] = ordem.split(".");
        lista = [...lista].sort((x, y) => (x[col] > y[col] ? 1 : x[col] < y[col] ? -1 : 0) * (sentido === "desc" ? -1 : 1));
      }
      if (req.method === "HEAD") return new Response(null, { status: 200, headers: { "content-range": `0-${lista.length}/${lista.length}` } });
      return responder(lista);
    }
    if (req.method === "POST") {
      const corpo = await req.json();
      const agora = new Date().toISOString();
      const novas = (Array.isArray(corpo) ? corpo : [corpo]).map((l) => ({
        id: crypto.randomUUID(),
        ...(tabela === "servicos" ? { status: "ATIVO", data_criacao: agora } : {}),
        ...l
      }));
      if (tabela === "prestadores" && novas.some((n) => b.prestadores.some((p) => p.whatsapp === n.whatsapp))) {
        return json({ code: "23505", message: "duplicate key", details: "", hint: null }, 409);
      }
      b[tabela].push(...novas);
      return responder(novas, 201);
    }
    if (req.method === "PATCH") {
      const corpo = await req.json();
      const alvo = b[tabela].filter(passa);
      if (tabela === "prestadores" && corpo.whatsapp && b.prestadores.some((p) => p.whatsapp === corpo.whatsapp && !alvo.includes(p))) {
        return json({ code: "23505", message: "duplicate key", details: "", hint: null }, 409);
      }
      alvo.forEach((l) => Object.assign(l, corpo));
      return responder(alvo);
    }
    if (req.method === "DELETE") {
      b[tabela] = b[tabela].filter((l) => !passa(l));
      return new Response(null, { status: 204 });
    }
    throw new Error(`REST inesperado: ${req.method} ${endereco}`);
  }

  globalThis.fetch = async (entrada, init) => {
    const req = new Request(entrada, init);
    const endereco = new URL(req.url);
    if (endereco.origin !== url) throw new Error(`fetch para fora do Supabase: ${endereco}`);
    const caminho = endereco.pathname;

    if (caminho === "/auth/v1/otp") {
      const corpo = await req.json();
      const existe = [...estado.usuarios.values()].some((u) => u.email === corpo.email);
      estado.otps.push({ email: corpo.email, criar: corpo.create_user });
      if (!existe && corpo.create_user === false) return json({ code: "otp_disabled", msg: "Signups not allowed for otp" }, 422);
      if (!existe) { const id = crypto.randomUUID(); estado.usuarios.set(id, { id, email: corpo.email }); }
      aoPedirCodigo(corpo.email);
      return json({});
    }
    if (caminho === "/auth/v1/verify") {
      const corpo = await req.json();
      const u = [...estado.usuarios.values()].find((x) => x.email === corpo.email);
      if (!u || corpo.token !== codigo) return json({ code: "otp_expired", msg: "Token has expired or is invalid" }, 403);
      return json({ access_token: "a", refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: 9999999999, user: { ...u, aud: "authenticated" } });
    }
    const admin = caminho.match(/^\/auth\/v1\/admin\/users\/(.+)$/);
    if (admin) {
      const u = estado.usuarios.get(admin[1]);
      if (!u) return json({ code: "user_not_found", msg: "User not found" }, 404);
      if (req.method === "DELETE") apagarUsuario(u.id);
      return json({ ...u, aud: "authenticated" });
    }
    if (caminho.startsWith("/rest/v1/")) return rest(req, endereco);
    throw new Error(`fetch inesperado: ${req.method} ${endereco}`);
  };

  return estado;
}
