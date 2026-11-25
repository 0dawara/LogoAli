/*
 * Conta para todo mundo, sem senha (inspirado no fluxo de entrada do TrocaTroca):
 *   #criar-conta    nome, e-mail e aceite dos termos
 *   #entrar         e-mail
 *   #verificar      código de 6 números (no protótipo ele aparece na tela)
 *   #boas-vindas    bairro e "o que você veio fazer?" (só depois de criar a conta)
 * No celular é uma coluna só; no computador, a marca fica num painel à esquerda.
 */
import { atualizarConta, bairros, contaExiste, criarConta, entrar, eu } from "../dados.js";
import { htmlIlustracao } from "../ilustracao.js";
import {
  campo, htmlBotaoTema, htmlVoltar, ICONE, marcarErro, mostrarAviso, mostrarErros, tomarDestino, verDestino
} from "../ui.js";
import { emailValido, esc, MENSAGENS, primeiroNome, validar } from "../util.js";
import { campoCodigo, grafia, ligarCodigo } from "./campos.js";

const ESPERA_REENVIO = 30; // segundos até poder pedir outro código

// O que foi digitado passa de uma tela para a outra (ex.: de Criar conta para Entrar).
const form = { nome: "", email: "", termos: false };
// Código "enviado": { modo: "criar" | "entrar", email, nome, codigo, enviadoEm }
let pendente = null;

const LADO = {
  criar: ["Gente do seu bairro, a um toque.", "Crie sua conta para ver o contato dos profissionais e chamar no WhatsApp."],
  entrar: ["Bom te ver de novo.", "Entre com seu e-mail e continue de onde parou."],
  verificar: ["Quase lá.", "O código confirma que o e-mail é seu. Assim cada conta é de uma pessoa de verdade."],
  boasVindas: ["Falta pouco.", "Com o seu bairro, mostramos primeiro quem atende perto de você."]
};

const marca = (classe = "") => `
  <a class="marca ${classe}" href="#inicio" aria-label="Logo Ali, página inicial">
    <span class="marca-l" aria-hidden="true">L</span><span class="marca-nome">Logo Ali</span>
  </a>`;

const nota = (classe) => `<p class="acesso-nota ${classe}">${ICONE.escudo}<span>Grátis. Não pedimos cartão, CPF nem senha.</span></p>`;

function moldura(lado, conteudo, voltar = "") {
  const [titulo, texto] = LADO[lado];
  document.body.classList.add("sem-moldura");
  document.getElementById("app").innerHTML = `
    <div class="acesso">
      <aside class="acesso-lado">
        ${marca("marca-clara")}
        ${htmlIlustracao("ilu-lado")}
        <div class="acesso-lado-texto">
          <p class="acesso-lado-titulo">${titulo}</p>
          <p>${texto}</p>
        </div>
        ${nota("")}
      </aside>
      <div class="acesso-main">
        <div class="acesso-topo">${marca()}${htmlBotaoTema()}</div>
        <div class="acesso-form">
          ${voltar}
          ${conteudo}
        </div>
        ${nota("acesso-nota-celular")}
      </div>
    </div>`;
}

// ---------- Criar conta ----------

export function renderCriarConta() {
  moldura("criar", `
    <h1 class="titulo-pagina">Criar minha conta</h1>
    <p class="lead">É grátis e leva 1 minuto.</p>
    <form class="form-acesso" id="form-criar" novalidate>
      ${campo("nome", "Como podemos te chamar?",
        `<input class="entrada" id="nome" name="nome" maxlength="60" autocomplete="given-name" value="${esc(form.nome)}">`,
        "Pode ser só o primeiro nome.")}
      ${campo("email", "Seu e-mail",
        `<input class="entrada" id="email" name="email" type="email" autocomplete="email" value="${esc(form.email)}">`,
        "Mandamos um código para confirmar. Sem senha.")}
      <div class="campo" id="campo-termos">
        <label class="marcar">
          <input type="checkbox" id="termos" name="termos" aria-describedby="erro-termos" ${form.termos ? "checked" : ""}>
          <span>Li e aceito os <a href="#privacidade" target="_blank" rel="noopener">termos de uso e a política de privacidade</a>.</span>
        </label>
        <span class="erro-msg" id="erro-termos">${ICONE.alerta}<span></span></span>
      </div>
      <button class="btn btn-primario btn-grande btn-bloco" type="submit">Criar conta</button>
    </form>
    <p class="acesso-troca">Já tem conta? <a href="#entrar">Entrar</a></p>`,
    htmlVoltar("#inicio", "Início"));

  const f = document.getElementById("form-criar");
  f.addEventListener("input", (e) => {
    const el = e.target;
    form[el.name] = el.type === "checkbox" ? el.checked : el.value;
    marcarErro(el.name, "");
  });
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const ordem = ["nome", "email", "termos"];
    // E-mail que já tem conta segue o mesmo caminho: o código só entra na conta que já existe.
    if (mostrarErros(validar(form, ordem), ordem)) return;
    enviarCodigo("criar");
  });
  return "Criar minha conta | Logo Ali";
}

// ---------- Entrar ----------

export function renderEntrar() {
  moldura("entrar", `
    <h1 class="titulo-pagina">Entrar</h1>
    <p class="lead">Sem senha: mandamos um código para o seu e-mail.</p>
    <form class="form-acesso" id="form-entrar" novalidate>
      ${campo("email", "Seu e-mail",
        `<input class="entrada" id="email" name="email" type="email" autocomplete="email" value="${esc(form.email)}">`)}
      <button class="btn btn-primario btn-grande btn-bloco" type="submit">Receber código</button>
    </form>
    <p class="acesso-troca">Ainda não tem conta? <a href="#criar-conta">Criar minha conta</a></p>`,
    htmlVoltar("#inicio", "Início"));

  const email = document.getElementById("email");
  email.addEventListener("input", () => { form.email = email.value; marcarErro("email", ""); });
  document.getElementById("form-entrar").addEventListener("submit", (e) => {
    e.preventDefault();
    // Não diz se o e-mail tem conta: a próxima tela é a mesma nos dois casos.
    if (!emailValido(form.email)) { marcarErro("email", MENSAGENS.email); email.focus(); return; }
    enviarCodigo("entrar");
  });
  return "Entrar | Logo Ali";
}

// ---------- Código ----------

const novoCodigo = () => String(Math.floor(100000 + Math.random() * 900000));

// Simula o servidor: "criar" sempre manda o código; "entrar" só manda se a conta existir.
const gerarCodigo = (modo, email) => (modo === "criar" || contaExiste(email) ? novoCodigo() : null);

function enviarCodigo(modo) {
  const email = form.email.trim().toLowerCase();
  pendente = { modo, email, nome: form.nome.trim(), codigo: gerarCodigo(modo, email), enviadoEm: Date.now() };
  location.hash = "#verificar";
}

let relogio;

export function renderVerificar() {
  if (!pendente) { location.replace("#entrar"); return null; }
  const voltarPara = pendente.modo === "criar" ? "#criar-conta" : "#entrar";

  moldura("verificar", `
    <span class="icone-redondo" aria-hidden="true">${ICONE.email}</span>
    <h1 class="titulo-pagina">Confira seu e-mail</h1>
    <p class="lead">${pendente.modo === "criar"
      ? `Enviamos um código de 6 números para <strong>${esc(pendente.email)}</strong>.`
      : `Se <strong>${esc(pendente.email)}</strong> tiver conta no Logo Ali, o código de 6 números chega em instantes.`}</p>
    <form class="form-acesso" id="form-codigo" novalidate>
      ${campoCodigo(pendente.codigo)}
      <button class="btn btn-primario btn-grande btn-bloco" type="submit">Confirmar</button>
    </form>
    <p class="acesso-troca">Não chegou? Olhe a caixa de spam ou <button class="link-botao" type="button" id="reenviar"></button></p>
    <p class="acesso-troca">${pendente.modo === "criar"
      ? `Digitou o e-mail errado? <a href="${voltarPara}">Voltar e corrigir</a>`
      : `E-mail errado? <a href="#entrar">Corrigir</a> · Ainda não tem conta? <a href="#criar-conta">Criar conta</a>`}</p>`,
    htmlVoltar(voltarPara, "Voltar"));

  const entrada = ligarCodigo();
  const reenviar = document.getElementById("reenviar");
  clearInterval(relogio);
  const atualizarRelogio = () => {
    if (!document.body.contains(reenviar)) { clearInterval(relogio); return; }
    const falta = ESPERA_REENVIO - Math.floor((Date.now() - pendente.enviadoEm) / 1000);
    reenviar.disabled = falta > 0;
    reenviar.textContent = falta > 0 ? `reenvie em 0:${String(falta).padStart(2, "0")}` : "reenvie o código";
  };
  atualizarRelogio();
  relogio = setInterval(atualizarRelogio, 1000);

  reenviar.addEventListener("click", () => {
    pendente.codigo = gerarCodigo(pendente.modo, pendente.email);
    pendente.enviadoEm = Date.now();
    const simulado = document.getElementById("codigo-simulado");
    if (simulado) simulado.textContent = pendente.codigo;
    entrada.value = "";
    entrada.focus();
    atualizarRelogio();
    mostrarAviso("Enviamos um código novo.");
  });

  document.getElementById("form-codigo").addEventListener("submit", (e) => {
    e.preventDefault();
    const erro = entrada.value.length !== 6 ? MENSAGENS.codigo : entrada.value !== pendente.codigo ? MENSAGENS.codigo_invalido : "";
    if (erro) { marcarErro("codigo", erro); entrada.focus(); return; }
    const { modo, email, nome } = pendente;
    pendente = null;
    clearInterval(relogio);
    Object.assign(form, { nome: "", email: "", termos: false });
    if (modo === "criar" && !contaExiste(email)) {
      criarConta({ email, nome });
      location.hash = "#boas-vindas";
      mostrarAviso("Conta criada. Falta só o seu bairro.");
    } else if (modo === "criar") {
      // O código provou que o e-mail é da pessoa: entra na conta que ela já tinha.
      entrar(email);
      location.hash = tomarDestino("#servicos");
      mostrarAviso("Esse e-mail já tinha conta. Pronto, você entrou.");
    } else {
      entrar(email);
      location.hash = tomarDestino("#servicos");
      mostrarAviso("Pronto, você entrou.");
    }
  });
  return "Confira seu e-mail | Logo Ali";
}

// ---------- Boas-vindas (completar a conta) ----------

export function renderBoasVindas() {
  const e = eu();
  const v = { bairro: e.conta.bairro || "", cidade: e.conta.cidade || "Fortaleza" };
  const quer = verDestino() === "#anunciar" ? "anunciar" : "encontrar";
  const nome = esc(e.conta.nome || primeiroNome(e.prestador) || "");

  moldura("boasVindas", `
    <p class="sobretitulo">Último passo</p>
    <h1 class="titulo-pagina">${nome ? `Onde você mora, ${nome}?` : "Onde você mora?"}</h1>
    <p class="lead">Assim mostramos primeiro quem atende perto de você.</p>
    <form class="form-acesso" id="form-boas-vindas" novalidate>
      <div class="duas-col">
        ${campo("bairro", "Bairro",
          `<input class="entrada" id="bairro" name="bairro" list="lista-bairros" autocomplete="off" value="${esc(v.bairro)}">`)}
        ${campo("cidade", "Cidade",
          `<input class="entrada" id="cidade" name="cidade" autocomplete="address-level2" value="${esc(v.cidade)}">`)}
      </div>
      <datalist id="lista-bairros">${bairros().map((b) => `<option value="${esc(b)}">`).join("")}</datalist>
      <p class="nota-calma">${ICONE.cadeado}<span>Não pedimos endereço, e seu bairro não aparece para ninguém.</span></p>

      <fieldset class="grupo">
        <legend class="rotulo">O que você veio fazer?</legend>
        <div class="escolhas">
          <label class="escolha">
            <input type="radio" name="quer" value="encontrar" ${quer === "encontrar" ? "checked" : ""}>
            <span>${ICONE.busca}<b>Encontrar quem faça um serviço</b><small>Ver quem atende no seu bairro</small></span>
          </label>
          <label class="escolha">
            <input type="radio" name="quer" value="anunciar" ${quer === "anunciar" ? "checked" : ""}>
            <span>${ICONE.megafone}<b>Anunciar o que eu faço</b><small>Criar meu anúncio grátis</small></span>
          </label>
        </div>
      </fieldset>
      <button class="btn btn-primario btn-grande btn-bloco" type="submit">Começar</button>
    </form>`);

  const f = document.getElementById("form-boas-vindas");
  f.addEventListener("input", (ev) => { if (ev.target.name in v) { v[ev.target.name] = ev.target.value; marcarErro(ev.target.name, ""); } });
  f.bairro.addEventListener("change", () => { f.bairro.value = grafia(f.bairro.value); v.bairro = f.bairro.value; });
  f.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const ordem = ["bairro", "cidade"];
    if (mostrarErros(validar(v, ordem), ordem)) return;
    atualizarConta({ bairro: grafia(v.bairro), cidade: v.cidade.trim() });
    const escolha = f.querySelector('input[name="quer"]:checked').value;
    const destino = tomarDestino("");
    location.hash = escolha === "anunciar" ? "#anunciar" : destino && destino !== "#anunciar" ? destino : "#servicos";
  });
  return "Boas-vindas | Logo Ali";
}
