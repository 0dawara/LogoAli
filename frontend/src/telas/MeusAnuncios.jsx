import { useContext, useState } from "preact/hooks";
import { LIMITE_SERVICOS, MENSAGENS } from "../../../shared/regras.js";
import { api, limparDica } from "../api.js";
import { Falha } from "../componentes/Falha.jsx";
import { LinkVoltar } from "../componentes/LinkVoltar.jsx";
import { Contexto, categoria } from "../contexto.js";
import { IconeCategoria } from "../icones.jsx";
import { useEu, useTitulo } from "../hooks.js";
import { primeiroNome } from "../util.js";

const SELO = {
  ATIVO: ["status-ativo", "No ar"],
  INATIVO: ["status-pausado", "Pausado"],
  BLOQUEADO: ["status-oculto", "Oculto pela equipe"]
};

export function MeusAnuncios() {
  const { catalogo, recarregar, mostrarAviso, setDica } = useContext(Contexto);
  useTitulo("Meus anúncios | Logo Ali");
  const [eu, recarregarEu] = useEu();
  const [ocupado, setOcupado] = useState(false);

  async function mutar(requisicao, aviso) {
    if (ocupado) return;
    setOcupado(true);
    try {
      await requisicao();
      await Promise.all([recarregarEu(), recarregar()]);
      mostrarAviso(aviso);
    } catch (e) {
      mostrarAviso(e.status === 403 ? MENSAGENS.bloqueado : e.message);
      await recarregarEu();
    } finally {
      setOcupado(false);
    }
  }

  const alterarStatus = (s, status, aviso) =>
    mutar(() => api(`/servicos/${s.id}`, { metodo: "PATCH", corpo: { status } }), aviso);

  const excluir = (s) => {
    if (!confirm("Excluir este anúncio? Não dá para desfazer.")) return;
    mutar(() => api(`/servicos/${s.id}`, { metodo: "DELETE" }), "Anúncio excluído.");
  };

  async function sair() {
    try {
      await api("/auth/sair", { metodo: "POST" });
    } catch (e) { /* sem rede: ainda assim esquece a dica neste aparelho */ }
    limparDica();
    setDica(null);
    location.hash = "#inicio";
    mostrarAviso("Você saiu.");
  }

  if (eu === undefined) {
    return <div class="secao"><h1 class="condensada">Meus anúncios</h1><p class="estado-carregando" role="status">Carregando…</p></div>;
  }
  if (eu === null) return <div class="secao"><Falha aoTentar={recarregarEu} /></div>;

  if (!eu.prestador) {
    return (
      <div class="secao">
        <div class="vazio vazio-pagina">
          <h1 class="condensada">Você ainda não tem anúncios</h1>
          <p>Cadastre seu serviço para aparecer nas buscas do seu bairro.</p>
          <div class="acoes">
            <a class="btn btn-sol" href="#anunciar">Cadastrar meu serviço</a>
            <button class="btn btn-linha" type="button" onClick={sair}>Sair</button>
          </div>
        </div>
      </div>
    );
  }

  const cheio = eu.servicos.length >= LIMITE_SERVICOS;
  return (
    <div class="secao">
      <LinkVoltar />
      <header class="form-cab">
        <h1>Meus anúncios</h1>
        <p>{primeiroNome(eu.prestador)}, {eu.servicos.length === 1 ? "1 anúncio" : `${eu.servicos.length} anúncios`}</p>
        <div class="acoes-meus">
          {!cheio && <a class="btn btn-sol" href="#anunciar">Novo anúncio</a>}
          <a class="btn btn-linha" href="#meu-perfil">Editar meus dados</a>
          <button class="btn btn-linha" type="button" onClick={sair}>Sair</button>
        </div>
      </header>

      {eu.servicos.length > 0 && (
        <ul class="lista-meus">
          {eu.servicos.map((s) => {
            const cat = categoria(catalogo, s.categoria_id);
            const [classe, rotulo] = SELO[s.status];
            return (
              <li class="item-meu" key={s.id}>
                <div class="item-meu-info">
                  <h2>{s.titulo}</h2>
                  <p class="com-icone"><IconeCategoria id={cat.id} /> {cat.nome}</p>
                </div>
                <span class={`status ${classe}`}>{rotulo}</span>
                {s.status !== "BLOQUEADO" && (
                  <div class="item-meu-acoes">
                    {s.status === "ATIVO" && <a class="btn btn-linha" href={`#servico-${s.id}`}>Ver</a>}
                    <a class="btn btn-linha" href={`#editar-${s.id}`}>Editar</a>
                    {s.status === "ATIVO"
                      ? <button class="btn btn-linha" type="button" disabled={ocupado} onClick={() => alterarStatus(s, "INATIVO", "Anúncio pausado.")}>Pausar</button>
                      : <button class="btn btn-linha" type="button" disabled={ocupado} onClick={() => alterarStatus(s, "ATIVO", "Anúncio no ar de novo.")}>Reativar</button>}
                    <button class="btn btn-linha" type="button" disabled={ocupado} onClick={() => excluir(s)}>Excluir</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
