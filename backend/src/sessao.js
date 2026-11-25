import { deleteCookie, getSignedCookie, setSignedCookie } from "hono/cookie";
import { MENSAGENS } from "../../shared/regras.js";

// Sessão própria em cookie assinado (HMAC). Os tokens do Supabase não são guardados.
const COOKIE = "la_sessao";
const TRINTA_DIAS = 60 * 60 * 24 * 30;

export async function criarSessao(c, usuarioId) {
  const expira = Date.now() + TRINTA_DIAS * 1000;
  await setSignedCookie(c, COOKIE, `${usuarioId}.${expira}`, c.env.SESSAO_SEGREDO, {
    httpOnly: true,
    secure: true, // Chrome e Edge aceitam em http://localhost
    sameSite: "Lax",
    path: "/",
    maxAge: TRINTA_DIAS
  });
}

export function encerrarSessao(c) {
  deleteCookie(c, COOKIE, { path: "/", secure: true });
}

export async function exigirSessao(c, next) {
  const valor = await getSignedCookie(c, c.env.SESSAO_SEGREDO, COOKIE);
  if (valor) {
    const corte = valor.lastIndexOf(".");
    const id = valor.slice(0, corte);
    const expira = Number(valor.slice(corte + 1));
    if (id && Date.now() <= expira) {
      c.set("usuarioId", id);
      return next();
    }
  }
  return c.json({ erro: "sem_sessao", mensagem: MENSAGENS.sem_sessao }, 401);
}
