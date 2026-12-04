/*
 * Dados fictícios no banco real (Supabase) para a apresentação.
 *
 *   cd backend
 *   npm run demo:simular                                   (mostra o que seria criado; sem rede)
 *   npm run demo:criar                                     (cria prestadores e anúncios)
 *   npm run demo:criar -- --dono seu.email+demo@gmail.com  (Seu Raimundo passa a ser desse e-mail)
 *   npm run demo:remover                                   (apaga só o que este script criou)
 *
 * Usa SUPABASE_URL e SUPABASE_CHAVE_SECRETA do backend/.env. Todo usuário criado leva
 * user_metadata.demo_logo_ali = true; é por essa marca que o --remover os encontra.
 */
import { createClient } from "@supabase/supabase-js";
import { parseArgs } from "node:util";
import { readFileSync } from "node:fs";
import { emailValido, limparPrestador, limparServico, validarPrestador, validarServico } from "../../shared/regras.js";

const MARCA = "demo_logo_ali";
const CATEGORIAS = [
  "eletrica", "hidraulica", "reformas", "refrigeracao", "limpeza", "beleza",
  "costura", "alimentacao", "aulas", "informatica", "fretes", "jardinagem"
];

const { values: args } = parseArgs({
  options: {
    remover: { type: "boolean", default: false },
    simular: { type: "boolean", default: false },
    dono: { type: "string" }
  },
  strict: true
});

const checar = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

const sair = (codigo, mensagem) => {
  if (mensagem) (codigo ? console.error : console.log)(mensagem);
  process.exitCode = codigo;
};

function montar() {
  const cat = JSON.parse(readFileSync(new URL("../../prototipo/dados/catalogo.json", import.meta.url), "utf8"));
  const dono = args.dono?.trim();

  const prestadores = cat.prestadores.map((p, i) => {
    const email = i === 0 && dono ? dono : `demo.prestador${String(i + 1).padStart(2, "0")}@example.com`;
    return {
      protoId: p.id,
      perfil: {
        nome: p.nome_completo.split(/\s+/)[0],
        cidade: p.cidade,
        bairro: p.bairro_base,
        aceite_termos_em: new Date().toISOString()
      },
      prestador: { ...limparPrestador(p), email, mostrar_email: false }
    };
  });

  const servicos = cat.servicos.map((s) => ({
    protoId: s.prestador_id,
    ref: s.id,
    servico: {
      ...limparServico(s),
      status: s.id === "s2" ? "INATIVO" : s.status,
      data_criacao: s.data_criacao,
      atualizado_em: s.data_criacao
    }
  }));

  const data = "2026-10-22T10:00:00-03:00";
  servicos.push({
    protoId: "p1",
    ref: "bloqueado",
    servico: {
      ...limparServico({
        categoria_id: "refrigeracao",
        titulo: "Conserto de geladeira e freezer",
        descricao: "Conserto geladeira, freezer e bebedouro. Troco borracha da porta e termostato e faço recarga de gás. Atendo no mesmo dia.",
        regiao_atendimento: "Messejana, Cambeba"
      }),
      status: "BLOQUEADO",
      data_criacao: data,
      atualizado_em: data
    }
  });

  return { prestadores, servicos, dono };
}

function validar({ prestadores, servicos, dono }) {
  const problemas = [];
  if (dono !== undefined && !emailValido(dono)) problemas.push(`--dono: email → "${dono}" não é um e-mail válido.`);
  for (const { protoId, prestador } of prestadores) {
    for (const [campo, msg] of Object.entries(validarPrestador(prestador))) problemas.push(`${protoId}: ${campo} → ${msg}`);
  }
  const ids = new Set(prestadores.map((p) => p.protoId));
  for (const { protoId, ref, servico } of servicos) {
    for (const [campo, msg] of Object.entries(validarServico(servico))) problemas.push(`${ref}: ${campo} → ${msg}`);
    if (!CATEGORIAS.includes(servico.categoria_id)) problemas.push(`${ref}: categoria_id → "${servico.categoria_id}" não existe.`);
    if (!ids.has(protoId)) problemas.push(`${ref}: prestador_id → "${protoId}" não existe.`);
  }
  return problemas;
}

function resumo({ prestadores, servicos }) {
  console.log("email | nome | bairro | anúncios");
  for (const { protoId, prestador: p } of prestadores) {
    const n = servicos.filter((s) => s.protoId === protoId).length;
    console.log(`${p.email} | ${p.nome_comercial || "-"} || ${p.nome_completo} | ${p.bairro_base} | ${n}`);
  }
  const porStatus = {};
  for (const { servico } of servicos) porStatus[servico.status] = (porStatus[servico.status] || 0) + 1;
  console.log(["ATIVO", "INATIVO", "BLOQUEADO"].map((s) => `${s} ${porStatus[s] || 0}`).join(", "));
}

async function usuariosDemo(sb) {
  const achados = [];
  for (let page = 1; ; page++) {
    const { data, error } = await sb.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error(error.message);
    achados.push(...data.users.filter((u) => u.user_metadata?.[MARCA] === true));
    if (data.users.length < 1000) return achados;
  }
}

async function criar(sb, { prestadores, servicos, dono }) {
  const existentes = await usuariosDemo(sb);
  if (existentes.length) {
    return sair(1, `Já existem dados de demonstração (${existentes.length} usuários). Rode "npm run demo:remover" antes.`);
  }

  const criados = [];
  try {
    const usuarioDe = new Map();
    for (const { protoId, prestador } of prestadores) {
      const { data, error } = await sb.auth.admin.createUser({
        email: prestador.email,
        email_confirm: true,
        user_metadata: { [MARCA]: true }
      });
      if (error) {
        if (dono && prestador.email === dono && (error.code === "email_exists" || error.status === 422)) {
          throw new Error("Esse e-mail já tem conta no Logo Ali. Use outro, por exemplo seu.email+demo@gmail.com.");
        }
        throw new Error(error.message);
      }
      criados.push(data.user.id);
      usuarioDe.set(protoId, data.user.id);
    }

    checar(await sb.from("perfis").insert(
      prestadores.map((p) => ({ ...p.perfil, usuario_id: usuarioDe.get(p.protoId) }))
    ));

    const linhas = checar(await sb.from("prestadores")
      .insert(prestadores.map((p) => ({ ...p.prestador, usuario_id: usuarioDe.get(p.protoId) })))
      .select("id,usuario_id"));
    const idDe = new Map();
    for (const { protoId } of prestadores) {
      idDe.set(protoId, linhas.find((l) => l.usuario_id === usuarioDe.get(protoId)).id);
    }

    checar(await sb.from("servicos").insert(
      servicos.map((s) => ({ ...s.servico, prestador_id: idDe.get(s.protoId) }))
    ));
  } catch (erro) {
    for (const id of criados) await sb.auth.admin.deleteUser(id);
    return sair(1, `Erro: ${erro.message}. Nada ficou gravado.`);
  }

  const ativos = servicos.filter((s) => s.servico.status === "ATIVO").length;
  console.log(`Criados ${prestadores.length} prestadores e ${servicos.length} anúncios (${ativos} no ar).`);
  if (dono) console.log(`Entre com ${dono} para ver "Seu Raimundo" e os anúncios pausado e ocultado.`);
}

async function remover(sb) {
  const usuarios = await usuariosDemo(sb);
  if (!usuarios.length) return sair(0, "Nenhum dado de demonstração encontrado.");
  for (const u of usuarios) {
    const { error } = await sb.auth.admin.deleteUser(u.id);
    if (error) throw new Error(error.message);
  }
  console.log(`Removidos ${usuarios.length} usuários de demonstração e os anúncios deles.`);
}

async function principal() {
  const url = process.env.SUPABASE_URL;
  const chave = process.env.SUPABASE_CHAVE_SECRETA;
  if (!args.simular && (!url || !chave)) {
    return sair(1, "Faltam SUPABASE_URL e/ou SUPABASE_CHAVE_SECRETA no backend/.env.");
  }
  const sb = args.simular
    ? null
    : createClient(url, chave, { auth: { persistSession: false, autoRefreshToken: false } });

  if (args.remover) return remover(sb);

  const dados = montar();
  const problemas = validar(dados);
  if (problemas.length) return sair(1, problemas.join("\n"));
  if (args.simular) return resumo(dados);
  return criar(sb, dados);
}

principal().catch((erro) => sair(1, `Erro: ${erro.message}`));
