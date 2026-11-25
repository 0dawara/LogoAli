import { useContext } from "preact/hooks";
import { Contexto, categoria } from "../contexto.js";
import { Conversa, IconeCategoria, Pino } from "../icones.jsx";
import { linkWhatsApp, listaBairros, nomeExibido } from "../util.js";

export function Card({ s, p, previa = false }) {
  const { catalogo } = useContext(Contexto);
  const cat = categoria(catalogo, s.categoria_id);
  const inerte = previa ? { tabIndex: -1, "aria-hidden": "true" } : {};
  return (
    <article class="card">
      <a class="card-corpo" href={previa ? "#" : `#servico-${s.id}`} {...inerte}>
        <span class="card-cat"><IconeCategoria id={cat.id} /> {cat.nome}</span>
        <h3>{s.titulo || "Título do seu serviço"}</h3>
        <p class="card-quem">{nomeExibido(p) || "Seu nome"}</p>
        <p class="card-onde">
          <Pino />
          <span>{p.bairro_base || "Seu bairro"}{listaBairros(s.regiao_atendimento).length > 1 ? " e região" : ""}</span>
        </p>
      </a>
      <div class="card-acoes">
        <a
          class="btn btn-zap"
          href={previa ? "#" : linkWhatsApp(s, p)}
          {...(previa ? inerte : { target: "_blank", rel: "noopener" })}
          aria-label={`Falar com ${nomeExibido(p)} no WhatsApp`}
        >
          <Conversa /> Falar no WhatsApp
        </a>
      </div>
    </article>
  );
}
