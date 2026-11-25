import { Voltar } from "../icones.jsx";

export const LinkVoltar = ({ href = "#inicio", texto = "Voltar aos serviços" }) => (
  <a class="voltar" href={href}><Voltar /> {texto}</a>
);
