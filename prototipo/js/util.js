export const normalizar = (t) =>
  (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export const esc = (t) =>
  String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const soDigitos = (t) => (t || "").replace(/\D/g, "");

export function formatarTelefone(digitos) {
  const d = soDigitos(digitos).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 3) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
}

// RN-03: DDD (2 dígitos, sem zero inicial) + 9 dígitos começando com 9
export const telefoneValido = (t) => /^[1-9]{2}9\d{8}$/.test(soDigitos(t));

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

export function novoId(prefixo) {
  const aleatorio = (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
  return `${prefixo}-${aleatorio}`;
}
