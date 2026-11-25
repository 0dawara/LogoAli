/*
 * Grupos de campos usados pelo cadastro em etapas, pela edição de anúncio e
 * pela edição de dados. Cada tela guarda os valores num objeto `v`; ligar()
 * mantém `v` em dia e limpa o erro do campo assim que ele fica certo.
 */
import { bairros, categorias } from "../dados.js";
import { campo, htmlErro, ICONE, iconeCategoria, marcarErro } from "../ui.js";
import { esc, formatarTelefone, LIMITE_DESCRICAO, listaBairros, normalizar, validar } from "../util.js";

// ---------- Serviço ----------

export const campoTitulo = (v) => campo(
  "titulo", "Nome do serviço",
  `<input class="entrada" id="titulo" name="titulo" maxlength="70" autocomplete="off" value="${esc(v.titulo)}" placeholder="Ex.: Conserto de ar-condicionado">`,
  "Escreva como o cliente procuraria."
);

export const campoCategoria = (v) => `
  <fieldset class="grupo campo" id="campo-categoria_id" aria-describedby="erro-categoria_id">
    <legend class="rotulo">Categoria</legend>
    <div class="cat-opcoes">
      ${categorias().map((c) => `
        <label class="cat-opcao">
          <input type="radio" name="categoria_id" value="${c.id}" ${v.categoria_id === c.id ? "checked" : ""}>
          <span>${iconeCategoria(c.id)}${esc(c.nome)}</span>
        </label>`).join("")}
    </div>
    ${htmlErro("categoria_id")}
  </fieldset>`;

export const campoDescricao = (v) => `
  <div class="campo" id="campo-descricao">
    <div class="rotulo-linha">
      <label class="rotulo" for="descricao">Conte como você trabalha</label>
      <span class="contador" id="contador">${v.descricao.length}/${LIMITE_DESCRICAO}</span>
    </div>
    <textarea class="area" id="descricao" name="descricao" maxlength="${LIMITE_DESCRICAO}" aria-describedby="dica-descricao erro-descricao"
      placeholder="O que você faz, há quanto tempo, se leva material...">${esc(v.descricao)}</textarea>
    <span class="dica" id="dica-descricao">Pelo menos 20 letras. Quanto mais claro, mais gente chama.</span>
    ${htmlErro("descricao")}
  </div>`;

// ---------- Onde ----------

const datalistBairros = () =>
  `<datalist id="lista-bairros">${bairros().map((b) => `<option value="${esc(b)}">`).join("")}</datalist>`;

export const camposBase = (v) => `
  <div class="duas-col">
    ${campo("bairro_base", "Seu bairro",
      `<input class="entrada" id="bairro_base" name="bairro_base" list="lista-bairros" autocomplete="off" value="${esc(v.bairro_base)}">`,
      "Onde você mora ou trabalha.")}
    ${campo("cidade", "Cidade",
      `<input class="entrada" id="cidade" name="cidade" autocomplete="address-level2" value="${esc(v.cidade)}">`)}
  </div>
  ${datalistBairros()}`;

// Usa a grafia da lista oficial quando bate (ex.: "coco" vira "Cocó").
export const grafia = (t) => bairros().find((b) => normalizar(b) === normalizar(t)) || String(t || "").trim();

// Bairros atendidos: digita, adiciona e tira com o ×. Grava em v.bairros (lista).
export const campoBairros = (v, { comLista = false } = {}) => `
  <div class="campo" id="campo-regiao_atendimento">
    <label class="rotulo" for="regiao_atendimento">Bairros onde você atende</label>
    <div class="add-linha">
      <input class="entrada" id="regiao_atendimento" list="lista-bairros" autocomplete="off" enterkeyhint="done"
        placeholder="Digite um bairro" aria-describedby="dica-regiao erro-regiao_atendimento">
      <button class="btn btn-secundario" type="button" id="add-bairro">${ICONE.mais}<span class="so-largo">Adicionar</span><span class="so-estreito visualmente-oculto">Adicionar</span></button>
    </div>
    <span class="dica" id="dica-regiao">Um de cada vez. Toque no × para tirar.</span>
    <button class="btn btn-texto btn-pequeno atalho-bairro" type="button" id="atalho-bairro" hidden></button>
    <ul class="fichas" id="fichas" aria-label="Bairros adicionados"></ul>
    ${htmlErro("regiao_atendimento")}
  </div>
  ${comLista ? datalistBairros() : ""}`;

export const regiaoDe = (v) => v.bairros.join(", ");
export const bairrosDe = (texto) => [...new Set(listaBairros(texto))];

function ligarBairros(v, aoMudar) {
  const entrada = document.getElementById("regiao_atendimento");
  const lista = document.getElementById("fichas");
  const atalho = document.getElementById("atalho-bairro");
  if (!entrada) return;

  function desenhar() {
    lista.innerHTML = v.bairros.map((b, i) => `
      <li class="ficha">${esc(b)}<button type="button" data-i="${i}" aria-label="Tirar ${esc(b)}">${ICONE.fechar}</button></li>`).join("");
    const base = (v.bairro_base || "").trim();
    const temBase = base.length >= 2 && v.bairros.some((b) => normalizar(b) === normalizar(base));
    atalho.hidden = !base || base.length < 2 || temBase;
    atalho.innerHTML = `${ICONE.mais} ${esc(grafia(base))} (seu bairro)`;
  }
  function adicionar(texto) {
    const partes = listaBairros(texto).map(grafia);
    let mudou = false;
    for (const b of partes) {
      if (b.length >= 2 && !v.bairros.some((x) => normalizar(x) === normalizar(b))) { v.bairros.push(b); mudou = true; }
    }
    entrada.value = "";
    if (mudou) { desenhar(); aoMudar("regiao_atendimento"); }
  }

  document.getElementById("add-bairro").addEventListener("click", () => { adicionar(entrada.value); entrada.focus(); });
  entrada.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === ",") {
      if (entrada.value.trim()) { e.preventDefault(); adicionar(entrada.value); }
      else if (e.key === ",") e.preventDefault();
    }
  });
  // Escolher uma sugestão da lista já adiciona.
  entrada.addEventListener("input", (e) => {
    if (e.inputType === "insertReplacementText" || (e.inputType === undefined && bairros().includes(entrada.value))) adicionar(entrada.value);
  });
  atalho.addEventListener("click", () => { adicionar(v.bairro_base); entrada.focus(); });
  lista.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    v.bairros.splice(Number(b.dataset.i), 1);
    desenhar();
    aoMudar("regiao_atendimento");
    entrada.focus();
  });

  // Ao sair da etapa com algo digitado e não adicionado, adiciona.
  return { desenhar, pendente: () => entrada.value.trim() && adicionar(entrada.value) };
}

// ---------- Você e contato ----------

export const camposPessoa = (v) => `
  ${campo("nome_completo", "Nome completo",
    `<input class="entrada" id="nome_completo" name="nome_completo" maxlength="80" autocomplete="name" value="${esc(v.nome_completo)}">`)}
  ${campo("nome_comercial", 'Como te conhecem <span class="opcional">(opcional)</span>',
    `<input class="entrada" id="nome_comercial" name="nome_comercial" maxlength="60" value="${esc(v.nome_comercial)}" placeholder="Ex.: Seu Raimundo Eletricista">`,
    "Apelido ou nome do negócio. Aparece no lugar do nome completo.")}
  ${campo("whatsapp", "WhatsApp",
    `<input class="entrada" id="whatsapp" name="whatsapp" type="tel" inputmode="numeric" autocomplete="tel-national" value="${esc(formatarTelefone(v.whatsapp))}" placeholder="(85) 9 9999-9999">`,
    "Com DDD. É por aqui que os clientes vão te chamar.")}`;

export const campoMostrarEmail = (v) => `
  <label class="marcar">
    <input type="checkbox" name="mostrar_email" ${v.mostrar_email ? "checked" : ""}>
    <span>Mostrar meu e-mail no anúncio</span>
  </label>`;

// ---------- Código no e-mail (simulado) ----------

// Sem código (null): o e-mail não tem conta e, no sistema real, nada chegaria.
// A tela é a mesma nos dois casos, para ninguém descobrir quem tem conta.
export const campoCodigo = (codigo) => `
  <div class="simulacao"><b>Protótipo:</b> ${codigo
    ? `nenhum e-mail é enviado de verdade. Use o código <strong id="codigo-simulado">${codigo}</strong>.`
    : `este e-mail não tem conta, então nenhum código chegaria. A tela é igual de propósito: assim ninguém descobre quem usa o Logo Ali.`}</div>
  <div class="campo" id="campo-codigo">
    <label class="rotulo" for="codigo">Código</label>
    <input class="entrada codigo-entrada" id="codigo" name="codigo" inputmode="numeric" autocomplete="one-time-code"
      maxlength="6" aria-describedby="erro-codigo">
    ${htmlErro("codigo")}
  </div>`;

// Só números, no máximo 6; apaga o erro ao digitar. Devolve o <input>.
export function ligarCodigo() {
  const entrada = document.getElementById("codigo");
  entrada.addEventListener("input", () => {
    entrada.value = entrada.value.replace(/\D/g, "").slice(0, 6);
    if (document.getElementById("campo-codigo").classList.contains("invalido")) marcarErro("codigo", "");
  });
  return entrada;
}

// ---------- Ligação ----------

export function ligar(form, v, aoMudar = () => {}) {
  function revalidar(nome) {
    const bloco = document.getElementById(`campo-${nome}`);
    if (bloco?.classList.contains("invalido")) {
      marcarErro(nome, validar({ ...v, regiao_atendimento: regiaoDe(v) }, [nome])[nome]);
    }
  }
  function atualizar(el, ehInput) {
    const nome = el.name;
    if (!nome || !(nome in v)) return;
    if (nome === "whatsapp" && ehInput) el.value = formatarTelefone(el.value);
    if (nome === "bairro_base" && !ehInput) el.value = grafia(el.value);
    v[nome] = el.type === "checkbox" ? el.checked : el.value;
    if (nome === "descricao") document.getElementById("contador").textContent = `${el.value.length}/${LIMITE_DESCRICAO}`;
    revalidar(nome);
    aoMudar(nome);
  }
  form.addEventListener("input", (e) => atualizar(e.target, true));
  form.addEventListener("change", (e) => atualizar(e.target, false));

  const fichas = ligarBairros(v, (nome) => { revalidar(nome); aoMudar(nome); });
  if (fichas) {
    fichas.desenhar();
    // O atalho "seu bairro" acompanha o que foi digitado no campo de bairro.
    form.addEventListener("input", (e) => { if (e.target.name === "bairro_base") fichas.desenhar(); });
  }
  return { adicionarPendente: () => fichas?.pendente() };
}
