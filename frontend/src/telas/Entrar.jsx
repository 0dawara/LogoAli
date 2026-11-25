import { useContext, useState } from "preact/hooks";
import { MENSAGENS, emailValido } from "../../../shared/regras.js";
import { api, salvarDica } from "../api.js";
import { Campo } from "../componentes/Campo.jsx";
import { EtapaCodigo } from "../componentes/EtapaCodigo.jsx";
import { LinkVoltar } from "../componentes/LinkVoltar.jsx";
import { Contexto } from "../contexto.js";
import { useTitulo } from "../hooks.js";
import { nomeExibido } from "../util.js";

export function Entrar() {
  const { setDica } = useContext(Contexto);
  useTitulo("Entrar | Logo Ali");
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [pedindoCodigo, setPedindoCodigo] = useState(false);
  const limpo = email.trim().toLowerCase();

  async function enviar(e) {
    e.preventDefault();
    if (enviando) return;
    if (!emailValido(limpo)) return setErro(MENSAGENS.email);
    setErro("");
    setEnviando(true);
    try {
      await api("/auth/codigo", { metodo: "POST", corpo: { email: limpo } });
      setPedindoCodigo(true);
    } catch (err) {
      setErro(err.campos?.email || err.message);
    } finally {
      setEnviando(false);
    }
  }

  function confirmar({ prestador }) {
    setDica(salvarDica({ prestadorId: prestador?.id ?? null, nome: prestador ? nomeExibido(prestador) : null }));
    location.hash = "#meus-anuncios";
  }

  return (
    <div class="secao">
      <LinkVoltar />
      <header class="form-cab">
        <h1>Entrar para editar seus anúncios</h1>
        <p>Digite o e-mail que você usou no cadastro. Vamos mandar um código de 6 números, sem senha.</p>
      </header>
      <div class="entrar-corpo">
        {pedindoCodigo ? (
          <EtapaCodigo email={limpo} aoConfirmar={confirmar} aoTrocarEmail={() => setPedindoCodigo(false)} />
        ) : (
          <form onSubmit={enviar} noValidate>
            <Campo nome="email" rotulo="Seu e-mail" erro={erro}>
              {(a) => (
                <input
                  class="entrada" id="email" name="email" type="email" autocomplete="email" required
                  value={email} onInput={(e) => { setEmail(e.currentTarget.value); setErro(""); }} {...a}
                />
              )}
            </Campo>
            <button class="btn btn-sol btn-grande" type="submit" disabled={enviando}>
              {enviando ? "Enviando…" : "Enviar código"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
