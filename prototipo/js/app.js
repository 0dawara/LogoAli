/*
 * Logo Ali — protótipo (JavaScript puro, ES modules). Rotas por hash.
 *
 * Públicas (quem não entrou):
 *   (sem hash), #inicio[/seção]   Landing: o que é, como funciona, categorias, confiança
 *   #criar-conta · #entrar        Conta sem senha: nome e e-mail, ou só e-mail
 *   #verificar                    Código de 6 números
 *   #privacidade                  Termos de uso e privacidade
 *   #servico-<id>                 Anúncio sem o contato (para links compartilhados)
 *
 * Com conta (as demais mandam para #entrar e voltam depois):
 *   #boas-vindas                  Bairro e "o que você veio fazer?"
 *   #servicos                     Catálogo: busca, categorias, bairro (RF-04, RF-05)
 *   #servico-<id>                 Anúncio com WhatsApp, ligar e copiar link (RF-06, RF-07)
 *   #anunciar[/etapa]             Anunciar em etapas (RF-01 a RF-03)
 *   #publicado-<id>               Anúncio no ar: divulgar no WhatsApp
 *   #conta[/dados] · #editar-<id> Minha conta, meus dados e editar anúncio (RF-08)
 */
import { carregarCatalogo, eu } from "./dados.js";
import { focarTitulo, guardarDestino, htmlBotaoTema } from "./ui.js";
import { esc, iniciais } from "./util.js";
import { renderLanding, renderPrivacidade } from "./telas/landing.js";
import { renderBoasVindas, renderCriarConta, renderEntrar, renderVerificar } from "./telas/acesso.js";
import { renderHome } from "./telas/home.js";
import { renderDetalhe, renderNaoEncontrado } from "./telas/detalhe.js";
import { renderCadastro, renderPublicado } from "./telas/cadastro.js";
import { renderConta, renderEditar } from "./telas/conta.js";

// acesso: "visitante" (só para quem não entrou), "livre" (qualquer um) ou "conta" (precisa entrar).
// secao: qual item do topo fica marcado.
const ROTAS = [
  { re: /^(?:inicio)?(?:\/([\w-]+))?$/, tela: () => renderLanding(), acesso: "visitante", secao: "inicio" },
  { re: /^criar-conta$/, tela: () => renderCriarConta(), acesso: "visitante" },
  { re: /^entrar$/, tela: () => renderEntrar(), acesso: "visitante" },
  { re: /^verificar$/, tela: () => renderVerificar(), acesso: "visitante" },
  { re: /^privacidade$/, tela: () => renderPrivacidade(), acesso: "livre" },
  { re: /^servico-(.+)$/, tela: (m) => renderDetalhe(m[1]), acesso: "livre", secao: "servicos" },
  { re: /^boas-vindas$/, tela: () => renderBoasVindas(), acesso: "conta" },
  { re: /^servicos$/, tela: () => renderHome(), acesso: "conta", secao: "servicos" },
  { re: /^anunciar(?:\/(\w+))?$/, tela: (m) => renderCadastro(m[1]), acesso: "conta", secao: "anunciar" },
  { re: /^publicado-(.+)$/, tela: (m) => renderPublicado(m[1]), acesso: "conta" },
  { re: /^conta(?:\/(\w+))?$/, tela: (m) => renderConta(m[1]), acesso: "conta", secao: "conta" },
  { re: /^editar-(.+)$/, tela: (m) => renderEditar(m[1]), acesso: "conta", secao: "conta" }
];

const app = document.getElementById("app");
document.querySelector(".pular")?.addEventListener("click", (e) => {
  e.preventDefault();
  app.focus();
});

// Links com data-destino dizem para onde ir depois de criar a conta (ex.: "Criar conta e anunciar").
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-destino]");
  if (a) guardarDestino(a.dataset.destino);
});

function desenharTopo(secao) {
  const e = eu();
  const atual = (nome) => (secao === nome ? ' aria-current="page"' : "");
  document.querySelector(".marca").href = e ? "#servicos" : "#inicio";
  document.getElementById("topo-nav").innerHTML = e
    ? `
      <a class="btn btn-texto btn-pequeno so-largo-flex" href="#servicos"${atual("servicos")}>Serviços</a>
      ${htmlBotaoTema()}
      <a class="btn btn-primario btn-pequeno" href="#anunciar"${atual("anunciar")}>Anunciar</a>
      <a class="btn btn-texto btn-pequeno topo-conta" href="#conta"${atual("conta")}>
        <span class="avatar" aria-hidden="true">${esc(iniciais(e.conta.nome || e.email))}</span><span class="so-largo">Minha conta</span><span class="so-estreito visualmente-oculto">Minha conta</span>
      </a>`
    : `
      <a class="btn btn-texto btn-pequeno so-largo-flex" href="#inicio/como-funciona">Como funciona</a>
      <a class="btn btn-texto btn-pequeno so-largo-flex" href="#inicio/categorias">Categorias</a>
      <a class="btn btn-texto btn-pequeno so-largo-flex" href="#inicio/confianca">Confiança</a>
      ${htmlBotaoTema()}
      <a class="btn btn-secundario btn-pequeno" href="#entrar">Entrar</a>
      <a class="btn btn-primario btn-pequeno so-420" href="#criar-conta"><span class="so-largo">Criar minha conta</span><span class="so-estreito">Criar conta</span></a>`;
}

function rotear() {
  const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
  document.body.classList.remove("tem-barra", "sem-moldura");

  const rota = ROTAS.find((r) => r.re.test(hash));
  const e = eu();

  // Portões: quem entrou não vê a landing nem as telas de acesso; quem não entrou vai para Entrar.
  if (rota?.acesso === "visitante" && e) { location.replace("#servicos"); return; }
  if (rota?.acesso === "conta" && !e) { guardarDestino(`#${hash}`); location.replace("#entrar"); return; }
  if (rota?.acesso === "conta" && !e.conta.bairro && !/^boas-vindas$/.test(hash)) {
    guardarDestino(`#${hash}`);
    location.replace("#boas-vindas");
    return;
  }

  const titulo = rota ? rota.tela(hash.match(rota.re)) : renderNaoEncontrado(true);
  // null: a tela redirecionou para outra rota, que vai se desenhar sozinha.
  if (titulo === null) return;

  desenharTopo(rota?.secao || "");
  document.title = titulo;
  window.scrollTo(0, 0);

  // #inicio/<seção>: rola até a seção e leva o foco ao título dela.
  const ancora = rota?.secao === "inicio" && hash.match(rota.re)[1];
  const alvo = ancora && document.getElementById(ancora);
  if (alvo) {
    alvo.scrollIntoView();
    const h2 = alvo.querySelector("h2");
    h2?.setAttribute("tabindex", "-1");
    h2?.focus({ preventScroll: true });
  } else if (rota?.secao !== "inicio") {
    focarTitulo();
  }
}

async function iniciar() {
  app.innerHTML = '<p class="estado-carregando" role="status">Carregando…</p>';
  try {
    await carregarCatalogo();
    window.addEventListener("hashchange", rotear);
    rotear();
  } catch (erro) {
    console.error(erro);
    app.innerHTML = `
      <div class="container pagina">
        <div class="vazio" role="alert">
          <h1>Não deu para carregar o Logo Ali</h1>
          <p>Confira sua internet e tente de novo.</p>
          <div class="acoes"><button class="btn btn-primario" type="button" id="tentar-de-novo">Tentar de novo</button></div>
        </div>
      </div>`;
    document.getElementById("tentar-de-novo").addEventListener("click", () => location.reload());
  }
}

iniciar();
