/*
 * Rotas por hash e portões de acesso (RN-05).
 *   visitante  só para quem não entrou: landing, criar conta, entrar
 *   livre      qualquer um: código, termos, anúncio (sem conta vira a "porta", sem contato)
 *   sessao     entrou, mesmo sem completar a conta: boas-vindas
 *   conta      entrou e completou a conta: catálogo, anunciar, minha conta
 * Quem cai num portão volta para onde ia depois de entrar (util.guardarDestino).
 */
import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { api } from "./api.js";
import { BotaoTema } from "./componentes/BotaoTema.jsx";
import { contaCompleta, Contexto } from "./contexto.js";
import { useHash } from "./hooks.js";
import { BoasVindas, CriarConta, Entrar, Verificar } from "./telas/Acesso.jsx";
import { Detalhe, NaoEncontrado, Porta } from "./telas/Detalhe.jsx";
import { Landing, Privacidade } from "./telas/Landing.jsx";
import { guardarDestino, iniciais } from "./util.js";

const Carregando = () => <p class="estado-carregando" role="status">Carregando…</p>;

// Telas de quem entrou: baixadas só na primeira vez que alguém precisa delas.
let area = null;
function DaArea({ tela, focar, ...props }) {
  const [m, setM] = useState(area);
  const chegouDepois = useRef(!area);
  useEffect(() => {
    if (m) return;
    import("./telas/area.js").then((x) => { area = x; setM(x); });
  }, []);
  // A tela chegou depois do foco da troca de tela: leva o foco ao título agora.
  useEffect(() => {
    if (!m || !focar || !chegouDepois.current) return;
    const h1 = document.querySelector("#app h1");
    if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
  }, [m]);
  if (!m) return <Carregando />;
  const Tela = m[tela];
  return <Tela {...props} />;
}

const ROTAS = [
  { re: /^(?:inicio)?(?:\/([\w-]+))?$/, acesso: "visitante", secao: "inicio", tela: () => <Landing /> },
  { re: /^criar-conta$/, acesso: "visitante", tela: () => <CriarConta /> },
  { re: /^entrar$/, acesso: "visitante", tela: () => <Entrar /> },
  { re: /^verificar$/, acesso: "livre", tela: () => <Verificar /> },
  { re: /^privacidade$/, acesso: "livre", tela: () => <Privacidade /> },
  { re: /^servico-(.+)$/, acesso: "anuncio", secao: "servicos", tela: (m, completo) => (completo ? <Detalhe id={m[1]} /> : <Porta id={m[1]} />) },
  { re: /^boas-vindas$/, acesso: "sessao", tela: () => <BoasVindas /> },
  { re: /^servicos$/, acesso: "conta", secao: "servicos", tela: () => <DaArea tela="Home" /> },
  { re: /^anunciar(?:\/(\w+))?$/, acesso: "conta", secao: "anunciar", tela: (m) => <DaArea tela="Cadastro" sub={m[1]} focar /> },
  { re: /^publicado-(.+)$/, acesso: "conta", tela: (m) => <DaArea tela="Publicado" id={m[1]} focar /> },
  { re: /^conta$/, acesso: "conta", secao: "conta", tela: () => <DaArea tela="Conta" focar /> },
  { re: /^conta\/dados$/, acesso: "conta", secao: "conta", tela: () => <DaArea tela="Dados" focar /> },
  { re: /^editar-(.+)$/, acesso: "conta", secao: "conta", tela: (m) => <DaArea tela="EditarAnuncio" id={m[1]} focar /> }
];

// Para onde mandar quem não pode ver esta rota (ou null).
function portao(rota, hash, sessao) {
  const logado = !!sessao;
  const completo = contaCompleta(sessao);
  if (!rota) return null;
  if (rota.acesso === "visitante" && logado) return completo ? "#servicos" : "#boas-vindas";
  if (rota.acesso === "sessao" && !logado) return "#entrar";
  if (rota.acesso === "conta" && !completo) { guardarDestino(`#${hash}`); return logado ? "#boas-vindas" : "#entrar"; }
  if (rota.acesso === "anuncio" && logado && !completo) { guardarDestino(`#${hash}`); return "#boas-vindas"; }
  return null;
}

export function App() {
  const [hash, irPara] = useHash();
  const [publico, setPublico] = useState();   // { categorias, bairros }
  const [sessao, setSessao] = useState();     // undefined: carregando · null: não entrou · objeto
  const [catalogo, setCatalogo] = useState(null);
  const [falhou, setFalhou] = useState(false);
  const [aviso, setAviso] = useState({ texto: "", visivel: false });
  const [confirmacao, setConfirmacao] = useState(null);
  const principal = useRef(null);
  const dialogo = useRef(null);
  const resposta = useRef(null);
  const temporizador = useRef();
  const completo = contaCompleta(sessao);

  const recarregarSessao = useCallback(async () => {
    try {
      const eu = await api("/eu");
      setSessao(eu);
      return eu;
    } catch (e) {
      if (e.status !== 401) throw e;
      setSessao(null);
      setCatalogo(null);
      return null;
    }
  }, []);

  const recarregarCatalogo = useCallback(async () => {
    try { setCatalogo(await api("/catalogo")); } catch (e) { if (e.status === 401 || e.status === 403) await recarregarSessao(); else throw e; }
  }, [recarregarSessao]);

  // Sessão, catálogo e rota mudam juntos: nenhum portão vê "sem sessão" ainda em #conta.
  const sairDaConta = useCallback(() => { setSessao(null); setCatalogo(null); irPara("#inicio"); }, [irPara]);

  const iniciar = useCallback(() => {
    setFalhou(false);
    Promise.all([api("/publico").then(setPublico), recarregarSessao()])
      .catch((e) => { console.error(e); setFalhou(true); });
  }, [recarregarSessao]);
  useEffect(iniciar, [iniciar]);

  // O catálogo só é pedido com a conta completa (a API recusa antes disso).
  useEffect(() => {
    if (completo && !catalogo) recarregarCatalogo().catch((e) => { console.error(e); setFalhou(true); });
  }, [completo, !!catalogo]);

  const mostrarAviso = useCallback((texto) => {
    setAviso({ texto, visivel: true });
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso((a) => ({ ...a, visivel: false })), 3600);
  }, []);

  // Diálogo de confirmação: confirmar({ titulo, texto, botao, perigo }) → Promise<boolean>.
  const confirmar = useCallback((opcoes) => new Promise((resolver) => {
    resposta.current = resolver;
    setConfirmacao(opcoes);
  }), []);
  useEffect(() => {
    if (confirmacao && !dialogo.current.open) { dialogo.current.returnValue = ""; dialogo.current.showModal(); }
  }, [confirmacao]);
  // O "close" do <dialog> vem do navegador; ouvido direto no elemento, sem passar pelo Preact.
  useEffect(() => {
    const d = dialogo.current;
    const aoFechar = () => { resposta.current?.(d.returnValue === "sim"); resposta.current = null; setConfirmacao(null); };
    d.addEventListener("close", aoFechar);
    return () => d.removeEventListener("close", aoFechar);
  }, []);

  // Links com data-destino dizem para onde ir depois de criar a conta (ex.: "Criar conta e anunciar").
  useEffect(() => {
    const aoClicar = (e) => { const a = e.target.closest("[data-destino]"); if (a) guardarDestino(a.dataset.destino); };
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, []);

  const rota = ROTAS.find((r) => r.re.test(hash));
  const carregado = publico !== undefined && sessao !== undefined;
  const destino = carregado ? portao(rota, hash, sessao) : null;
  useEffect(() => { if (destino) location.replace(destino); }, [destino]);

  const precisaCatalogo = completo && (rota?.secao === "servicos");
  const pronto = carregado && !destino && !(precisaCatalogo && !catalogo);

  // A cada troca de tela: rola ao topo e leva o foco ao título (ou à seção da landing).
  useEffect(() => {
    if (!pronto) return;
    window.scrollTo(0, 0);
    const ancora = rota?.secao === "inicio" && hash.match(rota.re)[1];
    const alvo = ancora && document.getElementById(ancora);
    if (alvo) {
      alvo.scrollIntoView();
      const h2 = alvo.querySelector("h2");
      h2?.setAttribute("tabindex", "-1");
      h2?.focus({ preventScroll: true });
      return;
    }
    if (rota?.secao === "inicio" || rota?.secao === "servicos" && hash === "servicos") return;
    const h1 = principal.current?.querySelector("h1");
    if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
  }, [hash, pronto]);

  let conteudo;
  if (falhou) {
    conteudo = (
      <div class="container pagina">
        <div class="vazio" role="alert">
          <h1>Não deu para carregar o Logo Ali</h1>
          <p>Confira sua internet e tente de novo.</p>
          <div class="acoes"><button class="btn btn-primario" type="button" onClick={iniciar}>Tentar de novo</button></div>
        </div>
      </div>
    );
  } else if (!pronto) {
    conteudo = <Carregando />;
  } else {
    conteudo = <div key={hash}>{rota ? rota.tela(hash.match(rota.re), completo) : <NaoEncontrado pagina />}</div>;
  }

  const atual = (secao) => (rota?.secao === secao ? "page" : undefined);
  const nomeConta = sessao?.perfil?.nome || sessao?.email || "";

  return (
    <Contexto.Provider value={{ publico, catalogo, sessao, recarregarSessao, recarregarCatalogo, sairDaConta, mostrarAviso, confirmar }}>
      <a class="pular" href="#app" onClick={(e) => { e.preventDefault(); principal.current?.focus(); }}>Pular para o conteúdo</a>

      <header class="topo">
        <div class="container topo-in">
          <a class="marca" href={completo ? "#servicos" : "#inicio"} aria-label="Logo Ali, página inicial">
            <span class="marca-l" aria-hidden="true">L</span>
            <span class="marca-nome">Logo Ali</span>
          </a>
          <nav class="topo-nav" aria-label="Principal">
            {sessao ? (
              <>
                <a class="btn btn-texto btn-pequeno so-largo-flex" href="#servicos" aria-current={atual("servicos")}>Serviços</a>
                <BotaoTema />
                <a class="btn btn-primario btn-pequeno" href="#anunciar" aria-current={atual("anunciar")}>Anunciar</a>
                <a class="btn btn-texto btn-pequeno topo-conta" href="#conta" aria-current={atual("conta")}>
                  <span class="avatar" aria-hidden="true">{iniciais(nomeConta)}</span>
                  <span class="so-largo">Minha conta</span><span class="so-estreito visualmente-oculto">Minha conta</span>
                </a>
              </>
            ) : (
              <>
                <a class="btn btn-texto btn-pequeno so-largo-flex" href="#inicio/como-funciona">Como funciona</a>
                <a class="btn btn-texto btn-pequeno so-largo-flex" href="#inicio/categorias">Categorias</a>
                <a class="btn btn-texto btn-pequeno so-largo-flex" href="#inicio/confianca">Confiança</a>
                <BotaoTema />
                <a class="btn btn-secundario btn-pequeno" href="#entrar">Entrar</a>
                <a class="btn btn-primario btn-pequeno so-420" href="#criar-conta"><span class="so-largo">Criar minha conta</span><span class="so-estreito">Criar conta</span></a>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="app" tabIndex={-1} ref={principal}>{conteudo}</main>

      <footer class="rodape">
        <div class="container rodape-in">
          <p><strong>Logo Ali</strong> é gratuito para quem anuncia e para quem contrata. Valor e prazo você combina direto com o profissional.</p>
          <p>Projeto de extensão UNIFOR 2026.2 · ODS 8 e 17.</p>
          <p><a href="#privacidade">Termos de uso e privacidade</a></p>
        </div>
      </footer>

      <div class={`aviso${aviso.visivel ? " visivel" : ""}`} role="status" aria-live="polite">{aviso.texto}</div>

      <dialog class="dialogo" ref={dialogo} aria-labelledby="dialogo-titulo">
        <form method="dialog">
          <h2 id="dialogo-titulo">{confirmacao?.titulo}</h2>
          <p>{confirmacao?.texto}</p>
          <div class="acoes">
            <button class="btn btn-secundario" value="nao">Cancelar</button>
            <button class={`btn ${confirmacao?.perigo ? "btn-erro" : "btn-primario"}`} value="sim">{confirmacao?.botao}</button>
          </div>
        </form>
      </dialog>
    </Contexto.Provider>
  );
}
