import { Icone, IconeCategoria } from "../icones.jsx";

// Ilustração da marca, só com HTML e CSS: dois anúncios inclinados sobre círculos,
// o botão do WhatsApp no meio e a primeira mensagem. Os nomes são fictícios.
const MiniCard = ({ classe, cat, nomeCat, titulo, bairro, sigla, nome }) => (
  <div class={`ilu-card ${classe}`}>
    <span class="etiqueta"><IconeCategoria id={cat} />{nomeCat}</span>
    <b>{titulo}</b>
    <span class="ilu-onde"><Icone nome="pino" />{bairro}</span>
    <span class="ilu-pessoa"><i class="avatar">{sigla}</i>{nome}</span>
  </div>
);

export const Ilustracao = ({ classe = "" }) => (
  <div class={`ilu ${classe}`} aria-hidden="true">
    <span class="ilu-circulo ilu-circulo-a" />
    <span class="ilu-circulo ilu-circulo-b" />
    <MiniCard classe="ilu-card-a" cat="eletrica" nomeCat="Eletricista" titulo="Tomada, chuveiro e ventilador" bairro="Messejana" sigla="RF" nome="Seu Raimundo" />
    <MiniCard classe="ilu-card-b" cat="costura" nomeCat="Costura" titulo="Ajustes e consertos de roupa" bairro="Montese" sigla="FL" nome="Fran Costuras" />
    <span class="ilu-zap"><Icone nome="conversa" /></span>
    <span class="ilu-balao">Olá! Vi seu anúncio no Logo Ali.</span>
  </div>
);
