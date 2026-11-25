import { Icone } from "../icones.jsx";

export const Erro = ({ nome, erro }) => (
  <span class="erro-msg" id={`erro-${nome}`}><Icone nome="alerta" /><span>{erro || ""}</span></span>
);

// Rótulo + controle + dica + erro, ligados por aria-describedby.
// `children` é uma função que recebe id, name e os atributos de acessibilidade.
export function Campo({ nome, rotulo, dica, erro, children }) {
  const ids = [dica ? `dica-${nome}` : "", `erro-${nome}`].filter(Boolean).join(" ");
  return (
    <div class={`campo${erro ? " invalido" : ""}`} id={`campo-${nome}`}>
      <label class="rotulo" for={nome}>{rotulo}</label>
      {children({ id: nome, name: nome, "aria-describedby": ids, "aria-invalid": erro ? "true" : "false" })}
      {dica && <span class="dica" id={`dica-${nome}`}>{dica}</span>}
      <Erro nome={nome} erro={erro} />
    </div>
  );
}

export const Voltar = ({ href, children }) => (
  <a class="voltar" href={href}><Icone nome="voltar" />{children}</a>
);
