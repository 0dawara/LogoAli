/*
 * Conta para todo mundo, sem senha (RF-09):
 *   #criar-conta  nome, e-mail e aceite dos termos
 *   #entrar       e-mail
 *   #verificar    código de 6 números
 *   #boas-vindas  bairro, cidade e "O que você veio fazer?" (e o que faltar: nome, aceite)
 * As respostas não dizem se um e-mail tem conta: a API responde igual nos dois casos.
 */
import { useContext, useEffect, useState } from "preact/hooks";
import { MENSAGENS, emailValido, limparPerfil, validarPerfil } from "../../../shared/regras.js";
import { api } from "../api.js";
import { BotaoTema } from "../componentes/BotaoTema.jsx";
import { Campo, Erro, Voltar } from "../componentes/Campo.jsx";
import { CampoCodigo, ListaBairros } from "../componentes/Campos.jsx";
import { Ilustracao } from "../componentes/Ilustracao.jsx";
import { Contexto } from "../contexto.js";
import { useClasseNoCorpo, useTitulo } from "../hooks.js";
import { Icone } from "../icones.jsx";
import { focarPrimeiro, grafia, tomarDestino, verDestino } from "../util.js";

const ESPERA_REENVIO = 30; // segundos até poder pedir outro código

// O que foi digitado passa de uma tela para a outra (ex.: de Criar conta para Entrar).
const form = { nome: "", email: "", termos: false };
// Código pedido: { modo: "criar" | "entrar", email, enviadoEm }
let pendente = null;
// O que a pessoa já informou ao criar a conta, para não pedir de novo nas boas-vindas.
let inicio = { nome: "", aceitou: false };

const LADO = {
  criar: ["Gente do seu bairro, a um toque.", "Crie sua conta para ver o contato dos profissionais e chamar no WhatsApp."],
  entrar: ["Bom te ver de novo.", "Entre com seu e-mail e continue de onde parou."],
  verificar: ["Quase lá.", "O código confirma que o e-mail é seu. Assim cada conta é de uma pessoa de verdade."],
  boasVindas: ["Falta pouco.", "Com o seu bairro, mostramos primeiro quem atende perto de você."]
};

const Marca = ({ clara }) => (
  <a class={`marca${clara ? " marca-clara" : ""}`} href="#inicio" aria-label="Logo Ali, página inicial">
    <span class="marca-l" aria-hidden="true">L</span><span class="marca-nome">Logo Ali</span>
  </a>
);

const Nota = ({ classe = "" }) => (
  <p class={`acesso-nota ${classe}`}><Icone nome="escudo" /><span>Grátis. Não pedimos cartão, CPF nem senha.</span></p>
);

function Moldura({ lado, voltar, children }) {
  useClasseNoCorpo("sem-moldura");
  const [titulo, texto] = LADO[lado];
  return (
    <div class="acesso">
      <aside class="acesso-lado">
        <Marca clara />
        <Ilustracao classe="ilu-lado" />
        <div class="acesso-lado-texto">
          <p class="acesso-lado-titulo">{titulo}</p>
          <p>{texto}</p>
        </div>
        <Nota />
      </aside>
      <div class="acesso-main">
        <div class="acesso-topo"><Marca /><BotaoTema /></div>
        <div class="acesso-form">
          {voltar}
          {children}
        </div>
        <Nota classe="acesso-nota-celular" />
      </div>
    </div>
  );
}

// Pede o código à API. A resposta é sempre a mesma; só muda se o e-mail for inválido ou houver excesso de tentativas.
async function pedirCodigo(modo, email) {
  await api("/auth/codigo", { metodo: "POST", corpo: { email, modo } });
  pendente = { modo, email, enviadoEm: Date.now() };
}

function erroDaApi(e, mostrarAviso, setErros, campo = "email") {
  if (e.campos) setErros(e.campos);
  else if (e.status === 429) setErros({ [campo]: e.message });
  else mostrarAviso(e.message);
}

// ---------- Criar conta ----------

export function CriarConta() {
  const { mostrarAviso } = useContext(Contexto);
  useTitulo("Criar minha conta | Logo Ali");
  const [v, setV] = useState({ ...form });
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const mudar = (nome, valor) => {
    form[nome] = valor;
    setV((a) => ({ ...a, [nome]: valor }));
    setErros((e) => ({ ...e, [nome]: undefined }));
  };

  async function enviar(e) {
    e.preventDefault();
    const achados = {};
    if (v.nome.trim().length < 2 || v.nome.trim().length > 60) achados.nome = MENSAGENS.nome;
    if (!emailValido(v.email)) achados.email = MENSAGENS.email;
    if (!v.termos) achados.termos = MENSAGENS.termos;
    setErros(achados);
    if (focarPrimeiro(achados, ["nome", "email", "termos"])) return;
    setEnviando(true);
    try {
      await pedirCodigo("criar", v.email.trim().toLowerCase());
      inicio = { nome: v.nome.trim(), aceitou: true };
      location.hash = "#verificar";
    } catch (erro) {
      erroDaApi(erro, mostrarAviso, setErros);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Moldura lado="criar" voltar={<Voltar href="#inicio">Início</Voltar>}>
      <h1 class="titulo-pagina">Criar minha conta</h1>
      <p class="lead">É grátis e leva 1 minuto.</p>
      <form class="form-acesso" onSubmit={enviar} noValidate>
        <Campo nome="nome" rotulo="Como podemos te chamar?" dica="Pode ser só o primeiro nome." erro={erros.nome}>
          {(a) => <input class="entrada" {...a} maxLength={60} autocomplete="given-name" value={v.nome} onInput={(e) => mudar("nome", e.currentTarget.value)} />}
        </Campo>
        <Campo nome="email" rotulo="Seu e-mail" dica="Mandamos um código para confirmar. Sem senha." erro={erros.email}>
          {(a) => <input class="entrada" {...a} type="email" autocomplete="email" value={v.email} onInput={(e) => mudar("email", e.currentTarget.value)} />}
        </Campo>
        <div class={`campo${erros.termos ? " invalido" : ""}`} id="campo-termos">
          <label class="marcar">
            <input type="checkbox" id="termos" name="termos" aria-describedby="erro-termos" checked={v.termos} onChange={(e) => mudar("termos", e.currentTarget.checked)} />
            <span>Li e aceito os <a href="#privacidade" target="_blank" rel="noopener">termos de uso e a política de privacidade</a>.</span>
          </label>
          <Erro nome="termos" erro={erros.termos} />
        </div>
        <button class="btn btn-primario btn-grande btn-bloco" type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Criar conta"}</button>
      </form>
      <p class="acesso-troca">Já tem conta? <a href="#entrar">Entrar</a></p>
    </Moldura>
  );
}

// ---------- Entrar ----------

export function Entrar() {
  const { mostrarAviso } = useContext(Contexto);
  useTitulo("Entrar | Logo Ali");
  const [email, setEmail] = useState(form.email);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);

  async function enviar(e) {
    e.preventDefault();
    if (!emailValido(email)) { setErros({ email: MENSAGENS.email }); focarPrimeiro({ email: 1 }, ["email"]); return; }
    setEnviando(true);
    try {
      await pedirCodigo("entrar", email.trim().toLowerCase());
      location.hash = "#verificar";
    } catch (erro) {
      erroDaApi(erro, mostrarAviso, setErros);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Moldura lado="entrar" voltar={<Voltar href="#inicio">Início</Voltar>}>
      <h1 class="titulo-pagina">Entrar</h1>
      <p class="lead">Sem senha: mandamos um código para o seu e-mail.</p>
      <form class="form-acesso" onSubmit={enviar} noValidate>
        <Campo nome="email" rotulo="Seu e-mail" erro={erros.email}>
          {(a) => (
            <input class="entrada" {...a} type="email" autocomplete="email" value={email}
              onInput={(e) => { setEmail(e.currentTarget.value); form.email = e.currentTarget.value; setErros({}); }} />
          )}
        </Campo>
        <button class="btn btn-primario btn-grande btn-bloco" type="submit" disabled={enviando}>{enviando ? "Enviando…" : "Receber código"}</button>
      </form>
      <p class="acesso-troca">Ainda não tem conta? <a href="#criar-conta">Criar minha conta</a></p>
    </Moldura>
  );
}

// ---------- Código ----------

export function Verificar() {
  const { mostrarAviso, recarregarSessao } = useContext(Contexto);
  useTitulo("Confira seu e-mail | Logo Ali");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [agora, setAgora] = useState(Date.now());

  useEffect(() => {
    if (!pendente) { location.replace("#entrar"); return; }
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!pendente) return null;

  const falta = Math.max(0, ESPERA_REENVIO - Math.floor((agora - pendente.enviadoEm) / 1000));
  const criando = pendente.modo === "criar";

  async function reenviar() {
    try {
      await pedirCodigo(pendente.modo, pendente.email);
      setAgora(Date.now());
      setCodigo("");
      mostrarAviso("Pedimos um código novo.");
      document.getElementById("codigo")?.focus();
    } catch (e) {
      mostrarAviso(e.message);
    }
  }

  async function confirmar(e) {
    e.preventDefault();
    if (codigo.length !== 6) { setErro(MENSAGENS.codigo); document.getElementById("codigo")?.focus(); return; }
    setEnviando(true);
    try {
      const { perfil } = await api("/auth/verificar", { metodo: "POST", corpo: { email: pendente.email, codigo } });
      const modo = pendente.modo;
      pendente = null;
      Object.assign(form, { nome: "", email: "", termos: false });
      await recarregarSessao();
      if (perfil?.aceite_termos_em) {
        location.hash = tomarDestino("#servicos");
        mostrarAviso(modo === "criar" ? "Esse e-mail já tinha conta. Pronto, você entrou." : "Pronto, você entrou.");
      } else {
        location.hash = "#boas-vindas";
        if (modo === "criar") mostrarAviso("Conta criada. Falta só o seu bairro.");
      }
    } catch (erroApi) {
      setErro(erroApi.campos?.codigo || erroApi.message);
      document.getElementById("codigo")?.focus();
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Moldura lado="verificar" voltar={<Voltar href={criando ? "#criar-conta" : "#entrar"}>Voltar</Voltar>}>
      <span class="icone-redondo" aria-hidden="true"><Icone nome="email" /></span>
      <h1 class="titulo-pagina">Confira seu e-mail</h1>
      <p class="lead">
        {criando
          ? <>Enviamos um código de 6 números para <strong>{pendente.email}</strong>.</>
          : <>Se <strong>{pendente.email}</strong> tiver conta no Logo Ali, o código de 6 números chega em instantes.</>}
      </p>
      <form class="form-acesso" onSubmit={confirmar} noValidate>
        <CampoCodigo valor={codigo} erro={erro} mudar={(c) => { setCodigo(c); setErro(""); }} />
        <button class="btn btn-primario btn-grande btn-bloco" type="submit" disabled={enviando}>{enviando ? "Conferindo…" : "Confirmar"}</button>
      </form>
      <p class="acesso-troca">
        Não chegou? Olhe a caixa de spam ou{" "}
        <button class="link-botao" type="button" disabled={falta > 0} onClick={reenviar}>
          {falta > 0 ? `reenvie em 0:${String(falta).padStart(2, "0")}` : "reenvie o código"}
        </button>
      </p>
      <p class="acesso-troca">
        {criando
          ? <>Digitou o e-mail errado? <a href="#criar-conta">Voltar e corrigir</a></>
          : <>E-mail errado? <a href="#entrar">Corrigir</a> · Ainda não tem conta? <a href="#criar-conta">Criar conta</a></>}
      </p>
    </Moldura>
  );
}

// ---------- Boas-vindas (completar a conta) ----------

export function BoasVindas() {
  const { publico, sessao, recarregarSessao, mostrarAviso } = useContext(Contexto);
  useTitulo("Boas-vindas | Logo Ali");
  const perfil = sessao.perfil;
  // Pede só o que falta: nome (se ainda não sabemos) e aceite (se ainda não houve).
  const pedeNome = !perfil?.nome && !inicio.nome;
  const pedeAceite = !perfil?.aceite_termos_em && !inicio.aceitou;
  const [v, setV] = useState({
    nome: perfil?.nome || inicio.nome || "",
    bairro: perfil?.bairro || "",
    cidade: perfil?.cidade || "Fortaleza",
    termos: false,
    quer: verDestino() === "#anunciar" ? "anunciar" : "encontrar"
  });
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const mudar = (nome, valor) => { setV((a) => ({ ...a, [nome]: valor })); setErros((e) => ({ ...e, [nome]: undefined })); };
  const nome = v.nome.trim();

  async function enviar(e) {
    e.preventDefault();
    const dados = limparPerfil({ ...v, bairro: grafia(publico.bairros, v.bairro) });
    const achados = validarPerfil(dados);
    if (pedeAceite && !v.termos) achados.termos = MENSAGENS.termos;
    setErros(achados);
    if (focarPrimeiro(achados, ["nome", "bairro", "cidade", "termos"])) return;
    setEnviando(true);
    try {
      await api("/eu", { metodo: "PUT", corpo: { ...dados, aceite_termos: !pedeAceite || v.termos } });
      inicio = { nome: "", aceitou: false };
      await recarregarSessao();
      const destino = tomarDestino("");
      location.hash = v.quer === "anunciar" ? "#anunciar" : destino && destino !== "#anunciar" ? destino : "#servicos";
    } catch (erro) {
      erroDaApi(erro, mostrarAviso, setErros, "bairro");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Moldura lado="boasVindas">
      <p class="sobretitulo">Último passo</p>
      <h1 class="titulo-pagina">{nome && !pedeNome ? `Onde você mora, ${nome}?` : "Onde você mora?"}</h1>
      <p class="lead">Assim mostramos primeiro quem atende perto de você.</p>
      <form class="form-acesso" onSubmit={enviar} noValidate>
        {pedeNome && (
          <Campo nome="nome" rotulo="Como podemos te chamar?" erro={erros.nome}>
            {(a) => <input class="entrada" {...a} maxLength={60} autocomplete="given-name" value={v.nome} onInput={(e) => mudar("nome", e.currentTarget.value)} />}
          </Campo>
        )}
        <div class="duas-col">
          <Campo nome="bairro" rotulo="Bairro" erro={erros.bairro}>
            {(a) => (
              <input class="entrada" {...a} list="lista-bairros" autocomplete="off" value={v.bairro}
                onInput={(e) => mudar("bairro", e.currentTarget.value)} onChange={(e) => mudar("bairro", grafia(publico.bairros, e.currentTarget.value))} />
            )}
          </Campo>
          <Campo nome="cidade" rotulo="Cidade" erro={erros.cidade}>
            {(a) => <input class="entrada" {...a} autocomplete="address-level2" value={v.cidade} onInput={(e) => mudar("cidade", e.currentTarget.value)} />}
          </Campo>
        </div>
        <ListaBairros bairros={publico.bairros} />
        <p class="nota-calma"><Icone nome="cadeado" /><span>Não pedimos endereço, e seu bairro não aparece para ninguém.</span></p>

        <fieldset class="grupo">
          <legend class="rotulo">O que você veio fazer?</legend>
          <div class="escolhas">
            <label class="escolha">
              <input type="radio" name="quer" value="encontrar" checked={v.quer === "encontrar"} onChange={() => mudar("quer", "encontrar")} />
              <span><Icone nome="busca" /><b>Encontrar quem faça um serviço</b><small>Ver quem atende no seu bairro</small></span>
            </label>
            <label class="escolha">
              <input type="radio" name="quer" value="anunciar" checked={v.quer === "anunciar"} onChange={() => mudar("quer", "anunciar")} />
              <span><Icone nome="megafone" /><b>Anunciar o que eu faço</b><small>Criar meu anúncio grátis</small></span>
            </label>
          </div>
        </fieldset>

        {pedeAceite && (
          <div class={`campo${erros.termos ? " invalido" : ""}`} id="campo-termos">
            <label class="marcar">
              <input type="checkbox" id="termos" name="termos" aria-describedby="erro-termos" checked={v.termos} onChange={(e) => mudar("termos", e.currentTarget.checked)} />
              <span>Li e aceito os <a href="#privacidade" target="_blank" rel="noopener">termos de uso e a política de privacidade</a>.</span>
            </label>
            <Erro nome="termos" erro={erros.termos} />
          </div>
        )}
        <button class="btn btn-primario btn-grande btn-bloco" type="submit" disabled={enviando}>{enviando ? "Salvando…" : "Começar"}</button>
      </form>
    </Moldura>
  );
}
