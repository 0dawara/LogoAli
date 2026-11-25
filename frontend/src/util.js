import { soDigitos } from "../../shared/regras.js";

export const normalizar = (t) =>
  (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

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

export const nomeExibido = (p) => p.nome_comercial || p.nome_completo;
export const primeiroNome = (p) => (p.nome_completo || "").trim().split(/\s+/)[0];

export function iniciais(nome) {
  const partes = (nome || "").trim().split(/\s+/).filter((p) => /^[A-ZÀ-Ú]/.test(p));
  return ((partes[0] || "?")[0] + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}

export const listaBairros = (texto) =>
  (texto || "").split(/[,;/]| e /).map((b) => b.trim()).filter(Boolean);

export function dataLegivel(iso) {
  try {
    return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  } catch (e) { return ""; }
}

// Foca (e rola até) um campo pelo nome. Adiado um ciclo: o formulário pode estar
// desabilitado enquanto a requisição termina, e campo desabilitado não recebe foco.
export function focarCampo(nome) {
  setTimeout(() => {
    const alvo = nome === "categoria_id"
      ? document.querySelector('input[name="categoria_id"]')
      : document.getElementById(nome);
    alvo?.focus();
    alvo?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 0);
}
