import { bairros, categoria, categorias, prestadorDe, servicos } from "../dados.js";
import { htmlCard, ICONE } from "../ui.js";
import { esc, listaBairros, normalizar } from "../util.js";

const filtros = { texto: "", cat: "", bairro: "" };

export function renderHome() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <section class="letreiro" aria-labelledby="titulo-home">
      <div class="letreiro-in">
        <h1 id="titulo-home">Precisa de alguém pra fazer?</h1>
        <p>Eletricista, costureira, diarista, professor de reforço e mais gente que atende no seu bairro. Fale direto no WhatsApp, sem taxa.</p>
        <form class="busca" role="search" id="form-busca">
          <div>
            <label class="campo-rotulo" for="busca-texto">O que você precisa?</label>
            <div class="entrada-busca">
              ${ICONE.busca}
              <input class="entrada" id="busca-texto" type="search" autocomplete="off"
                     placeholder="Ex.: tomada, bolo, reforço de matemática" value="${esc(filtros.texto)}">
            </div>
          </div>
          <div>
            <label class="campo-rotulo" for="busca-bairro">Em qual bairro?</label>
            <select class="selecao" id="busca-bairro">
              <option value="">Todos os bairros</option>
              ${bairros().map((b) => `<option ${b === filtros.bairro ? "selected" : ""}>${esc(b)}</option>`).join("")}
            </select>
          </div>
          <button class="btn btn-zap" type="submit">Buscar</button>
        </form>
      </div>
    </section>

    <div class="faixa-cats">
      <div class="cats" id="cats" role="group" aria-label="Filtrar por categoria">
        <button class="chip" type="button" data-cat="" aria-pressed="${filtros.cat === ""}">Todos</button>
        ${categorias().map((c) => `
          <button class="chip" type="button" data-cat="${c.id}" aria-pressed="${filtros.cat === c.id}">
            <span class="ic" aria-hidden="true">${c.icone}</span>${esc(c.nome)}
          </button>`).join("")}
      </div>
    </div>

    <section class="secao" aria-labelledby="titulo-resultados" id="resultados">
      <div class="resultados-topo">
        <h2 id="titulo-resultados" aria-live="polite"></h2>
        <button class="limpar" type="button" id="limpar" hidden>Limpar filtros</button>
      </div>
      <p class="resultados-desc" id="desc-categoria" hidden></p>
      <div id="lista"></div>
    </section>`;

  const texto = document.getElementById("busca-texto");
  const bairro = document.getElementById("busca-bairro");

  texto.addEventListener("input", () => { filtros.texto = texto.value; renderResultados(); });
  bairro.addEventListener("change", () => { filtros.bairro = bairro.value; renderResultados(); });

  document.getElementById("form-busca").addEventListener("submit", (e) => {
    e.preventDefault();
    texto.blur();
    document.getElementById("resultados").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("cats").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    filtros.cat = chip.dataset.cat;
    document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    renderResultados();
  });

  document.getElementById("limpar").addEventListener("click", limparFiltros);

  renderResultados();
  return "Logo Ali | Serviços do seu bairro";
}

function limparFiltros() {
  filtros.texto = "";
  filtros.cat = "";
  filtros.bairro = "";
  document.getElementById("busca-texto").value = "";
  document.getElementById("busca-bairro").value = "";
  document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.cat === "")));
  renderResultados();
}

function filtrar() {
  const termo = normalizar(filtros.texto);
  const bairro = normalizar(filtros.bairro);
  return servicos().filter((s) => {
    const p = prestadorDe(s);
    if (!p) return false;
    if (filtros.cat && s.categoria_id !== filtros.cat) return false;
    if (bairro) {
      const atende = [p.bairro_base, ...listaBairros(s.regiao_atendimento)].map(normalizar);
      if (!atende.includes(bairro)) return false;
    }
    if (termo) {
      const alvo = normalizar([s.titulo, s.descricao, categoria(s.categoria_id).nome, p.nome_completo, p.nome_comercial].join(" "));
      if (!termo.split(/\s+/).every((t) => alvo.includes(t))) return false;
    }
    return true;
  });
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
  if (!ativo) frase = `${n} serviços anunciados`;
  titulo.textContent = frase;

  if (filtros.cat) {
    desc.textContent = categoria(filtros.cat).descricao || "";
    desc.hidden = !desc.textContent;
  } else {
    desc.textContent = "";
    desc.hidden = true;
  }

  if (!n) {
    alvo.innerHTML = `
      <div class="vazio">
        <h3>Ninguém anunciou isso ${filtros.bairro ? "nesse bairro" : "ainda"}</h3>
        <p>Tente outro bairro ou outra palavra. Se você conhece alguém que faz esse serviço, mostre o Logo Ali pra essa pessoa: anunciar é grátis.</p>
        <div class="acoes">
          <button class="btn btn-linha" type="button" id="vazio-limpar">Ver todos os serviços</button>
          <a class="btn btn-sol" href="#anunciar">Cadastrar um serviço</a>
        </div>
      </div>`;
    document.getElementById("vazio-limpar").addEventListener("click", limparFiltros);
    return;
  }

  alvo.innerHTML = `<ul class="grade">${lista.map((s) => `<li>${htmlCard(s, prestadorDe(s))}</li>`).join("")}</ul>`;
}
