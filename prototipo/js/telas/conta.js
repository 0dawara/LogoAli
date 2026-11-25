/*
 * Minha conta: dados da pessoa, perfil de quem anuncia e anúncios numa tela só.
 *   #conta          conta + anúncios (ver, editar, pausar, excluir) + sair e excluir conta
 *   #conta/dados    editar meus dados (conta e, se anuncia, o que aparece no anúncio)
 *   #editar-<id>    editar um anúncio
 * O roteador só chega aqui com alguém logado.
 */
import {
  alternarPausa, atualizarConta, atualizarServico, bairros, eu, excluirConta, excluirServico, sair,
  salvarPrestador, servico, whatsappEmUso
} from "../dados.js";
import { campo, confirmar, etiqueta, htmlVoltar, ICONE, mostrarAviso, mostrarErros } from "../ui.js";
import {
  esc, formatarTelefone, iniciais, LIMITE_SERVICOS, MENSAGENS, nomeExibido, soDigitos, validar
} from "../util.js";
import {
  bairrosDe, campoBairros, campoCategoria, campoDescricao, campoMostrarEmail,
  camposPessoa, campoTitulo, grafia, ligar, regiaoDe
} from "./campos.js";
import { descartarRascunho } from "./cadastro.js";
import { renderNaoEncontrado } from "./detalhe.js";

export function renderConta(sub) {
  const e = eu();
  if (sub === "dados") return renderDados(e);

  const { conta, prestador: p } = e;
  const n = e.servicos.length;
  document.getElementById("app").innerHTML = `
    <div class="container pagina">
      <div class="conta-cab">
        <div class="perfil-topo">
          <span class="avatar avatar-g" aria-hidden="true">${esc(iniciais(conta.nome || e.email))}</span>
          <div>
            <h1 class="titulo-pagina">${conta.nome ? `Olá, ${esc(conta.nome)}` : "Sua conta"}</h1>
            <p>${esc(e.email)}</p>
          </div>
        </div>
        <button class="btn btn-secundario btn-pequeno" type="button" id="sair">${ICONE.sair} Sair</button>
      </div>

      <section class="cartao perfil" aria-labelledby="t-dados">
        <div>
          <h2 id="t-dados" class="rotulo-secao">Seus dados</h2>
          <dl>
            <div><dt>Bairro</dt><dd>${esc(conta.bairro)}, ${esc(conta.cidade)}</dd></div>
            ${p ? `
              <div><dt>No anúncio</dt><dd>${esc(nomeExibido(p))}</dd></div>
              <div><dt>WhatsApp</dt><dd>${esc(formatarTelefone(p.whatsapp))}</dd></div>
              <div><dt>E-mail no anúncio</dt><dd>${p.mostrar_email ? "aparece" : "não aparece"}</dd></div>` : ""}
          </dl>
        </div>
        <a class="btn btn-secundario" href="#conta/dados">${ICONE.editar} Editar meus dados</a>
      </section>

      ${p ? `
        <div class="secao-cab">
          <h2>Meus anúncios <span class="contagem">${n} de ${LIMITE_SERVICOS}</span></h2>
          ${n && n < LIMITE_SERVICOS ? `<a class="btn btn-primario btn-pequeno" href="#anunciar">${ICONE.mais} Novo anúncio</a>` : ""}
        </div>
        ${n ? htmlLista(e.servicos) : `
          <div class="vazio">
            <h3>Nenhum anúncio no momento</h3>
            <p>Quando quiser voltar a anunciar, seus dados de contato já estão salvos.</p>
            <div class="acoes"><a class="btn btn-primario" href="#anunciar">Anunciar meu serviço</a></div>
          </div>`}` : `
        <section class="convite" aria-labelledby="t-convite">
          <span class="icone-redondo" aria-hidden="true">${ICONE.megafone}</span>
          <div>
            <h2 id="t-convite">Você também faz algum serviço?</h2>
            <p>Anuncie de graça. Quem precisa no seu bairro te chama no WhatsApp.</p>
          </div>
          <a class="btn btn-primario" href="#anunciar">Anunciar meu serviço</a>
        </section>`}

      <section class="zona-final" aria-labelledby="t-privacidade">
        <h2 id="t-privacidade" class="rotulo-secao">Privacidade</h2>
        <p>Veja o que fazemos com seus dados nos <a href="#privacidade">termos de uso e privacidade</a>. Se quiser sair do Logo Ali, você pode apagar tudo agora.</p>
        <button class="btn btn-perigo btn-pequeno" type="button" id="excluir-conta">${ICONE.lixo} Excluir minha conta</button>
      </section>
    </div>`;

  document.getElementById("sair").addEventListener("click", () => {
    sair();
    descartarRascunho();
    location.hash = "#inicio";
    mostrarAviso("Você saiu da sua conta.");
  });

  document.getElementById("excluir-conta").addEventListener("click", async (ev) => {
    const ok = await confirmar({
      titulo: "Excluir sua conta?",
      texto: p
        ? `Sua conta e ${n === 1 ? "seu anúncio saem" : `seus ${n} anúncios saem`} do Logo Ali e não dá para desfazer.`
        : "Sua conta sai do Logo Ali e não dá para desfazer.",
      botao: "Excluir conta",
      perigo: true
    });
    if (!ok) { ev.target.closest("button").focus(); return; }
    excluirConta();
    descartarRascunho();
    location.hash = "#inicio";
    mostrarAviso("Conta excluída. Seus dados foram apagados.");
  });

  document.querySelector(".lista-anuncios")?.addEventListener("click", async (ev) => {
    const pausar = ev.target.closest("[data-pausar]");
    const excluir = ev.target.closest("[data-excluir]");
    if (pausar) {
      const status = alternarPausa(pausar.dataset.pausar);
      renderConta();
      document.querySelector(`[data-pausar="${pausar.dataset.pausar}"]`)?.focus();
      mostrarAviso(status === "ATIVO" ? "Anúncio no ar de novo." : "Anúncio pausado. Ele não aparece na busca.");
    }
    if (excluir) {
      const s = servico(excluir.dataset.excluir);
      const ok = await confirmar({
        titulo: "Excluir este anúncio?",
        texto: `"${s.titulo}" sai do Logo Ali e não dá para desfazer. Se quiser só dar um tempo, use Pausar.`,
        botao: "Excluir",
        perigo: true
      });
      if (!ok) { excluir.focus(); return; }
      excluirServico(s.id);
      renderConta();
      document.querySelector("#app h1").focus();
      mostrarAviso("Anúncio excluído.");
    }
  });

  return "Minha conta | Logo Ali";
}

function htmlLista(lista) {
  return `
    <ul class="lista-anuncios">
      ${lista.map((s) => {
        const ativo = s.status === "ATIVO";
        return `
        <li class="anuncio${ativo ? "" : " pausado"}">
          <div>
            <div class="anuncio-topo">
              <span class="estado ${ativo ? "estado-ar" : "estado-pausado"}">${ativo ? "No ar" : "Pausado"}</span>
              ${etiqueta(s.categoria_id)}
            </div>
            <h3>${esc(s.titulo)}</h3>
          </div>
          <div class="acoes">
            <a class="btn btn-secundario btn-pequeno" href="#servico-${esc(s.id)}">${ICONE.ver} Ver</a>
            <a class="btn btn-secundario btn-pequeno" href="#editar-${esc(s.id)}">${ICONE.editar} Editar</a>
            <button class="btn btn-secundario btn-pequeno" type="button" data-pausar="${esc(s.id)}">
              ${ativo ? `${ICONE.pausar} Pausar` : `${ICONE.retomar} Reativar`}
            </button>
            <button class="btn btn-perigo btn-pequeno" type="button" data-excluir="${esc(s.id)}" aria-label="Excluir ${esc(s.titulo)}">${ICONE.lixo} Excluir</button>
          </div>
        </li>`;
      }).join("")}
    </ul>`;
}

// ---------- Editar meus dados ----------

function renderDados(e) {
  const { conta, prestador: p } = e;
  const v = {
    nome: conta.nome || "", bairro: conta.bairro || "", cidade: conta.cidade || "Fortaleza",
    nome_completo: p?.nome_completo || "", nome_comercial: p?.nome_comercial || "",
    whatsapp: p?.whatsapp || "", mostrar_email: !!p?.mostrar_email, bairros: []
  };
  const campos = ["nome", "bairro", "cidade", ...(p ? ["nome_completo", "nome_comercial", "whatsapp"] : [])];

  document.getElementById("app").innerHTML = `
    <div class="container pagina estreito">
      ${htmlVoltar("#conta", "Minha conta")}
      <h1 class="titulo-pagina">Meus dados</h1>
      <p class="lead">E-mail da conta: ${esc(e.email)}</p>
      <form class="mt-g" id="form-dados" novalidate>
        <div class="form-corpo">
          <h2 class="rotulo-secao">Sua conta</h2>
          ${campo("nome", "Como podemos te chamar?",
            `<input class="entrada" id="nome" name="nome" maxlength="60" autocomplete="given-name" value="${esc(v.nome)}">`)}
          <div class="duas-col">
            ${campo("bairro", "Bairro",
              `<input class="entrada" id="bairro" name="bairro" list="lista-bairros" autocomplete="off" value="${esc(v.bairro)}">`,
              p ? "Também é o bairro do seu anúncio." : "")}
            ${campo("cidade", "Cidade",
              `<input class="entrada" id="cidade" name="cidade" autocomplete="address-level2" value="${esc(v.cidade)}">`)}
          </div>
          <datalist id="lista-bairros">${bairros().map((b) => `<option value="${esc(b)}">`).join("")}</datalist>
          ${p ? `
            <h2 class="rotulo-secao mt">No seu anúncio</h2>
            ${camposPessoa(v)}
            ${campoMostrarEmail(v)}` : ""}
        </div>
        <div class="form-acoes">
          <a class="btn btn-secundario btn-grande" href="#conta">Cancelar</a>
          <button class="btn btn-primario btn-grande" type="submit">Salvar</button>
        </div>
      </form>
    </div>`;

  const form = document.getElementById("form-dados");
  ligar(form, v);
  form.bairro.addEventListener("change", () => { form.bairro.value = grafia(form.bairro.value); v.bairro = form.bairro.value; });
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const erros = validar(v, campos);
    if (p && !erros.whatsapp && whatsappEmUso(v.whatsapp)) erros.whatsapp = MENSAGENS.whatsapp_em_uso;
    if (mostrarErros(erros, campos)) return;
    atualizarConta({ nome: v.nome.trim(), bairro: grafia(v.bairro), cidade: v.cidade.trim() });
    if (p) {
      salvarPrestador({
        nome_completo: v.nome_completo.trim(),
        nome_comercial: v.nome_comercial.trim(),
        whatsapp: soDigitos(v.whatsapp),
        mostrar_email: v.mostrar_email
      });
    }
    location.hash = "#conta";
    mostrarAviso("Dados salvos.");
  });
  return "Meus dados | Logo Ali";
}

// ---------- Editar anúncio ----------

const CAMPOS_SERVICO = ["titulo", "categoria_id", "descricao", "regiao_atendimento"];

export function renderEditar(id) {
  const e = eu();
  const s = e.servicos.find((x) => x.id === id);
  if (!s) return renderNaoEncontrado();
  const v = {
    titulo: s.titulo, categoria_id: s.categoria_id, descricao: s.descricao,
    bairro_base: e.prestador.bairro_base, bairros: bairrosDe(s.regiao_atendimento)
  };

  document.getElementById("app").innerHTML = `
    <div class="container pagina">
      ${htmlVoltar("#conta", "Minha conta")}
      <h1 class="titulo-pagina">Editar anúncio</h1>
      <p class="lead">As mudanças aparecem na hora para quem visitar o anúncio.</p>
      <form class="mt-g form-estreito" id="form-editar" novalidate>
        <div class="form-corpo">
          ${campoTitulo(v)}
          ${campoCategoria(v)}
          ${campoDescricao(v)}
          ${campoBairros(v, { comLista: true })}
        </div>
        <div class="form-acoes">
          <a class="btn btn-secundario btn-grande" href="#conta">Cancelar</a>
          <button class="btn btn-primario btn-grande" type="submit">Salvar alterações</button>
        </div>
      </form>
    </div>`;

  const form = document.getElementById("form-editar");
  const ligacao = ligar(form, v);
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    ligacao.adicionarPendente();
    const dados = {
      titulo: v.titulo.trim(), categoria_id: v.categoria_id,
      descricao: v.descricao.trim(), regiao_atendimento: regiaoDe(v)
    };
    if (mostrarErros(validar(dados, CAMPOS_SERVICO), CAMPOS_SERVICO)) return;
    atualizarServico(s.id, dados);
    location.hash = "#conta";
    mostrarAviso("Alterações salvas.");
  });
  return "Editar anúncio | Logo Ali";
}
