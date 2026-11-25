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

export function checar({ data, error }) {
  if (error) throw error;
  return data;
}

// Consulta mínima: serve de /api/saude e de keep-alive do cron.
export async function pingar(env) {
  checar(await db(env).from("categorias").select("id", { count: "exact", head: true }));
}
