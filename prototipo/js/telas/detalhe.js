/*
 * Página do anúncio (#servico-<id>).
 * Com conta: tudo, inclusive WhatsApp, ligar e e-mail.
 * Sem conta (link compartilhado): o anúncio aparece, mas o contato fica atrás
 * de "Criar minha conta"; depois de entrar, a pessoa volta para este anúncio.
 */
import { alternarPausa, ehMeu, eu, prestadorDe, servico, servicos } from "../dados.js";
import { etiqueta, guardarDestino, htmlCard, htmlVoltar, ICONE, mostrarAviso } from "../ui.js";
import {
  dataLegivel, esc, formatarTelefone, iniciais, linkWhatsApp, listaBairros,
  nomeExibido, primeiroNome, soDigitos
} from "../util.js";

// Sem conta (publico), só o necessário: o apelido ou o primeiro nome, nunca o nome completo.
// É o mesmo recorte que a rota pública da API devolve.
const nomePublico = (p) => p.nome_comercial || primeiroNome(p);

function htmlAnuncio(s, p, { publico = false } = {}) {
  const atende = [...new Set(listaBairros(s.regiao_atendimento))];
  const nome = publico ? nomePublico(p) : nomeExibido(p);
  return `
    <article>
      ${etiqueta(s.categoria_id)}
      <h1>${esc(s.titulo)}</h1>
      <div class="pessoa">
        <span class="avatar avatar-g" aria-hidden="true">${esc(iniciais(publico ? nome : p.nome_completo))}</span>
        <div>
          <p class="pessoa-nome">${esc(nome)}</p>
          <p class="pessoa-sub">${!publico && p.nome_comercial ? `${esc(p.nome_completo)} · ` : ""}${esc(p.bairro_base)}, ${esc(p.cidade)}</p>
        </div>
      </div>

      <section class="trecho" aria-labelledby="t-sobre">
        <h2 id="t-sobre">Sobre o serviço</h2>
        <p>${esc(s.descricao)}</p>
      </section>

      <section class="trecho" aria-labelledby="t-onde">
        <h2 id="t-onde">Atende em</h2>
        <ul class="bairros">${atende.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      </section>
    </article>`;
}

export function renderDetalhe(id) {
  const s = servico(id);
  const p = s && prestadorDe(s);
  const meu = ehMeu(s);
  // Anúncio pausado só aparece para quem é dono.
  if (!s || !p || (s.status !== "ATIVO" && !meu)) return renderNaoEncontrado();
  if (!eu()) return renderPorta(s, p);

  const app = document.getElementById("app");
  const zap = linkWhatsApp(s, p);
  const nome = primeiroNome(p) || nomeExibido(p);
  const outros = servicos()
    .filter((x) => x.id !== s.id && (x.prestador_id === p.id || x.categoria_id === s.categoria_id))
    .slice(0, 3);
  document.body.classList.add("tem-barra");

  app.innerHTML = `
    <div class="container pagina com-barra">
      ${htmlVoltar("#servicos", "Serviços")}

      ${meu ? `
        <div class="faixa ${s.status === "ATIVO" ? "" : "faixa-aviso"} mt">
          <span>${s.status === "ATIVO" ? "Este anúncio é seu." : "Pausado: este anúncio não aparece na busca."}</span>
          <span class="acoes">
            ${s.status === "ATIVO" ? "" : `<button class="btn btn-secundario btn-pequeno" type="button" id="reativar">${ICONE.retomar} Reativar</button>`}
            <a class="btn btn-secundario btn-pequeno" href="#editar-${esc(s.id)}">${ICONE.editar} Editar</a>
          </span>
        </div>` : ""}

      <div class="detalhe">
        ${htmlAnuncio(s, p)}

        <aside class="painel-contato" aria-labelledby="t-contato">
          <h2 id="t-contato">Fale com ${esc(nome)}</h2>
          <a class="btn btn-zap btn-grande" href="${zap}" target="_blank" rel="noopener">${ICONE.conversa} Chamar no WhatsApp</a>
          <div class="duas-acoes">
            <a class="btn btn-secundario" href="tel:+55${soDigitos(p.whatsapp)}" aria-label="Ligar para ${esc(formatarTelefone(p.whatsapp))}">${ICONE.telefone} Ligar</a>
            <button class="btn btn-secundario" type="button" id="copiar">${ICONE.link} Copiar link</button>
          </div>
          ${p.mostrar_email && p.email ? `<a class="btn btn-secundario" href="mailto:${esc(p.email)}">${ICONE.email} ${esc(p.email)}</a>` : ""}
          <p class="nota">Valor e prazo você combina direto com ${esc(nome)}. O Logo Ali não cobra nada de ninguém.</p>
          <p class="nota">Anunciado em ${dataLegivel(s.data_criacao)}.</p>
        </aside>
      </div>

      ${outros.length ? `
        <section class="relacionados" aria-labelledby="t-rel">
          <h2 id="t-rel">Veja também</h2>
          <ul class="grade">${outros.map((o) => `<li>${htmlCard(o, prestadorDe(o))}</li>`).join("")}</ul>
        </section>` : ""}
    </div>

    <div class="barra-zap">
      <a class="btn btn-zap btn-grande" href="${zap}" target="_blank" rel="noopener">${ICONE.conversa} Chamar no WhatsApp</a>
      <a class="btn btn-secundario btn-grande btn-icone" href="tel:+55${soDigitos(p.whatsapp)}" aria-label="Ligar para ${esc(nome)}">${ICONE.telefone}</a>
    </div>`;

  document.getElementById("copiar").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      mostrarAviso("Link copiado. Agora é só colar no grupo.");
    } catch (e) {
      mostrarAviso("Não deu para copiar. Copie o endereço na barra do navegador.");
    }
  });
  document.getElementById("reativar")?.addEventListener("click", () => {
    alternarPausa(s.id);
    mostrarAviso("Anúncio no ar de novo.");
    renderDetalhe(id);
  });

  return `${s.titulo} | Logo Ali`;
}

// Link de anúncio aberto por quem ainda não tem conta.
function renderPorta(s, p) {
  const nome = nomePublico(p);
  guardarDestino(`#servico-${s.id}`);
  document.body.classList.add("tem-barra");

  document.getElementById("app").innerHTML = `
    <div class="container pagina com-barra">
      ${htmlVoltar("#inicio", "Conheça o Logo Ali")}
      <div class="detalhe">
        ${htmlAnuncio(s, p, { publico: true })}
        <aside class="painel-contato porta" aria-labelledby="t-porta">
          <span class="icone-redondo" aria-hidden="true">${ICONE.cadeado}</span>
          <h2 id="t-porta">Para falar com ${esc(nome)}, entre no Logo Ali</h2>
          <p>O WhatsApp dos profissionais aparece só para quem tem conta. É grátis e leva 1 minuto.</p>
          <a class="btn btn-primario btn-grande" href="#criar-conta">Criar minha conta</a>
          <a class="btn btn-secundario" href="#entrar">Já tenho conta</a>
          <p class="nota">Sem senha e sem taxa. Depois de entrar, você volta direto para este anúncio.</p>
        </aside>
      </div>
    </div>

    <div class="barra-zap barra-uma">
      <a class="btn btn-primario btn-grande" href="#criar-conta">${ICONE.cadeado} Criar conta para chamar</a>
    </div>`;

  return `${s.titulo} | Logo Ali`;
}

export function renderNaoEncontrado(pagina = false) {
  const voltar = eu() ? "#servicos" : "#inicio";
  document.getElementById("app").innerHTML = `
    <div class="container pagina">
      ${htmlVoltar(voltar, eu() ? "Serviços" : "Início")}
      <div class="vazio mt">
        ${ICONE.buscaVazia}
        <h1>${pagina ? "Página não encontrada" : "Anúncio não encontrado"}</h1>
        <p>${pagina ? "O link pode estar incompleto." : "Ele pode ter sido pausado ou removido, ou o link está incompleto."}</p>
        <div class="acoes"><a class="btn btn-primario" href="${voltar}">${eu() ? "Ver todos os serviços" : "Conhecer o Logo Ali"}</a></div>
      </div>
    </div>`;
  return "Não encontrado | Logo Ali";
}
