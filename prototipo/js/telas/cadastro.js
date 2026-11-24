import { bairros, cadastrar, categorias, prestadorLocal } from "../dados.js";
import { htmlCard, ICONE, mostrarAviso } from "../ui.js";
import { esc, formatarTelefone, nomeExibido, soDigitos, telefoneValido } from "../util.js";

const LIMITE_DESCRICAO = 400;

const MENSAGENS = {
  nome_completo: "Informe seu nome completo.",
  cidade: "Informe sua cidade.",
  bairro_base: "Informe o bairro onde você mora ou trabalha.",
  titulo: "Escreva o que você faz, em poucas palavras.",
  categoria_id: "Escolha a categoria do seu serviço.",
  descricao: "Conte um pouco sobre o serviço (pelo menos 20 letras).",
  regiao_atendimento: "Informe pelo menos um bairro onde você atende.",
  whatsapp: "Por favor, informe um número de contato válido",
  email: "Esse e-mail parece incompleto. Confira ou deixe em branco.",
  lgpd: "Marque esta opção para publicar. Sem ela o anúncio não vai ao ar."
};

export function renderCadastro(prestadorId) {
  const app = document.getElementById("app");
  const existente = prestadorId ? prestadorLocal(prestadorId) : null;
  if (prestadorId && !existente) {
    history.replaceState(null, "", "#anunciar");
  }

  const tituloCab = existente ? "Cadastrar outro serviço" : "Cadastrar meu serviço";
  const subtituloCab = existente
    ? "Seus dados de contato já estão salvos neste aparelho. Só falta descrever o serviço."
    : "É grátis e leva uns 3 minutos. Quem procurar seu serviço no bairro vai poder te chamar direto no WhatsApp.";

  app.innerHTML = `
    <div class="secao">
      <a class="voltar" href="#inicio">${ICONE.voltar} Voltar aos serviços</a>
      <header class="form-cab">
        <h1>${tituloCab}</h1>
        <p>${subtituloCab}</p>
      </header>

      <div class="form-layout">
        <form id="form-cadastro" novalidate>
          ${existente ? `
            <section class="bloco resumo-prestador" aria-label="Seus dados">
              <p>Cadastrando como <strong>${esc(nomeExibido(existente))}</strong>, ${esc(existente.bairro_base)}, ${esc(existente.cidade)}. WhatsApp ${esc(formatarTelefone(existente.whatsapp))}.</p>
              <p><a href="#anunciar">Não é você? Cadastrar outra pessoa</a></p>
            </section>
          ` : `
            <fieldset>
              <legend>Sobre você</legend>
              ${campo("nome_completo", "Nome completo", `<input class="entrada" id="nome_completo" name="nome_completo" autocomplete="name" required>`)}
              ${campo("nome_comercial", 'Como te conhecem <span class="opcional">(opcional)</span>', `<input class="entrada" id="nome_comercial" name="nome_comercial" placeholder="Ex.: Seu Raimundo Eletricista">`, "Apelido ou nome do seu negócio. Aparece no lugar do nome completo.")}
              <div class="duas-col">
                ${campo("cidade", "Cidade", `<input class="entrada" id="cidade" name="cidade" value="Fortaleza" autocomplete="address-level2" required>`)}
                ${campo("bairro_base", "Seu bairro", `<input class="entrada" id="bairro_base" name="bairro_base" list="lista-bairros" autocomplete="off" required>
                  <datalist id="lista-bairros">${bairros().map((b) => `<option value="${esc(b)}">`).join("")}</datalist>`)}
              </div>
            </fieldset>
          `}

          <fieldset>
            <legend>Seu serviço</legend>
            ${campo("titulo", "O que você faz", `<input class="entrada" id="titulo" name="titulo" maxlength="70" placeholder="Ex.: Conserto de ar-condicionado" required>`, "Escreva como o cliente procuraria.")}
            <fieldset class="campo grupo-cat" id="campo-categoria_id" aria-describedby="erro-categoria_id">
              <legend class="campo-rotulo">Categoria</legend>
              <div class="cat-opcoes">
                ${categorias().map((c) => `
                  <label class="cat-opcao">
                    <input type="radio" name="categoria_id" value="${c.id}">
                    <span><span aria-hidden="true">${c.icone}</span>${esc(c.nome)}</span>
                  </label>`).join("")}
              </div>
              <span class="erro-msg" id="erro-categoria_id">${ICONE.alerta}<span></span></span>
            </fieldset>
            ${campo("descricao", `Descrição <span class="contador" id="contador">0/${LIMITE_DESCRICAO}</span>`, `<textarea class="area" id="descricao" name="descricao" maxlength="${LIMITE_DESCRICAO}" required placeholder="Conte o que você faz, há quanto tempo e se leva material."></textarea>`)}
            ${campo("regiao_atendimento", "Bairros onde você atende", `<input class="entrada" id="regiao_atendimento" name="regiao_atendimento" placeholder="Ex.: Cocó, Aldeota, Papicu" required>`, "Separe os bairros por vírgula.")}
          </fieldset>

          ${existente ? "" : `
            <fieldset>
              <legend>Contato</legend>
              ${campo("whatsapp", "WhatsApp", `<input class="entrada" id="whatsapp" name="whatsapp" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="(85) 9 9999-9999" required>`, "Com DDD. É por aqui que os clientes vão te chamar.")}
              ${campo("email", 'E-mail <span class="opcional">(opcional)</span>', `<input class="entrada" id="email" name="email" type="email" autocomplete="email">`)}
            </fieldset>
          `}

          <div class="campo" id="campo-lgpd">
            <div class="lgpd">
              <input type="checkbox" id="lgpd" name="lgpd" aria-describedby="erro-lgpd">
              <label for="lgpd">Entendo que meu nome, bairro e WhatsApp vão ficar visíveis para qualquer pessoa no site, para que possam me contratar.</label>
            </div>
            <span class="erro-msg" id="erro-lgpd">${ICONE.alerta}<span></span></span>
          </div>

          <button class="btn btn-sol btn-grande" type="submit">Cadastrar serviço</button>
        </form>

        <aside class="previa" aria-label="Prévia do anúncio">
          <h2>Assim seu anúncio vai aparecer</h2>
          <div id="previa"></div>
        </aside>
      </div>
    </div>`;

  const form = document.getElementById("form-cadastro");
  const zap = document.getElementById("whatsapp");
  const desc = document.getElementById("descricao");

  if (zap) {
    zap.addEventListener("input", () => {
      zap.value = formatarTelefone(zap.value);
    });
  }
  desc.addEventListener("input", () => {
    document.getElementById("contador").textContent = `${desc.value.length}/${LIMITE_DESCRICAO}`;
  });

  // Prévia ao vivo e limpeza de erro ao corrigir
  form.addEventListener("input", (e) => {
    atualizarPrevia(form, existente);
    const bloco = e.target.closest(".campo");
    if (bloco && bloco.classList.contains("invalido")) validarCampo(form, e.target.name);
  });
  form.addEventListener("change", (e) => {
    atualizarPrevia(form, existente);
    const bloco = e.target.closest(".campo");
    if (bloco && bloco.classList.contains("invalido")) validarCampo(form, e.target.name);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nomes = existente
      ? ["titulo", "categoria_id", "descricao", "regiao_atendimento", "lgpd"]
      : ["nome_completo", "cidade", "bairro_base", "titulo", "categoria_id", "descricao", "regiao_atendimento", "whatsapp", "email", "lgpd"];
    const invalidos = nomes.filter((n) => !validarCampo(form, n));
    if (invalidos.length) {
      const primeiro = invalidos[0] === "categoria_id"
        ? form.querySelector('input[name="categoria_id"]')
        : form.elements[invalidos[0]];
      primeiro.focus();
      primeiro.scrollIntoView({ behavior: "smooth", block: "center" });
      mostrarAviso(invalidos.length === 1 ? "Falta corrigir 1 campo." : `Faltam corrigir ${invalidos.length} campos.`);
      return;
    }
    publicar(form, existente);
  });

  atualizarPrevia(form, existente);
  return existente ? "Cadastrar outro serviço | Logo Ali" : "Cadastrar meu serviço | Logo Ali";
}

function campo(nome, rotulo, controle, dica) {
  const ids = [dica ? `dica-${nome}` : "", `erro-${nome}`].filter(Boolean).join(" ");
  const ctrl = controle.replace(/^(<(input|textarea)[^>]*?)(\/?>)/, `$1 aria-describedby="${ids}"$3`);
  return `
    <div class="campo" id="campo-${nome}">
      <label class="campo-rotulo" for="${nome}">${rotulo}</label>
      ${ctrl}
      ${dica ? `<span class="campo-dica" id="dica-${nome}">${dica}</span>` : ""}
      <span class="erro-msg" id="erro-${nome}">${ICONE.alerta}<span></span></span>
    </div>`;
}

function validarCampo(form, nome) {
  const v = (n) => (form.elements[n] ? String(form.elements[n].value || "").trim() : "");
  let ok;
  switch (nome) {
    case "nome_completo": ok = v(nome).split(/\s+/).filter(Boolean).length >= 2; break;
    case "categoria_id": ok = !!form.querySelector('input[name="categoria_id"]:checked'); break;
    case "descricao": ok = v(nome).length >= 20; break;
    case "whatsapp": ok = telefoneValido(v(nome)); break;
    case "email": ok = !v(nome) || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v(nome)); break;
    case "lgpd": ok = form.elements.lgpd.checked; break;
    default: ok = v(nome).length >= 2;
  }
  const bloco = document.getElementById(`campo-${nome}`);
  if (bloco) {
    bloco.classList.toggle("invalido", !ok);
    bloco.querySelector(".erro-msg span").textContent = ok ? "" : MENSAGENS[nome];
    const ctrl = nome === "categoria_id" ? null : form.elements[nome];
    if (ctrl && ctrl.setAttribute) ctrl.setAttribute("aria-invalid", String(!ok));
  }
  return ok;
}

function dadosDoForm(form, existente) {
  const f = form.elements;
  const cat = form.querySelector('input[name="categoria_id"]:checked');
  const prestador = existente || {
    nome_completo: f.nome_completo.value.trim(),
    nome_comercial: f.nome_comercial.value.trim(),
    cidade: f.cidade.value.trim(),
    bairro_base: f.bairro_base.value.trim(),
    whatsapp: soDigitos(f.whatsapp.value),
    email: f.email.value.trim()
  };
  return {
    prestador,
    servico: {
      categoria_id: cat ? cat.value : "",
      titulo: f.titulo.value.trim(),
      descricao: f.descricao.value.trim(),
      regiao_atendimento: f.regiao_atendimento.value.trim()
    }
  };
}

function atualizarPrevia(form, existente) {
  const { prestador, servico } = dadosDoForm(form, existente);
  if (!servico.regiao_atendimento) servico.regiao_atendimento = prestador.bairro_base;
  document.getElementById("previa").innerHTML = htmlCard(servico, prestador, { previa: true });
}

function publicar(form, existente) {
  const { prestador, servico } = dadosDoForm(form, existente);
  const { servico: s, salvou } = cadastrar({
    prestador: existente ? null : prestador,
    prestadorId: existente?.id,
    servico
  });
  location.hash = `#servico-${s.id}`;
  mostrarAviso(
    salvou
      ? "Serviço cadastrado com sucesso."
      : "Serviço cadastrado só nesta visita: este navegador não deixou salvar."
  );
}
