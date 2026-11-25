import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import { api, lerDica } from "./api.js";
import { Contexto } from "./contexto.js";
import { useHash } from "./hooks.js";
import { Cadastro } from "./telas/Cadastro.jsx";
import { Detalhe } from "./telas/Detalhe.jsx";
import { EditarAnuncio } from "./telas/EditarAnuncio.jsx";
import { Entrar } from "./telas/Entrar.jsx";
import { Home } from "./telas/Home.jsx";
import { MeuPerfil } from "./telas/MeuPerfil.jsx";
import { MeusAnuncios } from "./telas/MeusAnuncios.jsx";
import { NaoEncontrado } from "./telas/NaoEncontrado.jsx";

function escolherTela(hash) {
  if (hash === "" || hash === "inicio") return <Home />;
  if (hash.startsWith("servico-")) return <Detalhe id={hash.slice("servico-".length)} />;
  if (hash === "anunciar") return <Cadastro />;
  if (hash.startsWith("editar-")) return <EditarAnuncio id={hash.slice("editar-".length)} />;
  if (hash === "entrar") return <Entrar />;
  if (hash === "meus-anuncios") return <MeusAnuncios />;
  if (hash === "meu-perfil") return <MeuPerfil />;
  return <NaoEncontrado />;
}

export function App() {
  const hash = useHash();
  const [catalogo, setCatalogo] = useState(null);
  const [falhou, setFalhou] = useState(false);
  const [dica, setDica] = useState(lerDica);
  const [aviso, setAviso] = useState({ texto: "", visivel: false });
  const principal = useRef(null);
  const temporizador = useRef();

  const carregar = useCallback(async () => setCatalogo(await api("/catalogo")), []);
  const recarregar = useCallback(() => carregar().catch(console.error), [carregar]);
  const iniciar = useCallback(() => {
    setFalhou(false);
    carregar().catch((e) => { console.error(e); setFalhou(true); });
  }, [carregar]);
  useEffect(iniciar, [iniciar]);

  const mostrarAviso = useCallback((texto) => {
    setAviso({ texto, visivel: true });
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setAviso((a) => ({ ...a, visivel: false })), 3200);
  }, []);

  // A cada troca de tela: rola ao topo e leva o foco ao título (menos na Home).
  useEffect(() => {
    if (!catalogo) return;
    window.scrollTo(0, 0);
    if (hash === "" || hash === "inicio") return;
    const h1 = principal.current?.querySelector("h1");
    if (h1) {
      h1.setAttribute("tabindex", "-1");
      h1.focus({ preventScroll: true });
    }
  }, [hash, !!catalogo]);

  let conteudo;
  if (falhou) {
    conteudo = (
      <div class="secao">
        <div class="vazio vazio-pagina" role="alert">
          <h1 class="condensada">Não foi possível carregar os serviços</h1>
          <p>Confira sua internet e tente de novo.</p>
          <div class="acoes">
            <button class="btn btn-sol" type="button" onClick={iniciar}>Tentar de novo</button>
          </div>
        </div>
      </div>
    );
  } else if (!catalogo) {
    conteudo = <p class="estado-carregando" role="status">Carregando serviços…</p>;
  } else {
    conteudo = <div key={hash}>{escolherTela(hash)}</div>;
  }

  return (
    <Contexto.Provider value={{ catalogo, recarregar, mostrarAviso, dica, setDica }}>
      <a class="pular" href="#app" onClick={(e) => { e.preventDefault(); principal.current?.focus(); }}>Pular para o conteúdo</a>

      <header class="topo">
        <div class="topo-in">
          <a class="marca" href="#inicio" aria-label="Logo Ali, página inicial">
            <span class="marca-l" aria-hidden="true">L</span>
            <span class="marca-nome">Logo Ali</span>
          </a>
          <nav aria-label="Principal">
            {dica
              ? <a class="topo-link" href="#meus-anuncios">Meus anúncios</a>
              : <a class="topo-link" href="#entrar">Entrar</a>}
            <a class="btn btn-sol" href="#anunciar" aria-current={hash === "anunciar" ? "page" : undefined}>
              <span class="so-largo">Cadastrar meu serviço</span>
              <span class="so-estreito">Cadastrar</span>
            </a>
          </nav>
        </div>
      </header>

      <main id="app" tabIndex={-1} ref={principal}>{conteudo}</main>

      <footer class="rodape">
        <div class="rodape-in">
          <p><strong>Logo Ali</strong> é gratuito para quem anuncia e para quem contrata. Valores e prazos são combinados direto com o profissional.</p>
          <p>Projeto de extensão UNIFOR 2026.2, alinhado aos ODS 8 e 17.</p>
        </div>
      </footer>

      <div class={`aviso${aviso.visivel ? " visivel" : ""}`} role="status" aria-live="polite">{aviso.texto}</div>
    </Contexto.Provider>
  );
}
