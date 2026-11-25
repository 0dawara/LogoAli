import { Icone, IconeCategoria } from "../icones.jsx";
import { iniciais, linkWhatsApp, nomeExibido, resumoOnde } from "../util.js";

export const Etiqueta = ({ cat }) => (
  <span class="etiqueta"><IconeCategoria id={cat.id} />{cat.nome}</span>
);

// Card de serviço. Com `previa`, é só imagem: sem links (prévia do cadastro e landing).
export function Card({ s, p, cat, previa = false }) {
  const nome = nomeExibido(p) || "Seu nome";
  const titulo = s.titulo || "O que você faz";
  return (
    <article class={`card${previa ? " card-previa" : ""}`} aria-hidden={previa ? "true" : undefined}>
      {cat ? <Etiqueta cat={cat} /> : <span class="etiqueta">Categoria</span>}
      <h3 class="card-titulo">{previa ? titulo : <a href={`#servico-${s.id}`}>{titulo}</a>}</h3>
      <p class="card-onde"><Icone nome="pino" /><span>{resumoOnde(s, p)}</span></p>
      <div class="card-rodape">
        <span class="pessoa-mini">
          <span class="avatar" aria-hidden="true">{iniciais(p.nome_completo || nome)}</span>
          <span>{nome}</span>
        </span>
        {previa
          ? <span class="btn btn-zap-suave btn-pequeno"><Icone nome="conversa" /> WhatsApp</span>
          : (
            <a class="btn btn-zap-suave btn-pequeno" href={linkWhatsApp(s, p)} target="_blank" rel="noopener" aria-label={`Chamar ${nome} no WhatsApp`}>
              <Icone nome="conversa" /> WhatsApp
            </a>
          )}
      </div>
    </article>
  );
}
