import { soDigitos } from "../../shared/regras.js";

export const normalizar = (t) =>
  String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export function formatarTelefone(digitos) {
  const d = soDigitos(digitos).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 3) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
}

export function linkWhatsApp(servico, prestador) {
  const msg = encodeURIComponent(
    `Olá! Vi seu anúncio "${servico.titulo}" no Logo Ali e gostaria de solicitar um orçamento.`
  );
  return `https://wa.me/55${soDigitos(prestador.whatsapp)}?text=${msg}`;
}

// Compartilhar um link num grupo ou conversa (o WhatsApp pergunta para quem enviar).
export const linkCompartilhar = (texto) => `https://wa.me/?text=${encodeURIComponent(texto)}`;

export const nomeExibido = (p) => (p && (p.nome_comercial || p.nome_completo)) || "";
export const primeiroNome = (p) => String(p?.nome_completo || "").trim().split(/\s+/)[0];

export function iniciais(nome) {
  const partes = String(nome || "").trim().split(/\s+/).filter((p) => /^[A-ZÀ-Ú]/i.test(p));
  if (!partes.length) return "?";
  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}

export const listaBairros = (texto) =>
  String(texto || "").split(/[,;/]| e /).map((b) => b.trim()).filter(Boolean);

// "Messejana e mais 3 bairros": o bairro do prestador vem primeiro.
export function resumoOnde(s, p) {
  const vistos = new Set();
  const todos = [p.bairro_base, ...listaBairros(s.regiao_atendimento)]
    .filter((b) => b && !vistos.has(normalizar(b)) && vistos.add(normalizar(b)));
  if (!todos.length) return "Seu bairro";
  const resto = todos.length - 1;
  return `${todos[0]}${resto ? ` e mais ${resto} ${resto === 1 ? "bairro" : "bairros"}` : ""}`;
}

// Usa a grafia da lista oficial quando bate (ex.: "coco" vira "Cocó").
export const grafia = (bairros, t) => bairros.find((b) => normalizar(b) === normalizar(t)) || String(t || "").trim();

export function dataLegivel(iso) {
  try {
    return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  } catch (e) { return ""; }
}

// Foca (e rola até) o primeiro campo com erro, na ordem dada.
export function focarPrimeiro(erros, ordem) {
  const nome = ordem.find((n) => erros[n]);
  if (!nome) return 0;
  setTimeout(() => {
    const alvo = document.getElementById(nome) || document.querySelector(`[name="${nome}"]`);
    alvo?.focus({ preventScroll: true });
    alvo?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 0);
  return ordem.filter((n) => erros[n]).length;
}

export const textoFaltam = (n) => (n === 1 ? "Falta corrigir 1 campo." : `Faltam corrigir ${n} campos.`);

// Para onde voltar depois de entrar (ex.: o anúncio que veio por link).
const CHAVE_DESTINO = "logoali:destino";
export function guardarDestino(hash) {
  try { sessionStorage.setItem(CHAVE_DESTINO, hash); } catch (e) { /* sem armazenamento */ }
}
export function verDestino() {
  try { return sessionStorage.getItem(CHAVE_DESTINO) || ""; } catch (e) { return ""; }
}
export function tomarDestino(padrao) {
  const d = verDestino();
  try { sessionStorage.removeItem(CHAVE_DESTINO); } catch (e) { /* sem armazenamento */ }
  return d || padrao;
}
