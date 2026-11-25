/*
 * Página inicial pública (landing): explica o Logo Ali e leva a criar conta.
 * O catálogo e os contatos só aparecem para quem entrou.
 *   #inicio                 topo da página
 *   #inicio/<seção>         rola até a seção (como-funciona, categorias, quem-anuncia, confianca)
 * Também aqui: #privacidade, com os termos de uso e a política de privacidade.
 */
import { categorias, eu, prestadorDe, servicos } from "../dados.js";
import { htmlIlustracao } from "../ilustracao.js";
import { htmlCard, htmlVoltar, ICONE, iconeCategoria } from "../ui.js";
import { esc } from "../util.js";

const check = (texto) => `<li>${ICONE.check}${texto}</li>`;

export function renderLanding() {
  const exemplo = servicos().find((s) => s.categoria_id === "alimentacao") || servicos()[0];

  document.getElementById("app").innerHTML = `
    <section class="container hero" aria-labelledby="titulo-landing">
      <div class="hero-texto">
        <span class="selo-texto">Serviços de bairro em Fortaleza</span>
        <h1 id="titulo-landing">Quem resolve mora logo ali.</h1>
        <p class="hero-lead">Eletricista, diarista, costureira, professor de reforço e muito mais gente do seu bairro. Você encontra, chama no WhatsApp e combina direto, sem taxa.</p>
        <div class="acoes acoes-esq">
          <a class="btn btn-primario btn-grande" href="#criar-conta">Criar minha conta</a>
          <a class="btn btn-secundario btn-grande" href="#entrar">Já tenho conta</a>
        </div>
        <ul class="checks">
          ${check("Grátis para todo mundo")}
          ${check("Sem senha")}
          ${check("Sem taxa nem comissão")}
        </ul>
      </div>
      ${htmlIlustracao("ilu-hero")}
    </section>

    <section class="secao-landing" id="como-funciona" aria-labelledby="t-como">
      <div class="container">
        <h2 id="t-como">Como funciona</h2>
        <p class="secao-sub">Três passos, e nenhum deles custa nada.</p>
        <ol class="passos">
          <li class="passo">
            <span class="passo-n" aria-hidden="true">1</span>
            <h3>Crie sua conta</h3>
            <p>Só nome e e-mail. Sem senha: a gente manda um código para você entrar.</p>
          </li>
          <li class="passo">
            <span class="passo-n" aria-hidden="true">2</span>
            <h3>Encontre quem atende perto</h3>
            <p>Busque pelo serviço e pelo bairro. Veja o que cada pessoa faz e onde atende.</p>
          </li>
          <li class="passo">
            <span class="passo-n" aria-hidden="true">3</span>
            <h3>Combine no WhatsApp</h3>
            <p>Um toque abre a conversa. Valor, dia e hora vocês acertam direto.</p>
          </li>
        </ol>
      </div>
    </section>

    <section class="secao-landing secao-alt" id="categorias" aria-labelledby="t-cats">
      <div class="container">
        <h2 id="t-cats">O que tem por aqui</h2>
        <p class="secao-sub">${categorias().length} categorias para começar, com gente de vários bairros de Fortaleza.</p>
        <ul class="cats-info">
          ${categorias().map((c) => `
            <li>
              <span class="cats-info-ic">${iconeCategoria(c.id)}</span>
              <div><h3>${esc(c.nome)}</h3><p>${esc(c.descricao || "")}</p></div>
            </li>`).join("")}
        </ul>
      </div>
    </section>

    <section class="secao-landing" id="quem-anuncia" aria-labelledby="t-anuncia">
      <div class="container duas-metades">
        <div>
          <span class="selo-texto">Para quem trabalha por conta própria</span>
          <h2 id="t-anuncia">Você faz algum serviço? Anuncie de graça.</h2>
          <ul class="lista-check">
            ${check("Leva uns 3 minutos, direto do celular.")}
            ${check("Quem precisa no seu bairro te chama no WhatsApp.")}
            ${check("Pause, edite ou apague o anúncio quando quiser.")}
          </ul>
          <div class="acoes acoes-esq">
            <a class="btn btn-primario btn-grande" href="#criar-conta" data-destino="#anunciar">${ICONE.megafone} Criar conta e anunciar</a>
          </div>
        </div>
        ${exemplo ? `<div class="vitrine" aria-hidden="true">${htmlCard(exemplo, prestadorDe(exemplo), { previa: true })}<span class="vitrine-selo">${ICONE.check} Seu anúncio no ar</span></div>` : ""}
      </div>
    </section>

    <section class="faixa-escura" id="confianca" aria-labelledby="t-confianca">
      <div class="container">
        <h2 id="t-confianca">Contato direto, sem ninguém no meio</h2>
        <p class="secao-sub">O Logo Ali só aproxima. O combinado é entre você e o profissional.</p>
        <ul class="confianca">
          <li><span class="confianca-ic">${ICONE.carteira}</span><h3>Sem taxa, nunca</h3><p>Ninguém paga para anunciar nem para contratar. Não pedimos cartão nem CPF.</p></li>
          <li><span class="confianca-ic">${ICONE.escudo}</span><h3>Contato protegido</h3><p>Só quem tem conta com e-mail confirmado vê o WhatsApp dos profissionais. Isso afasta robôs e golpes.</p></li>
          <li><span class="confianca-ic">${ICONE.pessoaOk}</span><h3>Você no controle</h3><p>Corrija seus dados ou apague sua conta quando quiser, direto em Minha conta.</p></li>
        </ul>
      </div>
    </section>

    <section class="container cta-final" aria-labelledby="t-cta">
      <div class="cta-final-in">
        <h2 id="t-cta">Seu bairro tem mais gente boa do que você imagina.</h2>
        <p>Nesta primeira versão, o Logo Ali funciona em Fortaleza.</p>
        <div class="acoes acoes-esq">
          <a class="btn btn-primario btn-grande" href="#criar-conta">Criar minha conta</a>
          <a class="btn btn-secundario btn-grande" href="#entrar">Já tenho conta</a>
        </div>
      </div>
    </section>`;

  return "Logo Ali | Quem resolve mora logo ali";
}

// ---------- Termos de uso e privacidade ----------

export function renderPrivacidade() {
  document.getElementById("app").innerHTML = `
    <div class="container pagina texto-longo">
      ${eu() ? htmlVoltar("#conta", "Minha conta") : htmlVoltar("#inicio", "Início")}
      <h1 class="titulo-pagina">Termos de uso e privacidade</h1>
      <p class="lead">Em poucas palavras, o que fazemos com os seus dados e o que combinamos com você.</p>
      <p class="simulacao mt-g"><b>Protótipo:</b> texto provisório, para validar com a comunidade. Precisa de revisão antes de ir ao ar.</p>

      <h2>O que pedimos</h2>
      <ul>
        <li><b>Para criar a conta:</b> nome, e-mail e bairro.</li>
        <li><b>Para anunciar:</b> nome completo, apelido (se quiser), WhatsApp e os bairros onde você atende.</li>
        <li>Não pedimos CPF, cartão, endereço nem senha.</li>
      </ul>

      <h2>Quem vê o quê</h2>
      <ul>
        <li>Seu e-mail e seu bairro de cadastro não aparecem para ninguém.</li>
        <li>Se você anunciar, quem tem conta no Logo Ali vê seu nome, bairro, WhatsApp e o que você faz. O e-mail só aparece se você marcar essa opção.</li>
        <li>Quem recebe o link de um anúncio sem ter conta vê o serviço, o apelido (ou o primeiro nome) e o bairro, mas não o contato nem o nome completo.</li>
      </ul>

      <h2>Para que usamos</h2>
      <ul>
        <li>O e-mail serve para mandar o código de entrada. Não mandamos propaganda.</li>
        <li>O bairro serve para mostrar primeiro quem atende perto de você.</li>
        <li>Não vendemos nem passamos seus dados para ninguém.</li>
      </ul>

      <h2>Seus direitos (LGPD)</h2>
      <ul>
        <li>Ver e corrigir seus dados a qualquer hora, em <b>Minha conta</b>.</li>
        <li>Apagar sua conta e seus anúncios de uma vez, em <b>Minha conta → Excluir minha conta</b>.</li>
      </ul>

      <h2>Combinados de uso</h2>
      <ul>
        <li>O Logo Ali não cobra nada e não participa do combinado: valor, prazo e pagamento são entre você e o profissional.</li>
        <li>Anuncie só serviços que você mesmo faz, com informações verdadeiras.</li>
        <li>Anúncios falsos, ofensivos ou ilegais podem ser ocultados pela equipe.</li>
      </ul>
    </div>`;
  return "Termos de uso e privacidade | Logo Ali";
}
