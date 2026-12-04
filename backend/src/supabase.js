import { createClient } from "@supabase/supabase-js";

const opcoes = { persistSession: false, autoRefreshToken: false };

// Cliente administrativo (chave secreta), memoizado por isolate.
// Nunca chamar signInWithOtp/verifyOtp nele: a sessão do usuário trocaria o
// token das consultas e a RLS passaria a negar tudo.
let admin;
export const db = (env) =>
  (admin ??= createClient(env.SUPABASE_URL, env.SUPABASE_CHAVE_SECRETA, { auth: opcoes }));

// Cliente só para o fluxo de código por e-mail: um novo a cada chamada.
export const clienteAuth = (env) =>
  createClient(env.SUPABASE_URL, env.SUPABASE_CHAVE_PUBLICA, {
    auth: { ...opcoes, detectSessionInUrl: false }
  });

// O PostgREST devolve o erro como objeto simples. O Hono só passa instâncias de Error
// ao onError; o resto escapa e vira um 500 sem JSON (o site mostrava "HTTP 500").
export function checar({ data, error }) {
  if (error) {
    throw Object.assign(new Error(`${error.code || "supabase"}: ${error.message}`), {
      code: error.code, details: error.details, hint: error.hint
    });
  }
  return data;
}

// Consulta mínima: serve de /api/saude e de keep-alive do cron.
export async function pingar(env) {
  checar(await db(env).from("categorias").select("id", { count: "exact", head: true }));
}
