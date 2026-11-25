import { useContext, useRef, useState } from "preact/hooks";
import { Card } from "../componentes/Card.jsx";
import { Contexto, categoria, prestadorDe } from "../contexto.js";
import { useTitulo } from "../hooks.js";
import { Busca } from "../icones.jsx";
import { listaBairros, normalizar } from "../util.js";

// No escopo do módulo para sobreviver à ida e volta do Detalhe.
const memoria = { texto: "", cat: "", bairro: "" };

function filtrar(catalogo, f) {
  const termo = normalizar(f.texto);
  const bairro = normalizar(f.bairro);
  return catalogo.servicos.filter((s) => {
    const p = prestadorDe(catalogo, s);
    if (!p) return false;
    if (f.cat && s.categoria_id !== f.cat) return false;
    if (bairro) {
      const atende = [p.bairro_base, ...listaBairros(s.regiao_atendimento)].map(normalizar);
      if (!atende.includes(bairro)) return false;
    }
    if (termo) {
      const alvo = normalizar([s.titulo, s.descricao, categoria(catalogo, s.categoria_id).nome, p.nome_completo, p.nome_comercial].join(" "));
      if (!termo.split(/\s+/).every((t) => alvo.includes(t))) return false;
    }
    return true;
  });
}

export function Home() {
  const { catalogo } = useContext(Contexto);
  useTitulo("Logo Ali | Serviços do seu bairro");
  const [filtros, setFiltros] = useState(memoria);
  const resultados = useRef(null);

  const mudar = (parcial) => {
    Object.assign(memoria, parcial);
    setFiltros({ ...memoria });
  };

  const lista = filtrar(catalogo, filtros);
  const ativo = filtros.texto || filtros.cat || filtros.bairro;
  const n = lista.length;
  let frase = ativo ? (n === 1 ? "1 serviço" : `${n} serviços`) : `${n} serviços anunciados`;
  if (filtros.cat) frase += ` de ${categoria(catalogo, filtros.cat).nome.toLowerCase()}`;
  if (filtros.bairro) frase += ` em ${filtros.bairro}`;
  if (!ativo) frase = `${n} serviços anunciados`;
  const descCategoria = filtros.cat ? categoria(catalogo, filtros.cat).descricao || "" : "";
  const limpar = () => mudar({ texto: "", cat: "", bairro: "" });

  return (
    <>
      <section class="letreiro" aria-labelledby="titulo-home">
        <div class="letreiro-in">
          <h1 id="titulo-home">Precisa de alguém pra fazer?</h1>
          <p>Eletricista, costureira, diarista, professor de reforço e mais gente que atende no seu bairro. Fale direto no WhatsApp, sem taxa.</p>
          <form
            class="busca"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              document.activeElement?.blur();
              resultados.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            <div>
              <label class="campo-rotulo" for="busca-texto">O que você precisa?</label>
              <div class="entrada-busca">
                <Busca />
                <input
                  class="entrada" id="busca-texto" type="search" autocomplete="off"
                  placeholder="Ex.: tomada, bolo, reforço de matemática"
                  value={filtros.texto}
                  onInput={(e) => mudar({ texto: e.currentTarget.value })}
                />
              </div>
            </div>
            <div>
              <label class="campo-rotulo" for="busca-bairro">Em qual bairro?</label>
              <select class="selecao" id="busca-bairro" value={filtros.bairro} onChange={(e) => mudar({ bairro: e.currentTarget.value })}>
                <option value="">Todos os bairros</option>
                {catalogo.bairros.map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <button class="btn btn-zap" type="submit">Buscar</button>
          </form>
        </div>
      </section>

      <div class="faixa-cats">
        <div class="cats" role="group" aria-label="Filtrar por categoria">
          <button class="chip" type="button" aria-pressed={filtros.cat === ""} onClick={() => mudar({ cat: "" })}>Todos</button>
          {catalogo.categorias.map((c) => (
            <button key={c.id} class="chip" type="button" aria-pressed={filtros.cat === c.id} onClick={() => mudar({ cat: c.id })}>
              <span class="ic" aria-hidden="true">{c.icone}</span>{c.nome}
            </button>
          ))}
        </div>
      </div>

      <section class="secao" aria-labelledby="titulo-resultados" id="resultados" ref={resultados}>
        <div class="resultados-topo">
          <h2 id="titulo-resultados" aria-live="polite">{frase}</h2>
          <button class="limpar" type="button" hidden={!ativo} onClick={limpar}>Limpar filtros</button>
        </div>
        <p class="resultados-desc" hidden={!descCategoria}>{descCategoria}</p>
        {n ? (
          <ul class="grade">
            {lista.map((s) => <li key={s.id}><Card s={s} p={prestadorDe(catalogo, s)} /></li>)}
          </ul>
        ) : (
          <div class="vazio">
            <h3>Ninguém anunciou isso {filtros.bairro ? "nesse bairro" : "ainda"}</h3>
            <p>Tente outro bairro ou outra palavra. Se você conhece alguém que faz esse serviço, mostre o Logo Ali pra essa pessoa: anunciar é grátis.</p>
            <div class="acoes">
              <button class="btn btn-linha" type="button" onClick={limpar}>Ver todos os serviços</button>
              <a class="btn btn-sol" href="#anunciar">Cadastrar um serviço</a>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
