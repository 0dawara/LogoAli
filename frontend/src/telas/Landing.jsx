/*
 * Página inicial pública (RF-10) e termos de uso e privacidade.
 * Nada aqui mostra dado de prestador: o card de exemplo é fictício.
 */
import { useContext } from "preact/hooks";
import { Card } from "../componentes/Card.jsx";
import { Voltar } from "../componentes/Campo.jsx";
import { Ilustracao } from "../componentes/Ilustracao.jsx";
import { categoria, Contexto } from "../contexto.js";
import { useTitulo } from "../hooks.js";
import { Icone, IconeCategoria } from "../icones.jsx";

const EXEMPLO = {
  s: { titulo: "Quentinhas caseiras no almoço", categoria_id: "alimentacao", regiao_atendimento: "Fátima, Benfica, Parangaba, Montese" },
  p: { nome_completo: "Socorro", nome_comercial: "Quentinhas da Socorro", bairro_base: "Fátima" }
};

const Check = ({ children }) => <li><Icone nome="check" />{children}</li>;

const BotoesConta = () => (
  <div class="acoes acoes-esq">
    <a class="btn btn-primario btn-grande" href="#criar-conta">Criar minha conta</a>
    <a class="btn btn-secundario btn-grande" href="#entrar">Já tenho conta</a>
  </div>
);

export function Landing() {
  const { publico } = useContext(Contexto);
  useTitulo("Logo Ali | Quem resolve mora logo ali");

  return (
    <>
      <section class="container hero" aria-labelledby="titulo-landing">
        <div class="hero-texto">
          <span class="selo-texto">Serviços de bairro em Fortaleza</span>
          <h1 id="titulo-landing">Quem resolve mora logo ali.</h1>
          <p class="hero-lead">Eletricista, diarista, costureira, professor de reforço e muito mais gente do seu bairro. Você encontra, chama no WhatsApp e combina direto, sem taxa.</p>
          <BotoesConta />
          <ul class="checks">
            <Check>Grátis para todo mundo</Check>
            <Check>Sem senha</Check>
            <Check>Sem taxa nem comissão</Check>
          </ul>
        </div>
        <Ilustracao classe="ilu-hero" />
      </section>

      <section class="secao-landing" id="como-funciona" aria-labelledby="t-como">
        <div class="container">
          <h2 id="t-como">Como funciona</h2>
          <p class="secao-sub">Três passos, e nenhum deles custa nada.</p>
          <ol class="passos">
            <li class="passo"><span class="passo-n" aria-hidden="true">1</span><h3>Crie sua conta</h3><p>Só nome e e-mail. Sem senha: a gente manda um código para você entrar.</p></li>
            <li class="passo"><span class="passo-n" aria-hidden="true">2</span><h3>Encontre quem atende perto</h3><p>Busque pelo serviço e pelo bairro. Veja o que cada pessoa faz e onde atende.</p></li>
            <li class="passo"><span class="passo-n" aria-hidden="true">3</span><h3>Combine no WhatsApp</h3><p>Um toque abre a conversa. Valor, dia e hora vocês acertam direto.</p></li>
          </ol>
        </div>
      </section>

      <section class="secao-landing secao-alt" id="categorias" aria-labelledby="t-cats">
        <div class="container">
          <h2 id="t-cats">O que tem por aqui</h2>
          <p class="secao-sub">{publico.categorias.length} categorias para começar, com gente de vários bairros de Fortaleza.</p>
          <ul class="cats-info">
            {publico.categorias.map((c) => (
              <li key={c.id}>
                <span class="cats-info-ic"><IconeCategoria id={c.id} /></span>
                <div><h3>{c.nome}</h3><p>{c.descricao}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section class="secao-landing" id="quem-anuncia" aria-labelledby="t-anuncia">
        <div class="container duas-metades">
          <div>
            <span class="selo-texto">Para quem trabalha por conta própria</span>
            <h2 id="t-anuncia">Você faz algum serviço? Anuncie de graça.</h2>
            <ul class="lista-check">
              <Check>Leva uns 3 minutos, direto do celular.</Check>
              <Check>Quem precisa no seu bairro te chama no WhatsApp.</Check>
              <Check>Pause, edite ou apague o anúncio quando quiser.</Check>
            </ul>
            <div class="acoes acoes-esq">
              <a class="btn btn-primario btn-grande" href="#criar-conta" data-destino="#anunciar"><Icone nome="megafone" /> Criar conta e anunciar</a>
            </div>
          </div>
          <div class="vitrine" aria-hidden="true">
            <Card s={EXEMPLO.s} p={EXEMPLO.p} cat={categoria(publico, EXEMPLO.s.categoria_id)} previa />
            <span class="vitrine-selo"><Icone nome="check" /> Seu anúncio no ar</span>
          </div>
        </div>
      </section>

      <section class="faixa-escura" id="confianca" aria-labelledby="t-confianca">
        <div class="container">
          <h2 id="t-confianca">Contato direto, sem ninguém no meio</h2>
          <p class="secao-sub">O Logo Ali só aproxima. O combinado é entre você e o profissional.</p>
          <ul class="confianca">
            <li><span class="confianca-ic"><Icone nome="carteira" /></span><h3>Sem taxa, nunca</h3><p>Ninguém paga para anunciar nem para contratar. Não pedimos cartão nem CPF.</p></li>
            <li><span class="confianca-ic"><Icone nome="escudo" /></span><h3>Contato protegido</h3><p>Só quem tem conta com e-mail confirmado vê o WhatsApp dos profissionais. Isso afasta robôs e golpes.</p></li>
            <li><span class="confianca-ic"><Icone nome="pessoaOk" /></span><h3>Você no controle</h3><p>Corrija seus dados ou apague sua conta quando quiser, direto em Minha conta.</p></li>
          </ul>
        </div>
      </section>

      <section class="container cta-final" aria-labelledby="t-cta">
        <div class="cta-final-in">
          <h2 id="t-cta">Seu bairro tem mais gente boa do que você imagina.</h2>
          <p>Nesta primeira versão, o Logo Ali funciona em Fortaleza.</p>
          <BotoesConta />
        </div>
      </section>
    </>
  );
}

export function Privacidade() {
  const { sessao } = useContext(Contexto);
  useTitulo("Termos de uso e privacidade | Logo Ali");
  return (
    <div class="container pagina texto-longo">
      {sessao ? <Voltar href="#conta">Minha conta</Voltar> : <Voltar href="#inicio">Início</Voltar>}
      <h1 class="titulo-pagina">Termos de uso e privacidade</h1>
      <p class="lead">Em poucas palavras, o que fazemos com os seus dados e o que combinamos com você.</p>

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
    </div>
  );
}
