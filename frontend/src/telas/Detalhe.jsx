/*
 * Página do anúncio (#servico-<id>).
 *   Com conta: tudo, inclusive WhatsApp, ligar e e-mail (RF-06, RF-07).
 *   Sem conta (Porta): pede só /api/anuncios/:id, que não traz contato nem nome completo (RN-05).
 */
import { useContext, useEffect, useState } from "preact/hooks";
import { soDigitos } from "../../../shared/regras.js";
import { api } from "../api.js";
import { Card, Etiqueta } from "../componentes/Card.jsx";
import { Voltar } from "../componentes/Campo.jsx";
import { categoria, Contexto, prestadorDe } from "../contexto.js";
import { useClasseNoCorpo, useTitulo } from "../hooks.js";
import { Icone } from "../icones.jsx";
import {
  dataLegivel, formatarTelefone, guardarDestino, iniciais, linkWhatsApp, listaBairros, nomeExibido, primeiroNome
} from "../util.js";

function Anuncio({ s, cat, nome, sub, sigla }) {
  const atende = [...new Set(listaBairros(s.regiao_atendimento))];
  return (
    <article>
      <Etiqueta cat={cat} />
      <h1>{s.titulo}</h1>
      <div class="pessoa">
        <span class="avatar avatar-g" aria-hidden="true">{sigla}</span>
        <div>
          <p class="pessoa-nome">{nome}</p>
          <p class="pessoa-sub">{sub}</p>
        </div>
      </div>
      <section class="trecho" aria-labelledby="t-sobre">
        <h2 id="t-sobre">Sobre o serviço</h2>
        <p>{s.descricao}</p>
      </section>
      <section class="trecho" aria-labelledby="t-onde">
        <h2 id="t-onde">Atende em</h2>
        <ul class="bairros">{atende.map((b) => <li key={b}>{b}</li>)}</ul>
      </section>
    </article>
  );
}

export function Detalhe({ id }) {
  const { catalogo, sessao, mostrarAviso, recarregarSessao, recarregarCatalogo } = useContext(Contexto);
  useClasseNoCorpo("tem-barra");
  // Do catálogo; ou, se for meu e estiver pausado, da minha conta.
  const doCatalogo = catalogo.servicos.find((x) => x.id === id);
  const meu = sessao.servicos.find((x) => x.id === id);
  const s = doCatalogo || meu;
  const p = doCatalogo ? prestadorDe(catalogo, doCatalogo) : meu && sessao.prestador;
  useTitulo(s ? `${s.titulo} | Logo Ali` : "Não encontrado | Logo Ali");
  if (!s || !p) return <NaoEncontrado />;

  const ativo = !meu || meu.status === "ATIVO";
  const nome = primeiroNome(p) || nomeExibido(p);
  const zap = linkWhatsApp(s, p);
  const outros = catalogo.servicos
    .filter((x) => x.id !== s.id && (x.prestador_id === p.id || x.categoria_id === s.categoria_id))
    .slice(0, 3);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(location.href);
      mostrarAviso("Link copiado. Agora é só colar no grupo.");
    } catch (e) {
      mostrarAviso("Não deu para copiar. Copie o endereço na barra do navegador.");
    }
  }
  async function reativar() {
    try {
      await api(`/servicos/${s.id}`, { metodo: "PATCH", corpo: { status: "ATIVO" } });
      await Promise.all([recarregarSessao(), recarregarCatalogo()]);
      mostrarAviso("Anúncio no ar de novo.");
    } catch (e) { mostrarAviso(e.message); }
  }

  return (
    <>
      <div class="container pagina com-barra">
        <Voltar href="#servicos">Serviços</Voltar>
        {meu && (
          <div class={`faixa mt${ativo ? "" : " faixa-aviso"}`}>
            <span>{ativo ? "Este anúncio é seu." : meu.status === "BLOQUEADO" ? "Ocultado pela equipe do Logo Ali." : "Pausado: este anúncio não aparece na busca."}</span>
            <span class="acoes">
              {meu.status === "INATIVO" && <button class="btn btn-secundario btn-pequeno" type="button" onClick={reativar}><Icone nome="retomar" /> Reativar</button>}
              {meu.status !== "BLOQUEADO" && <a class="btn btn-secundario btn-pequeno" href={`#editar-${s.id}`}><Icone nome="editar" /> Editar</a>}
            </span>
          </div>
        )}

        <div class="detalhe">
          <Anuncio
            s={s} cat={categoria(catalogo, s.categoria_id)} nome={nomeExibido(p)} sigla={iniciais(p.nome_completo)}
            sub={`${p.nome_comercial ? `${p.nome_completo} · ` : ""}${p.bairro_base}, ${p.cidade}`}
          />
          <aside class="painel-contato" aria-labelledby="t-contato">
            <h2 id="t-contato">Fale com {nome}</h2>
            <a class="btn btn-zap btn-grande" href={zap} target="_blank" rel="noopener"><Icone nome="conversa" /> Chamar no WhatsApp</a>
            <div class="duas-acoes">
              <a class="btn btn-secundario" href={`tel:+55${soDigitos(p.whatsapp)}`} aria-label={`Ligar para ${formatarTelefone(p.whatsapp)}`}><Icone nome="telefone" /> Ligar</a>
              <button class="btn btn-secundario" type="button" onClick={copiar}><Icone nome="link" /> Copiar link</button>
            </div>
            {p.email && <a class="btn btn-secundario" href={`mailto:${p.email}`}><Icone nome="email" /> {p.email}</a>}
            <p class="nota">Valor e prazo você combina direto com {nome}. O Logo Ali não cobra nada de ninguém.</p>
            <p class="nota">Anunciado em {dataLegivel(s.data_criacao)}.</p>
          </aside>
        </div>

        {outros.length > 0 && (
          <section class="relacionados" aria-labelledby="t-rel">
            <h2 id="t-rel">Veja também</h2>
            <ul class="grade">
              {outros.map((o) => <li key={o.id}><Card s={o} p={prestadorDe(catalogo, o)} cat={categoria(catalogo, o.categoria_id)} /></li>)}
            </ul>
          </section>
        )}
      </div>

      <div class="barra-zap">
        <a class="btn btn-zap btn-grande" href={zap} target="_blank" rel="noopener"><Icone nome="conversa" /> Chamar no WhatsApp</a>
        <a class="btn btn-secundario btn-grande btn-icone" href={`tel:+55${soDigitos(p.whatsapp)}`} aria-label={`Ligar para ${nome}`}><Icone nome="telefone" /></a>
      </div>
    </>
  );
}

// Link de anúncio aberto por quem ainda não tem conta.
export function Porta({ id }) {
  const { publico } = useContext(Contexto);
  useClasseNoCorpo("tem-barra");
  const [dados, setDados] = useState(); // undefined: carregando · null: não existe
  useEffect(() => {
    guardarDestino(`#servico-${id}`);
    api(`/anuncios/${encodeURIComponent(id)}`).then(setDados).catch(() => setDados(null));
  }, [id]);
  useTitulo(dados ? `${dados.servico.titulo} | Logo Ali` : "Logo Ali");

  if (dados === undefined) return <p class="estado-carregando" role="status">Carregando…</p>;
  if (dados === null) return <NaoEncontrado />;
  const { servico: s, prestador: p } = dados;

  return (
    <>
      <div class="container pagina com-barra">
        <Voltar href="#inicio">Conheça o Logo Ali</Voltar>
        <div class="detalhe">
          <Anuncio s={s} cat={categoria(publico, s.categoria_id)} nome={p.nome} sigla={iniciais(p.nome)} sub={`${p.bairro_base}, ${p.cidade}`} />
          <aside class="painel-contato porta" aria-labelledby="t-porta">
            <span class="icone-redondo" aria-hidden="true"><Icone nome="cadeado" /></span>
            <h2 id="t-porta">Para falar com {p.nome}, entre no Logo Ali</h2>
            <p>O WhatsApp dos profissionais aparece só para quem tem conta. É grátis e leva 1 minuto.</p>
            <a class="btn btn-primario btn-grande" href="#criar-conta">Criar minha conta</a>
            <a class="btn btn-secundario" href="#entrar">Já tenho conta</a>
            <p class="nota">Sem senha e sem taxa. Depois de entrar, você volta direto para este anúncio.</p>
          </aside>
        </div>
      </div>
      <div class="barra-zap barra-uma">
        <a class="btn btn-primario btn-grande" href="#criar-conta"><Icone nome="cadeado" /> Criar conta para chamar</a>
      </div>
    </>
  );
}

export function NaoEncontrado({ pagina = false }) {
  const { sessao } = useContext(Contexto);
  useTitulo("Não encontrado | Logo Ali");
  const voltar = sessao ? "#servicos" : "#inicio";
  return (
    <div class="container pagina">
      <Voltar href={voltar}>{sessao ? "Serviços" : "Início"}</Voltar>
      <div class="vazio mt">
        <Icone nome="buscaVazia" />
        <h1>{pagina ? "Página não encontrada" : "Anúncio não encontrado"}</h1>
        <p>{pagina ? "O link pode estar incompleto." : "Ele pode ter sido pausado ou removido, ou o link está incompleto."}</p>
        <div class="acoes"><a class="btn btn-primario" href={voltar}>{sessao ? "Ver todos os serviços" : "Conhecer o Logo Ali"}</a></div>
      </div>
    </div>
  );
}
