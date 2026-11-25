// Funções puras e regras de validação (espelham shared/regras.js do sistema real).

export const LIMITE_DESCRICAO = 400;
export const LIMITE_SERVICOS = 10;

export const MENSAGENS = {
  nome_completo: "Informe seu nome completo.",
  nome_comercial: "Esse nome ficou longo demais. Use até 60 letras.",
  cidade: "Informe sua cidade.",
  bairro_base: "Informe o bairro onde você mora ou trabalha.",
  titulo: "Escreva o que você faz, em poucas palavras.",
  categoria_id: "Escolha a categoria do seu serviço.",
  descricao: "Conte um pouco sobre o serviço (pelo menos 20 letras).",
  regiao_atendimento: "Adicione pelo menos um bairro onde você atende.",
  whatsapp: "Por favor, informe um número de contato válido",
  whatsapp_em_uso: "Este WhatsApp já está em outro cadastro. Entre com o e-mail usado nele.",
  email: "Informe um e-mail válido. É nele que chega o código.",
  lgpd: "Marque esta opção para publicar. Sem ela o anúncio não vai ao ar.",
  codigo: "Digite os 6 números que chegaram no seu e-mail.",
  codigo_invalido: "Código errado. Confira o e-mail ou peça outro.",
  limite: "Você já tem 10 anúncios. Exclua um para criar outro.",
  nome: "Diga como podemos te chamar.",
  bairro: "Informe o bairro onde você mora.",
  termos: "Marque esta opção para criar a conta."
};

export const normalizar = (t) =>
  String(t ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export const esc = (t) =>
  String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const soDigitos = (t) => String(t ?? "").replace(/\D/g, "");

export function formatarTelefone(digitos) {
  const d = soDigitos(digitos).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 3) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
}

// RN-03: DDD (2 dígitos, sem zero inicial) + 9 dígitos começando com 9
export const telefoneValido = (t) => /^[1-9]{2}9\d{8}$/.test(soDigitos(t));
export const emailValido = (t) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(t ?? "").trim());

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

export function dataLegivel(iso) {
  try {
    return new Date(iso).toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  } catch (e) { return ""; }
}

export function novoId(prefixo) {
  const aleatorio = (window.crypto && crypto.randomUUID)
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefixo}-${aleatorio}`;
}

const entre = (v, min, max) => v.length >= min && v.length <= max;

// Valida só os campos pedidos. Recebe os valores já "limpos" (strings sem espaço nas pontas).
export function validar(v, nomes) {
  const erros = {};
  for (const n of nomes) {
    const x = typeof v[n] === "string" ? v[n].trim() : v[n];
    let ok = true;
    switch (n) {
      case "nome_completo": ok = x.split(/\s+/).filter(Boolean).length >= 2 && x.length <= 80; break;
      case "nome_comercial": ok = x.length <= 60; break;
      case "cidade": case "bairro_base": case "bairro": case "nome": ok = entre(x, 2, 60); break;
      case "termos": ok = x === true; break;
      case "titulo": ok = entre(x, 2, 70); break;
      case "categoria_id": ok = !!x; break;
      case "descricao": ok = entre(x, 20, LIMITE_DESCRICAO); break;
      case "regiao_atendimento": ok = entre(x, 2, 200); break;
      case "whatsapp": ok = telefoneValido(x); break;
      case "email": ok = emailValido(x); break;
      case "lgpd": ok = x === true; break;
    }
    if (!ok) erros[n] = MENSAGENS[n];
  }
  return erros;
}
