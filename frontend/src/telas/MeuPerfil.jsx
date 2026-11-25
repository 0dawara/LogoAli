import { useContext, useEffect, useState } from "preact/hooks";
import { limparPrestador, validarPrestador } from "../../../shared/regras.js";
import { api, salvarDica } from "../api.js";
import { CamposPrestador } from "../componentes/CamposPrestador.jsx";
import { Falha } from "../componentes/Falha.jsx";
import { LinkVoltar } from "../componentes/LinkVoltar.jsx";
import { Contexto } from "../contexto.js";
import { useEu, useTitulo } from "../hooks.js";
import { focarCampo, formatarTelefone, nomeExibido } from "../util.js";

export function MeuPerfil() {
  const { mostrarAviso, setDica } = useContext(Contexto);
  useTitulo("Meus dados | Logo Ali");
  const [eu, recarregarEu] = useEu();
  const [v, setV] = useState(null);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!eu) return;
    if (!eu.prestador) { location.hash = "#anunciar"; return; }
    const { id, ...resto } = eu.prestador;
    setV({ ...resto, whatsapp: formatarTelefone(resto.whatsapp) });
  }, [eu]);

  const mudar = (nome, valor) => {
    const prox = { ...v, [nome]: valor };
    setV(prox);
    if (erros[nome]) setErros((e) => ({ ...e, [nome]: validarPrestador(limparPrestador(prox))[nome] }));
  };

  async function salvar(e) {
    e.preventDefault();
    if (enviando) return;
    const dados = limparPrestador(v);
    const achados = validarPrestador(dados);
    setErros(achados);
    const primeiro = Object.keys(achados)[0];
    if (primeiro) return focarCampo(primeiro);
    setEnviando(true);
    try {
      const prestador = await api("/eu", { metodo: "PUT", corpo: dados });
      setDica(salvarDica({ prestadorId: prestador.id, nome: nomeExibido(prestador) }));
      location.hash = "#meus-anuncios";
      mostrarAviso("Dados atualizados.");
    } catch (err) {
      if (err.campos) {
        setErros(err.campos);
        focarCampo(Object.keys(err.campos)[0]);
      } else {
        mostrarAviso(err.message);
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div class="secao">
      <LinkVoltar href="#meus-anuncios" texto="Voltar aos meus anúncios" />
      <header class="form-cab">
        <h1>Meus dados</h1>
        <p>Essas informações aparecem em todos os seus anúncios.</p>
      </header>
      {eu === null ? <Falha aoTentar={recarregarEu} /> : (
        <form class="form-estreito" onSubmit={salvar} noValidate>
          {!v ? <p class="estado-carregando" role="status">Carregando…</p> : (
            <fieldset class="trava" disabled={enviando}>
              <CamposPrestador valores={v} erros={erros} aoMudar={mudar} />
              <button class="btn btn-sol btn-grande" type="submit">{enviando ? "Salvando…" : "Salvar dados"}</button>
            </fieldset>
          )}
        </form>
      )}
    </div>
  );
}
