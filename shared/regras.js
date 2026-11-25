/*
 * Regras de validação compartilhadas entre o frontend (feedback imediato)
 * e a API (autoridade). Os limites daqui espelham as constraints do banco.
 */
export const LIMITE_DESCRICAO = 400;
export const LIMITE_SERVICOS = 10;

export const soDigitos = (t) => String(t ?? "").replace(/\D/g, "");

// RN-03: DDD (2 dígitos, sem zero inicial) + 9 dígitos começando com 9
export const telefoneValido = (t) => /^[1-9]{2}9\d{8}$/.test(soDigitos(t));

export const emailValido = (t) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(t ?? "").trim());

export const MENSAGENS = {
  nome_completo: "Informe seu nome completo.",
  nome_comercial: "Esse nome ficou longo demais. Use até 60 letras.",
  cidade: "Informe sua cidade.",
  bairro_base: "Informe o bairro onde você mora ou trabalha.",
  titulo: "Escreva o que você faz, em poucas palavras.",
  categoria_id: "Escolha a categoria do seu serviço.",
  descricao: "Conte um pouco sobre o serviço (pelo menos 20 letras).",
  regiao_atendimento: "Informe pelo menos um bairro onde você atende.",
  whatsapp: "Por favor, informe um número de contato válido",
  email: "Informe um e-mail válido. É nele que chega o código.",
  lgpd: "Marque esta opção para publicar. Sem ela o anúncio não vai ao ar.",
  codigo: "Digite os 6 números que chegaram no seu e-mail.",
  codigo_invalido: "Código errado ou vencido. Confira o e-mail ou peça outro.",
  muitas_tentativas: "Muitas tentativas. Espere um minuto e tente de novo.",
  whatsapp_em_uso: "Este WhatsApp já está em outro cadastro. Entre com o e-mail usado nele.",
  limite: "Você já tem 10 anúncios. Exclua um para criar outro.",
  bloqueado: "Este anúncio foi ocultado pela equipe do Logo Ali e não pode ser editado.",
  sem_sessao: "Entre com seu e-mail para continuar.",
  sem_perfil: "Falta completar sua conta: informe seu bairro.",
  interno: "Algo deu errado do nosso lado. Tente de novo em instantes.",
  nome: "Diga como podemos te chamar.",
  bairro: "Informe o bairro onde você mora.",
  termos: "Marque esta opção para criar a conta."
};

// Conta de quem usa o Logo Ali (RF-09): vale para quem contrata e para quem anuncia.
export function limparPerfil(entrada = {}) {
  return {
    nome: texto(entrada.nome),
    cidade: texto(entrada.cidade),
    bairro: texto(entrada.bairro)
  };
}

export function validarPerfil(p) {
  const erros = {};
  if (!entre(p.nome, 2, 60)) erros.nome = MENSAGENS.nome;
  if (!entre(p.bairro, 2, 60)) erros.bairro = MENSAGENS.bairro;
  if (!entre(p.cidade, 2, 60)) erros.cidade = MENSAGENS.cidade;
  return erros;
}

// Só o que pode aparecer para quem não entrou: o apelido ou o primeiro nome, nunca o nome completo.
export const nomePublico = (p) =>
  texto(p?.nome_comercial) || texto(p?.nome_completo).split(/\s+/)[0] || "";

const texto = (v) => (typeof v === "string" ? v.trim() : "");

export function limparPrestador(entrada = {}) {
  return {
    nome_completo: texto(entrada.nome_completo),
    nome_comercial: texto(entrada.nome_comercial),
    cidade: texto(entrada.cidade),
    bairro_base: texto(entrada.bairro_base),
    whatsapp: soDigitos(entrada.whatsapp),
    mostrar_email: entrada.mostrar_email === true
  };
}

export function limparServico(entrada = {}) {
  return {
    titulo: texto(entrada.titulo),
    categoria_id: texto(entrada.categoria_id),
    descricao: texto(entrada.descricao),
    regiao_atendimento: texto(entrada.regiao_atendimento)
  };
}

const entre = (v, min, max) => v.length >= min && v.length <= max;

export function validarPrestador(p) {
  const erros = {};
  const palavras = p.nome_completo.split(/\s+/).filter(Boolean).length;
  if (palavras < 2 || p.nome_completo.length > 80) erros.nome_completo = MENSAGENS.nome_completo;
  if (p.nome_comercial.length > 60) erros.nome_comercial = MENSAGENS.nome_comercial;
  if (!entre(p.cidade, 2, 60)) erros.cidade = MENSAGENS.cidade;
  if (!entre(p.bairro_base, 2, 60)) erros.bairro_base = MENSAGENS.bairro_base;
  if (!telefoneValido(p.whatsapp)) erros.whatsapp = MENSAGENS.whatsapp;
  return erros;
}

export function validarServico(s) {
  const erros = {};
  if (!entre(s.titulo, 2, 70)) erros.titulo = MENSAGENS.titulo;
  if (!s.categoria_id) erros.categoria_id = MENSAGENS.categoria_id;
  if (!entre(s.descricao, 20, LIMITE_DESCRICAO)) erros.descricao = MENSAGENS.descricao;
  if (!entre(s.regiao_atendimento, 2, 200)) erros.regiao_atendimento = MENSAGENS.regiao_atendimento;
  return erros;
}
