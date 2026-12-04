/*
 * Captura as telas reais do Logo Ali para a apresentação (docs/apresentacoes/telas/capturas).
 *
 * Roda contra o site local com a API e o Supabase falso (nenhum dado real):
 *   1. cd backend && npm run dev:local      (API em :8787, código de entrada 123456)
 *   2. cd frontend && npm run dev           (site em :5173)
 *   3. npm install -g playwright && npx playwright install chromium   (uma vez)
 *   4. node docs/apresentacoes/telas/capturas.mjs         (na raiz do repositório)
 *
 * Reinicie a API local antes de rodar de novo: as contas criadas aqui ficam na memória dela.
 * Prefixo d- = computador (1440×900), m- = celular (390×844).
 */
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const require = createRequire(execSync("npm root -g").toString().trim() + "/");
import { mkdirSync } from "node:fs";
const { chromium } = require("playwright");

const BASE = "http://localhost:5173/";
const OUT = process.argv[2] ?? fileURLToPath(new URL("./capturas", import.meta.url));
mkdirSync(OUT, { recursive: true });
const SERV1 = "00000000-0000-4000-8000-c00000000001";

const browser = await chromium.launch();
const espera = (p, ms = 450) => p.waitForTimeout(ms);
async function foto(p, nome, opts = {}) {
  await p.mouse.move(2, 2);
  await p.addStyleTag({ content: ".aviso{display:none!important}" });
  await espera(p);
  await p.screenshot({ path: `${OUT}/${nome}.jpg`, type: "jpeg", quality: 86, ...opts });
  console.log("ok", nome);
}
async function ir(p, hash) {
  await p.goto(BASE + hash);
  await p.waitForLoadState("networkidle");
  await espera(p, 300);
}
async function rolarPara(p, sel) {
  await p.locator(sel).first().evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 70));
}

async function contexto(opts) {
  const ctx = await browser.newContext({ locale: "pt-BR", ...opts });
  return ctx;
}

async function entrarComConta(p, { nome, email, quer = "encontrar", bairro = "Messejana" }) {
  await ir(p, "#criar-conta");
  await p.fill("#nome", nome);
  await p.fill("#email", email);
  await p.check("#termos");
  return async (fotos = {}) => {
    if (fotos.criar) await foto(p, fotos.criar);
    await p.click("button[type=submit]");
    await p.waitForSelector("#codigo");
    await p.fill("#codigo", "123456");
    if (fotos.codigo) await foto(p, fotos.codigo);
    await p.click("button[type=submit]");
    await p.waitForSelector("#bairro");
    await p.fill("#bairro", bairro);
    await p.fill("#cidade", "Fortaleza");
    await p.check(`input[name=quer][value=${quer}]`);
    if (fotos.boasVindas) await foto(p, fotos.boasVindas);
    await p.click("button[type=submit]");
    await p.waitForLoadState("networkidle");
    await espera(p, 600);
  };
}

// ---------- Desktop, tema claro ----------
{
  const ctx = await contexto({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, colorScheme: "light" });
  const p = await ctx.newPage();
  await ir(p, "");
  await foto(p, "d-landing-hero");
  for (const [sec, nome] of [["#como-funciona", "d-landing-como"], ["#categorias", "d-landing-categorias"], ["#confianca", "d-landing-confianca"]]) {
    await ir(p, "#inicio/" + sec.slice(1));
    await espera(p, 700);
    await foto(p, nome);
  }
  await foto(p, "d-landing-inteira", { fullPage: true });

  // Anúncio aberto por link, sem conta
  await ir(p, "#servico-" + SERV1);
  await foto(p, "d-porta");

  // Criar conta → código → bairro (quer anunciar)
  const seguir = await entrarComConta(p, { nome: "Raimundo", email: "raimundo@exemplo.com", quer: "anunciar" });
  await seguir({ criar: "d-criar-conta", codigo: "d-codigo", boasVindas: "d-boas-vindas" });

  // Cadastro em etapas
  await p.waitForSelector("#titulo");
  await p.fill("#titulo", "Instalação elétrica e troca de disjuntores");
  await p.check("input[name=categoria_id][value=eletrica]", { force: true });
  await p.fill("#descricao", "Eletricista com 15 anos de ofício. Instalo tomadas, chuveiros, ventiladores de teto e troco disjuntores. Atendo no mesmo dia.");
  await foto(p, "d-anunciar-1");
  await p.click("button[type=submit]");
  await p.waitForSelector("#regiao_atendimento");
  for (const b of ["Messejana", "Cambeba", "Passaré"]) {
    await p.fill("#regiao_atendimento", b);
    await p.locator("#campo-regiao_atendimento button.btn-secundario").click();
  }
  await foto(p, "d-anunciar-2");
  await p.click("button[type=submit]");
  await p.waitForSelector("#whatsapp");
  await p.fill("#nome_completo", "Raimundo Nonato da Silva");
  await p.fill("#whatsapp", "85988887777");
  await foto(p, "d-anunciar-3");
  await p.click("button[type=submit]");
  await p.waitForSelector("#lgpd");
  await p.check("#lgpd");
  await foto(p, "d-anunciar-revisar");
  await p.click("button[type=submit]");
  await p.waitForURL(/publicado-/);
  await foto(p, "d-publicado");

  // Catálogo
  await ir(p, "#servicos");
  await foto(p, "d-catalogo");
  await p.fill("#busca-texto", "bolo");
  await espera(p, 500);
  await foto(p, "d-catalogo-busca");
  await p.fill("#busca-texto", "");
  await p.locator(".chips .chip", { hasText: "Beleza" }).click();
  await foto(p, "d-catalogo-categoria");

  // Detalhe com contato
  await ir(p, "#servico-" + SERV1);
  await foto(p, "d-detalhe");
  await ir(p, "#servico-00000000-0000-4000-8000-c00000000005");
  await foto(p, "d-detalhe-bolo");

  // Minha conta
  await ir(p, "#conta");
  await foto(p, "d-conta");
  await ir(p, "#conta/dados");
  await foto(p, "d-conta-dados");

  // Tema escuro
  await ir(p, "#servicos");
  await p.click("button[aria-label='Tema escuro']");
  await foto(p, "d-escuro-catalogo");
  await ir(p, "#servico-" + SERV1);
  await foto(p, "d-escuro-detalhe");
  await ctx.close();
}

// ---------- Desktop, tema escuro (landing) ----------
{
  const ctx = await contexto({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1.5, colorScheme: "dark" });
  const p = await ctx.newPage();
  await ir(p, "");
  await foto(p, "d-escuro-landing");
  await ir(p, "#entrar");
  await foto(p, "d-escuro-entrar");
  await ctx.close();
}

// ---------- Celular ----------
{
  const ctx = await contexto({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "light" });
  const p = await ctx.newPage();
  await ir(p, "");
  await foto(p, "m-landing");
  await ir(p, "#servico-" + SERV1);
  await foto(p, "m-porta");
  const seguir = await entrarComConta(p, { nome: "Camila", email: "camila@exemplo.com", quer: "encontrar", bairro: "Montese" });
  await seguir({ criar: "m-criar-conta", codigo: "m-codigo", boasVindas: "m-boas-vindas" });
  await ir(p, "#servicos");
  await foto(p, "m-catalogo");
  await ir(p, "#servico-" + SERV1);
  await foto(p, "m-detalhe");
  await ir(p, "#anunciar");
  await p.waitForSelector("#titulo");
  await foto(p, "m-anunciar-1");
  await ir(p, "#conta");
  await foto(p, "m-conta");
  await ctx.close();
}
{
  const ctx = await contexto({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark" });
  const p = await ctx.newPage();
  await ir(p, "");
  await foto(p, "m-escuro-landing");
  const seguir = await entrarComConta(p, { nome: "Joana", email: "joana@exemplo.com", quer: "encontrar", bairro: "Montese" });
  await seguir();
  await ir(p, "#servicos");
  await foto(p, "m-escuro-catalogo");
  await ir(p, "#servico-" + SERV1);
  await foto(p, "m-escuro-detalhe");
  await ir(p, "#anunciar");
  await p.waitForSelector("#titulo");
  await foto(p, "m-escuro-anunciar-1");
  await ctx.close();
}
await browser.close();
