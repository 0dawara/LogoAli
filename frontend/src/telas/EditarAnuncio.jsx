import { useContext, useEffect, useState } from "preact/hooks";
import { MENSAGENS, limparServico, validarServico } from "../../../shared/regras.js";
import { api } from "../api.js";
import { CamposServico } from "../componentes/CamposServico.jsx";
import { Falha } from "../componentes/Falha.jsx";
import { LinkVoltar } from "../componentes/LinkVoltar.jsx";
import { Contexto } from "../contexto.js";
import { useEu, useTitulo } from "../hooks.js";
import { focarCampo } from "../util.js";
import { NaoEncontrado } from "./NaoEncontrado.jsx";

export function EditarAnuncio({ id }) {
  const { recarregar, mostrarAviso } = useContext(Contexto);
  useTitulo("Editar anúncio | Logo Ali");
  const [eu, recarregarEu] = useEu();
  const [v, setV] = useState(null);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const servico = eu?.servicos.find((s) => s.id === id);

  useEffect(() => {
    if (servico && servico.status !== "BLOQUEADO") setV(limparServico(servico));
  }, [servico?.id]);

  const mudar = (nome, valor) => {
    const prox = { ...v, [nome]: valor };
    setV(prox);
    if (erros[nome]) setErros((e) => ({ ...e, [nome]: validarServico(limparServico(prox))[nome] }));
  };

  async function salvar(e) {
    e.preventDefault();
    if (enviando) return;
    const dados = limparServico(v);
    const achados = validarServico(dados);
    setErros(achados);
    const primeiro = Object.keys(achados)[0];
    if (primeiro) return focarCampo(primeiro);
    setEnviando(true);
    try {
      await api(`/servicos/${id}`, { metodo: "PATCH", corpo: dados });
      await recarregar();
      location.hash = "#meus-anuncios";
      mostrarAviso("Anúncio atualizado.");
    } catch (err) {
      if (err.campos) setErros(err.campos);
      else mostrarAviso(err.status === 403 ? MENSAGENS.bloqueado : err.message);
    } finally {
      setEnviando(false);
    }
  }

  if (eu === undefined) {
    return <div class="secao"><h1 class="condensada">Editar anúncio</h1><p class="estado-carregando" role="status">Carregando…</p></div>;
  }
  if (eu === null) return <div class="secao"><Falha aoTentar={recarregarEu} /></div>;
  if (!servico) return <NaoEncontrado />;

  return (
    <div class="secao">
      <LinkVoltar href="#meus-anuncios" texto="Voltar aos meus anúncios" />
      <header class="form-cab">
        <h1>Editar anúncio</h1>
      </header>
      {servico.status === "BLOQUEADO" ? (
        <p class="bloco" role="alert">{MENSAGENS.bloqueado}</p>
      ) : v && (
        <form class="form-estreito" onSubmit={salvar} noValidate>
          <fieldset class="trava" disabled={enviando}>
            <CamposServico valores={v} erros={erros} aoMudar={mudar} />
            <button class="btn btn-sol btn-grande" type="submit">{enviando ? "Salvando…" : "Salvar alterações"}</button>
          </fieldset>
        </form>
      )}
    </div>
  );
}
