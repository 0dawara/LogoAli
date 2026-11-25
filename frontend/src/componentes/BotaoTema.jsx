import { Icone } from "../icones.jsx";
import { alternarTema, useTema } from "../tema.js";

// Botão do topo: "Tema escuro", pressionado quando o escuro está ligado.
export function BotaoTema() {
  const escuro = useTema() === "escuro";
  return (
    <button
      class="btn btn-texto btn-pequeno botao-tema" type="button" onClick={alternarTema}
      aria-pressed={escuro ? "true" : "false"} aria-label="Tema escuro"
      title={escuro ? "Usar tema claro" : "Usar tema escuro"}
    >
      <Icone nome={escuro ? "sol" : "lua"} />
    </button>
  );
}
