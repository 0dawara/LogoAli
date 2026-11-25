import { Alerta } from "../icones.jsx";

// `children` é uma função que recebe os atributos de acessibilidade do controle.
export function Campo({ nome, rotulo, dica, erro, children }) {
  const ids = [dica ? `dica-${nome}` : "", `erro-${nome}`].filter(Boolean).join(" ");
  return (
    <div class={`campo${erro ? " invalido" : ""}`} id={`campo-${nome}`}>
      <label class="campo-rotulo" for={nome}>{rotulo}</label>
      {children({ "aria-describedby": ids, "aria-invalid": erro ? "true" : "false" })}
      {dica && <span class="campo-dica" id={`dica-${nome}`}>{dica}</span>}
      <span class="erro-msg" id={`erro-${nome}`}><Alerta /><span>{erro || ""}</span></span>
    </div>
  );
}
