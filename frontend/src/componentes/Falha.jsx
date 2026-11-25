export const Falha = ({ aoTentar }) => (
  <div class="vazio vazio-pagina" role="alert">
    <h1 class="condensada">Não foi possível carregar</h1>
    <p>Confira sua internet e tente de novo.</p>
    <div class="acoes">
      <button class="btn btn-sol" type="button" onClick={aoTentar}>Tentar de novo</button>
    </div>
  </div>
);
