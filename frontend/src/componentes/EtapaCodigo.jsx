import { useContext, useEffect, useState } from "preact/hooks";
import { MENSAGENS } from "../../../shared/regras.js";
import { api } from "../api.js";
import { Contexto } from "../contexto.js";
import { Campo } from "./Campo.jsx";

const ESPERA_REENVIO = 60;

// Não usa <form> próprio: pode ficar dentro do formulário de cadastro.
export function EtapaCodigo({ email, aoConfirmar, aoTrocarEmail }) {
  const { mostrarAviso } = useContext(Contexto);
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [espera, setEspera] = useState(ESPERA_REENVIO);

  useEffect(() => { document.getElementById("codigo")?.focus(); }, []);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((e) => e - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  async function confirmar() {
    if (ocupado) return;
    if (!/^\d{6}$/.test(codigo)) return setErro(MENSAGENS.codigo);
    setErro("");
    setOcupado(true);
    let resposta;
    try {
      resposta = await api("/auth/verificar", { metodo: "POST", corpo: { email, codigo } });
    } catch (e) {
      setErro(e.campos?.codigo || e.message);
      setOcupado(false);
      return;
    }
    await aoConfirmar(resposta);
    setOcupado(false);
  }

  async function reenviar() {
    setErro("");
    try {
      await api("/auth/codigo", { metodo: "POST", corpo: { email } });
      setEspera(ESPERA_REENVIO);
      mostrarAviso("Enviamos um novo código.");
    } catch (e) {
      setErro(e.campos?.email || e.message);
    }
  }

  return (
    <div class="etapa-codigo" role="group" aria-label="Confirmar e-mail">
      <p>Enviamos um código de 6 números para <strong>{email}</strong>.</p>
      <Campo nome="codigo" rotulo="Código" dica="Se não achar, olhe a caixa de spam." erro={erro}>
        {(a) => (
          <input
            class="entrada entrada-codigo" id="codigo" name="codigo" inputMode="numeric"
            autocomplete="one-time-code" maxLength={6} value={codigo} disabled={ocupado}
            onInput={(e) => setCodigo(e.currentTarget.value.replace(/\D/g, ""))}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); confirmar(); } }}
            {...a}
          />
        )}
      </Campo>
      <div class="acoes-codigo">
        <button class="btn btn-sol" type="button" onClick={confirmar} disabled={ocupado}>
          {ocupado ? "Confirmando…" : "Confirmar"}
        </button>
        <button class="btn btn-linha" type="button" onClick={reenviar} disabled={ocupado || espera > 0}>
          {espera > 0 ? `Reenviar código (${espera}s)` : "Reenviar código"}
        </button>
        <button class="btn btn-linha" type="button" onClick={aoTrocarEmail} disabled={ocupado}>Trocar e-mail</button>
      </div>
    </div>
  );
}
