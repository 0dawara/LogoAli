/*
 * API de verdade (src/app.js) rodando em Node com o Supabase falso em memória,
 * para testar o frontend sem tocar no banco de produção.
 *
 *   cd backend && npm run dev:local        (porta 8787; o Vite do frontend usa o /api daqui)
 *
 * Dados: os exemplos do protótipo (prototipo/dados/catalogo.json). Código de entrada: 123456.
 * Tudo some ao parar o servidor.
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import app from "../src/app.js";
import { instalarSupabaseFalso } from "./supabase-falso.js";

const URL_SB = "https://local.supabase.test";
const CODIGO = "123456";
const PORTA = Number(process.env.PORTA || 8787);
const env = {
  SUPABASE_URL: URL_SB,
  SUPABASE_CHAVE_PUBLICA: "local",
  SUPABASE_CHAVE_SECRETA: "local",
  SESSAO_SEGREDO: "segredo-so-para-desenvolvimento-local"
};

// Converte o catálogo do protótipo (ids curtos) para o formato do banco (uuids).
const cat = JSON.parse(readFileSync(new URL("../../prototipo/dados/catalogo.json", import.meta.url), "utf8"));
const uuid = (prefixo, n) => `00000000-0000-4000-8000-${prefixo}${String(n).padStart(11, "0")}`;
const usuarios = new Map();
const idDe = new Map();
const prestadores = cat.prestadores.map((p, i) => {
  const usuario_id = uuid("a", i + 1);
  usuarios.set(usuario_id, { id: usuario_id, email: `prestador${i + 1}@exemplo.com` });
  const id = uuid("b", i + 1);
  idDe.set(p.id, id);
  return { ...p, id, usuario_id, email: `prestador${i + 1}@exemplo.com`, mostrar_email: false, aceite_lgpd_em: "2026-10-01T00:00:00Z" };
});
const servicos = cat.servicos.map((s, i) => ({ ...s, id: uuid("c", i + 1), prestador_id: idDe.get(s.prestador_id) }));

const estado = instalarSupabaseFalso({
  url: URL_SB,
  codigo: CODIGO,
  usuarios,
  banco: {
    categorias: cat.categorias.map((c, i) => ({ ...c, ordem: i + 1 })),
    bairros: cat.bairros.map((nome) => ({ nome })),
    perfis: [],
    prestadores,
    servicos
  },
  aoPedirCodigo: (email) => console.log(`código para ${email}: ${CODIGO}`)
});

createServer(async (req, res) => {
  try {
    const partes = [];
    for await (const parte of req) partes.push(parte);
    const corpo = partes.length ? Buffer.concat(partes) : undefined;
    const pedido = new Request(`http://${req.headers.host}${req.url}`, {
      method: req.method,
      headers: Object.entries(req.headers).filter(([, v]) => typeof v === "string"),
      body: ["GET", "HEAD"].includes(req.method) ? undefined : corpo
    });
    const resp = await app.fetch(pedido, env);
    res.writeHead(resp.status, [...resp.headers]);
    res.end(Buffer.from(await resp.arrayBuffer()));
  } catch (erro) {
    console.error(erro);
    res.writeHead(500).end();
  }
}).listen(PORTA, () => {
  console.log(`API local (Supabase falso) em http://localhost:${PORTA}/api — ${estado.banco.servicos.length} anúncios de exemplo`);
});
