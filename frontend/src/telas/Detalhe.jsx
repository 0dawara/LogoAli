import { useContext, useEffect } from "preact/hooks";
import { Card } from "../componentes/Card.jsx";
import { LinkVoltar } from "../componentes/LinkVoltar.jsx";
import { useTitulo } from "../hooks.js";
import { Contexto, categoria, porId, prestadorDe } from "../contexto.js";
import { Conversa, IconeCategoria, Link, Telefone } from "../icones.jsx";
import { NaoEncontrado } from "./NaoEncontrado.jsx";
import { soDigitos } from "../../../shared/regras.js";
import {
  dataLegivel, formatarTelefone, iniciais, linkWhatsApp, listaBairros,
  nomeExibido, primeiroNome
} from "../util.js";

export function Detalhe({ id }) {
  const { catalogo, mostrarAviso, dica } = useContext(Contexto);
  const s = porId(catalogo.servicos, id);
  const p = s && prestadorDe(catalogo, s);

  const achou = !!(s && p);

  useTitulo(achou ? `${s.titulo} | Logo Ali` : "Anúncio não encontrado | Logo Ali");
  useEffect(() => {
    if (!achou) return;
    document.body.classList.add("tem-barra");
    return () => document.body.classList.remove("tem-barra");
  }, [achou]);

  if (!achou) return <NaoEncontrado />;

  const cat = categoria(catalogo, s.categoria_id);
  const zap = linkWhatsApp(s, p);
  const bairros = listaBairros(s.regiao_atendimento);
  const outros = catalogo.servicos
    .filter((x) => x.id !== s.id && (x.prestador_id === p.id || x.categoria_id === s.categoria_id))
    .slice(0, 3);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      mostrarAviso("Link copiado. Agora é só colar no grupo.");
    } catch (e) {
      mostrarAviso("Não deu para copiar. Copie o endereço na barra do navegador.");
    }
  };

  return (
    <>
      <div class="secao com-barra">
        <LinkVoltar />

        <div class="detalhe">
          <article>
            <header class="detalhe-cab">
              <span class="card-cat"><IconeCategoria id={cat.id} /> {cat.nome}</span>
              <h1>{s.titulo}</h1>
              <div class="pessoa">
                <span class="avatar" aria-hidden="true">{iniciais(p.nome_completo)}</span>
                <div>
                  <p class="pessoa-nome">{nomeExibido(p)}</p>
                  <p class="pessoa-sub">{p.nome_comercial ? `${p.nome_completo}, ` : ""}{p.bairro_base}, {p.cidade}</p>
                </div>
              </div>
            </header>

            <section class="bloco" aria-labelledby="t-sobre">
              <h2 id="t-sobre">Sobre o serviço</h2>
              <p>{s.descricao}</p>
            </section>

            <section class="bloco" aria-labelledby="t-onde">
              <h2 id="t-onde">Onde atende</h2>
              <ul class="bairros">{bairros.map((b) => <li key={b}>{b}</li>)}</ul>
            </section>
          </article>

          <aside class="painel-contato" aria-labelledby="t-contato">
            <h2 id="t-contato">Falar com {primeiroNome(p)}</h2>
            <a class="btn btn-zap btn-grande" href={zap} target="_blank" rel="noopener"><Conversa /> Falar no WhatsApp</a>
            <a class="btn btn-linha" href={`tel:+55${soDigitos(p.whatsapp)}`}><Telefone /> Ligar {formatarTelefone(p.whatsapp)}</a>
            {p.email && <a class="btn btn-linha" href={`mailto:${p.email}`}>Enviar e-mail</a>}
            <button class="btn btn-linha" type="button" onClick={copiar}><Link /> Copiar link do anúncio</button>
            <p class="nota">Valor e prazo você combina direto com {primeiroNome(p)}. O Logo Ali não cobra nada de ninguém.</p>
            <p class="nota">Anunciado em {dataLegivel(s.data_criacao)}.</p>
            {dica?.prestadorId === p.id && <p class="nota"><a href={`#editar-${s.id}`}>Editar este anúncio</a></p>}
          </aside>
        </div>

        {outros.length > 0 && (
          <section class="relacionados" aria-labelledby="t-rel">
            <h2 id="t-rel">Veja também</h2>
            <ul class="grade">
              {outros.map((o) => <li key={o.id}><Card s={o} p={prestadorDe(catalogo, o)} /></li>)}
            </ul>
          </section>
        )}
      </div>

      <div class="barra-zap">
        <a class="btn btn-zap btn-grande" href={zap} target="_blank" rel="noopener"><Conversa /> Falar no WhatsApp</a>
      </div>
    </>
  );
}
