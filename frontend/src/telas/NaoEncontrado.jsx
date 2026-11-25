import { useTitulo } from "../hooks.js";
import { LinkVoltar } from "../componentes/LinkVoltar.jsx";

export function NaoEncontrado() {
  useTitulo("Anúncio não encontrado | Logo Ali");
  return (
    <div class="secao">
      <LinkVoltar />
      <div class="vazio vazio-pagina">
        <h1 class="condensada">Anúncio não encontrado</h1>
        <p>Ele pode ter sido removido, ou o link está incompleto.</p>
        <div class="acoes"><a class="btn btn-sol" href="#inicio">Ver todos os serviços</a></div>
      </div>
    </div>
  );
}
