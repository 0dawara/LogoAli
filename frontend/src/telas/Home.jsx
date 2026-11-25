/*
 * Catálogo (#servicos, RF-04 e RF-05): só para quem tem conta completa.
 * Filtra enquanto a pessoa digita; quem atende no bairro dela aparece primeiro.
 */
import { useContext, useEffect, useState } from "preact/hooks";
import { Card } from "../componentes/Card.jsx";
import { categoria, Contexto, prestadorDe } from "../contexto.js";
import { useTitulo } from "../hooks.js";
import { Icone, IconeCategoria } from "../icones.jsx";
import { listaBairros, normalizar } from "../util.js";

// Os filtros ficam guardados ao ir para um anúncio e voltar.
const guardados = { texto: "", cat: "", bairro: "" };

const atendeEm = (s, p, bairro) =>
  [p.bairro_base, ...listaBairros(s.regiao_atendimento)].map(normalizar).includes(bairro);

export function Home() {
  const { catalogo, sessao } = useContext(Contexto);
  useTitulo("Logo Ali | Serviços do seu bairro");
  const [f, setF] = useState({ ...guardados });
  const mudar = (nome, valor) => setF((a) => ({ ...a, [nome]: valor }));
  useEffect(() => { Object.assign(guardados, f); }, [f]);

  const conta = sessao.perfil;
  const termos = normalizar(f.texto).split(/\s+/).filter(Boolean);
  const bairro = normalizar(f.bairro);
  const meuBairro = normalizar(conta.bairro);
  const perto = (s) => (meuBairro && atendeEm(s, prestadorDe(catalogo, s), meuBairro) ? 0 : 1);
  const lista = catalogo.servicos.filter((s) => {
    const p = prestadorDe(catalogo, s);
    if (!p) return false;
    if (f.cat && s.categoria_id !== f.cat) return false;
    if (bairro && !atendeEm(s, p, bairro)) return false;
    if (termos.length) {
      const alvo = normalizar([s.titulo, s.descricao, categoria(catalogo, s.categoria_id).nome, p.nome_completo, p.nome_comercial].join(" "));
      if (!termos.every((t) => alvo.includes(t))) return false;
    }
    return true;
  }).sort((a, b) => perto(a) - perto(b)); // sort estável: dentro de cada grupo, segue do mais novo

  const ativo = f.texto || f.cat || f.bairro;
  const n = lista.length;
  let frase = n === 1 ? "1 serviço" : `${n} serviços`;
  if (f.cat) frase += ` de ${categoria(catalogo, f.cat).nome.toLowerCase()}`;
  if (f.bairro) frase += ` em ${f.bairro}`;
  const desc = f.cat ? categoria(catalogo, f.cat).descricao : "";
  const limpar = () => { setF({ texto: "", cat: "", bairro: "" }); document.getElementById("busca-texto")?.focus(); };

  return (
    <>
      <section class="container abertura" aria-labelledby="titulo-home">
        {conta.nome && <p class="sobretitulo">Olá, {conta.nome}</p>}
        <h1 id="titulo-home">Precisa de alguém pra fazer?</h1>
        <p>{conta.bairro ? `Primeiro aparece quem atende em ${conta.bairro}. ` : ""}Você fala direto no WhatsApp, sem taxa.</p>

        <form class="busca" role="search" onSubmit={(e) => {
          e.preventDefault();
          document.getElementById("busca-texto")?.blur();
          document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }}>
          <div class="com-icone">
            <Icone nome="busca" />
            <label class="visualmente-oculto" for="busca-texto">O que você precisa?</label>
            <input class="entrada" id="busca-texto" type="search" autocomplete="off" enterKeyHint="search"
              placeholder="Ex.: tomada, bolo, reforço" value={f.texto} onInput={(e) => mudar("texto", e.currentTarget.value)} />
          </div>
          <div class="com-icone">
            <Icone nome="pino" />
            <label class="visualmente-oculto" for="busca-bairro">Bairro</label>
            <select class="selecao" id="busca-bairro" value={f.bairro} onChange={(e) => mudar("bairro", e.currentTarget.value)}>
              <option value="">Todos os bairros</option>
              {catalogo.bairros.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </form>

        <div class="chips" role="group" aria-label="Filtrar por categoria">
          <button class="chip chip-todos" type="button" aria-pressed={f.cat === "" ? "true" : "false"} onClick={() => mudar("cat", "")}>Todos</button>
          {catalogo.categorias.map((c) => (
            <button key={c.id} class="chip" type="button" aria-pressed={f.cat === c.id ? "true" : "false"}
              onClick={() => mudar("cat", f.cat === c.id ? "" : c.id)}>
              <IconeCategoria id={c.id} />{c.nome}
            </button>
          ))}
        </div>
      </section>

      <section class="container resultados" aria-labelledby="titulo-resultados" id="resultados">
        <div class="resultados-cab">
          <h2 id="titulo-resultados" aria-live="polite">{frase}</h2>
          {ativo && <button class="btn btn-texto btn-pequeno" type="button" onClick={limpar}>Limpar filtros</button>}
        </div>
        {desc && <p class="resultados-desc">{desc}</p>}
        {n ? (
          <ul class="grade">
            {lista.map((s) => (
              <li key={s.id}><Card s={s} p={prestadorDe(catalogo, s)} cat={categoria(catalogo, s.categoria_id)} /></li>
            ))}
          </ul>
        ) : (
          <div class="vazio">
            <Icone nome="buscaVazia" />
            <h3>Ninguém anunciou isso {f.bairro ? "nesse bairro" : "ainda"}</h3>
            <p>Tente outra palavra ou outro bairro. Conhece alguém que faz? Mostre o Logo Ali para essa pessoa: anunciar é grátis.</p>
            <div class="acoes">
              <button class="btn btn-secundario" type="button" onClick={limpar}>Ver todos os serviços</button>
              <a class="btn btn-primario" href="#anunciar">Anunciar meu serviço</a>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
