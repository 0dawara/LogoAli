import { bairros, categoria, categorias, eu, prestadorDe, servicos } from "../dados.js";
import { htmlCard, ICONE, iconeCategoria } from "../ui.js";
import { esc, listaBairros, normalizar } from "../util.js";

// Os filtros ficam guardados ao ir para um anúncio e voltar.
const filtros = { texto: "", cat: "", bairro: "" };

// Catálogo (#servicos): só para quem entrou. Quem atende no bairro da pessoa aparece primeiro.
export function renderHome() {
  const app = document.getElementById("app");
  const conta = eu().conta;
  app.innerHTML = `
    <section class="container abertura" aria-labelledby="titulo-home">
      ${conta.nome ? `<p class="sobretitulo">Olá, ${esc(conta.nome)}</p>` : ""}
      <h1 id="titulo-home">Precisa de alguém pra fazer?</h1>
      <p>${conta.bairro ? `Primeiro aparece quem atende em ${esc(conta.bairro)}. ` : ""}Você fala direto no WhatsApp, sem taxa.</p>

      <form class="busca" role="search" id="form-busca">
        <div class="com-icone">
          ${ICONE.busca}
          <label class="visualmente-oculto" for="busca-texto">O que você precisa?</label>
          <input class="entrada" id="busca-texto" type="search" autocomplete="off" enterkeyhint="search"
                 placeholder="Ex.: tomada, bolo, reforço" value="${esc(filtros.texto)}">
        </div>
        <div class="com-icone">
          ${ICONE.pino}
          <label class="visualmente-oculto" for="busca-bairro">Bairro</label>
          <select class="selecao" id="busca-bairro">
            <option value="">Todos os bairros</option>
            ${bairros().map((b) => `<option ${b === filtros.bairro ? "selected" : ""}>${esc(b)}</option>`).join("")}
          </select>
        </div>
      </form>

      <div class="chips" id="cats" role="group" aria-label="Filtrar por categoria">
        <button class="chip chip-todos" type="button" data-cat="" aria-pressed="${filtros.cat === ""}">Todos</button>
        ${categorias().map((c) => `
          <button class="chip" type="button" data-cat="${c.id}" aria-pressed="${filtros.cat === c.id}">
            ${iconeCategoria(c.id)}${esc(c.nome)}
          </button>`).join("")}
      </div>
    </section>

    <section class="container resultados" aria-labelledby="titulo-resultados" id="resultados">
      <div class="resultados-cab">
        <h2 id="titulo-resultados" aria-live="polite"></h2>
        <button class="btn btn-texto btn-pequeno" type="button" id="limpar" hidden>Limpar filtros</button>
      </div>
      <p class="resultados-desc" id="desc-categoria" hidden></p>
      <div id="lista"></div>
    </section>`;

  const texto = document.getElementById("busca-texto");
  const bairro = document.getElementById("busca-bairro");

  texto.addEventListener("input", () => { filtros.texto = texto.value; renderResultados(); });
  bairro.addEventListener("change", () => { filtros.bairro = bairro.value; renderResultados(); });

  // A lista já filtra enquanto digita; o "Enter" só fecha o teclado e mostra os resultados.
  document.getElementById("form-busca").addEventListener("submit", (e) => {
    e.preventDefault();
    texto.blur();
    document.getElementById("resultados").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("cats").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    filtros.cat = filtros.cat === chip.dataset.cat ? "" : chip.dataset.cat;
    marcarChips();
    renderResultados();
  });

  document.getElementById("limpar").addEventListener("click", limparFiltros);

  // Leva o chip escolhido para a área visível quando a lista rola de lado.
  document.querySelector(".chip[aria-pressed=true]")?.scrollIntoView({ block: "nearest", inline: "center" });

  renderResultados();
  return "Logo Ali | Serviços do seu bairro";
}

function marcarChips() {
  document.querySelectorAll("#cats .chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.cat === filtros.cat)));
}

function limparFiltros() {
  filtros.texto = "";
  filtros.cat = "";
  filtros.bairro = "";
  document.getElementById("busca-texto").value = "";
  document.getElementById("busca-bairro").value = "";
  marcarChips();
  renderResultados();
  document.getElementById("busca-texto").focus();
}

const atendeEm = (s, p, bairro) =>
  [p.bairro_base, ...listaBairros(s.regiao_atendimento)].map(normalizar).includes(bairro);

function filtrar() {
  const termos = normalizar(filtros.texto).split(/\s+/).filter(Boolean);
  const bairro = normalizar(filtros.bairro);
  const meuBairro = normalizar(eu()?.conta.bairro);
  const perto = (s) => (meuBairro && atendeEm(s, prestadorDe(s), meuBairro) ? 0 : 1);
  return servicos().filter((s) => {
    const p = prestadorDe(s);
    if (!p) return false;
    if (filtros.cat && s.categoria_id !== filtros.cat) return false;
    if (bairro && !atendeEm(s, p, bairro)) return false;
    if (termos.length) {
      const alvo = normalizar([s.titulo, s.descricao, categoria(s.categoria_id).nome, p.nome_completo, p.nome_comercial].join(" "));
      if (!termos.every((t) => alvo.includes(t))) return false;
    }
    return true;
  }).sort((a, b) => perto(a) - perto(b)); // sort estável: dentro de cada grupo, segue do mais novo
}

function renderResultados() {
  const lista = filtrar();
  const titulo = document.getElementById("titulo-resultados");
  const desc = document.getElementById("desc-categoria");
  const alvo = document.getElementById("lista");
  const ativo = filtros.texto || filtros.cat || filtros.bairro;
  document.getElementById("limpar").hidden = !ativo;

  const n = lista.length;
  let frase = n === 1 ? "1 serviço" : `${n} serviços`;
  if (filtros.cat) frase += ` de ${categoria(filtros.cat).nome.toLowerCase()}`;
  if (filtros.bairro) frase += ` em ${filtros.bairro}`;
  titulo.textContent = frase;

  desc.textContent = filtros.cat ? categoria(filtros.cat).descricao || "" : "";
  desc.hidden = !desc.textContent;

  if (!n) {
    alvo.innerHTML = `
      <div class="vazio">
        ${ICONE.buscaVazia}
        <h3>Ninguém anunciou isso ${filtros.bairro ? "nesse bairro" : "ainda"}</h3>
        <p>Tente outra palavra ou outro bairro. Conhece alguém que faz? Mostre o Logo Ali para essa pessoa: anunciar é grátis.</p>
        <div class="acoes">
          <button class="btn btn-secundario" type="button" id="vazio-limpar">Ver todos os serviços</button>
          <a class="btn btn-primario" href="#anunciar">Anunciar meu serviço</a>
        </div>
      </div>`;
    document.getElementById("vazio-limpar").addEventListener("click", limparFiltros);
    return;
  }

  alvo.innerHTML = `<ul class="grade">${lista.map((s) => `<li>${htmlCard(s, prestadorDe(s))}</li>`).join("")}</ul>`;
}
