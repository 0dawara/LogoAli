import { categoria, ehLocal, porId, prestadorDe, servicos } from "../dados.js";
import { htmlCard, ICONE, mostrarAviso } from "../ui.js";
import {
  dataLegivel, esc, formatarTelefone, iniciais, linkWhatsApp, listaBairros,
  nomeExibido, primeiroNome, soDigitos
} from "../util.js";

export function renderDetalhe(id) {
  const s = porId(servicos(), id);
  const p = s && prestadorDe(s);
  if (!s || !p) return renderNaoEncontrado();

  const app = document.getElementById("app");
  const cat = categoria(s.categoria_id);
  const zap = linkWhatsApp(s, p);
  const bairros = listaBairros(s.regiao_atendimento);
  const outros = servicos().filter((x) => x.id !== s.id && (x.prestador_id === p.id || x.categoria_id === s.categoria_id)).slice(0, 3);
  document.body.classList.add("tem-barra");

  app.innerHTML = `
    <div class="secao com-barra">
      <a class="voltar" href="#inicio">${ICONE.voltar} Voltar aos serviços</a>

      <div class="detalhe">
        <article>
          <header class="detalhe-cab">
            <span class="card-cat"><span aria-hidden="true">${cat.icone}</span> ${esc(cat.nome)}</span>
            <h1>${esc(s.titulo)}</h1>
            <div class="pessoa">
              <span class="avatar" aria-hidden="true">${esc(iniciais(p.nome_completo))}</span>
              <div>
                <p class="pessoa-nome">${esc(nomeExibido(p))}</p>
                <p class="pessoa-sub">${p.nome_comercial ? esc(p.nome_completo) + ", " : ""}${esc(p.bairro_base)}, ${esc(p.cidade)}</p>
              </div>
            </div>
          </header>

          <section class="bloco" aria-labelledby="t-sobre">
            <h2 id="t-sobre">Sobre o serviço</h2>
            <p>${esc(s.descricao)}</p>
          </section>

          <section class="bloco" aria-labelledby="t-onde">
            <h2 id="t-onde">Onde atende</h2>
            <ul class="bairros">${bairros.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
          </section>

          ${ehLocal(s) ? `<p class="nota-local">Este anúncio foi cadastrado neste aparelho e, no protótipo, só aparece aqui. <a href="#anunciar-${esc(p.id)}">Cadastrar outro serviço com os mesmos dados</a></p>` : ""}
        </article>

        <aside class="painel-contato" aria-labelledby="t-contato">
          <h2 id="t-contato">Falar com ${esc(primeiroNome(p))}</h2>
          <a class="btn btn-zap btn-grande" href="${zap}" target="_blank" rel="noopener">${ICONE.conversa} Falar no WhatsApp</a>
          <a class="btn btn-linha" href="tel:+55${soDigitos(p.whatsapp)}">${ICONE.telefone} Ligar ${esc(formatarTelefone(p.whatsapp))}</a>
          ${p.email ? `<a class="btn btn-linha" href="mailto:${esc(p.email)}">Enviar e-mail</a>` : ""}
          <button class="btn btn-linha" type="button" id="copiar">${ICONE.link} Copiar link do anúncio</button>
          <p class="nota">Valor e prazo você combina direto com ${esc(primeiroNome(p))}. O Logo Ali não cobra nada de ninguém.</p>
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
      <a class="btn btn-zap btn-grande" href="${zap}" target="_blank" rel="noopener">${ICONE.conversa} Falar no WhatsApp</a>
    </div>`;

  document.getElementById("copiar").addEventListener("click", async () => {
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      mostrarAviso("Link copiado. Agora é só colar no grupo.");
    } catch (e) {
      mostrarAviso("Não deu para copiar. Copie o endereço na barra do navegador.");
    }
  });

  return `${s.titulo} | Logo Ali`;
}

export function renderNaoEncontrado() {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div class="secao">
      <a class="voltar" href="#inicio">${ICONE.voltar} Voltar aos serviços</a>
      <div class="vazio vazio-pagina">
        <h1 class="condensada">Anúncio não encontrado</h1>
        <p>Ele pode ter sido removido, ou o link está incompleto.</p>
        <div class="acoes"><a class="btn btn-sol" href="#inicio">Ver todos os serviços</a></div>
      </div>
    </div>`;
  return "Anúncio não encontrado | Logo Ali";
}
