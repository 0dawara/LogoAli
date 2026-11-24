/*
 * Logo Ali — protótipo (JavaScript puro, ES modules)
 * Rotas por hash:
 *   (sem hash)            Home e catálogo (RF-04, RF-05)
 *   #servico-<id>         Detalhe do serviço (RF-06, RF-07)
 *   #anunciar             Cadastro de prestador e serviço (RF-01, RF-03)
 *   #anunciar-<id>        Novo serviço de prestador já cadastrado (RF-02)
 */
import { carregarCatalogo } from "./dados.js";
import { focarTitulo } from "./ui.js";
import { renderHome } from "./telas/home.js";
import { renderDetalhe } from "./telas/detalhe.js";
import { renderCadastro } from "./telas/cadastro.js";

const app = document.getElementById("app");
const pular = document.querySelector(".pular");
if (pular) {
  pular.addEventListener("click", (e) => {
    e.preventDefault();
    app.focus();
  });
}

function rotear() {
  const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
  document.body.classList.remove("tem-barra");

  let ehHome = false;
  let ehCadastro = false;
  let titulo;

  if (hash.startsWith("servico-")) {
    titulo = renderDetalhe(hash.slice("servico-".length));
  } else if (hash === "anunciar") {
    ehCadastro = true;
    titulo = renderCadastro();
  } else if (hash.startsWith("anunciar-")) {
    ehCadastro = true;
    titulo = renderCadastro(hash.slice("anunciar-".length));
  } else {
    ehHome = true;
    titulo = renderHome();
  }

  const cta = document.getElementById("cta-cadastrar");
  if (cta) {
    if (ehCadastro) cta.setAttribute("aria-current", "page");
    else cta.removeAttribute("aria-current");
  }

  document.title = titulo;
  window.scrollTo(0, 0);
  if (!ehHome) focarTitulo();
}

async function iniciar() {
  app.innerHTML = '<p class="estado-carregando" role="status">Carregando serviços…</p>';
  try {
    await carregarCatalogo();
    window.addEventListener("hashchange", rotear);
    rotear();
  } catch (erro) {
    console.error(erro);
    app.innerHTML = `
      <div class="secao">
        <div class="vazio vazio-pagina" role="alert">
          <h1 class="condensada">Não foi possível carregar os serviços</h1>
          <p>Confira sua internet e tente de novo.</p>
          <div class="acoes">
            <button class="btn btn-sol" type="button" id="tentar-de-novo">Tentar de novo</button>
          </div>
        </div>
      </div>`;
    document.getElementById("tentar-de-novo").addEventListener("click", () => location.reload());
  }
}

iniciar();
