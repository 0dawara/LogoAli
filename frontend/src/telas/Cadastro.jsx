/*
 * Anunciar em etapas curtas (RF-01 a RF-03), só para quem tem conta completa.
 *   #anunciar           O que você faz?     título, categoria, descrição
 *   #anunciar/local     Onde você atende?   bairro, cidade, bairros atendidos
 *   #anunciar/contato   Como te chamam?     nome completo, apelido, WhatsApp
 *   #anunciar/revisar   Confira e publique  prévia, resumo, aviso de LGPD
 * Quem já anuncia pula "Como te chamam?" e o aviso de LGPD. Bairro, cidade e nome vêm da conta.
 * O rascunho fica no sessionStorage: recarregar a página não perde nada.
 */
import { useContext, useEffect, useState } from "preact/hooks";
import {
  LIMITE_SERVICOS, MENSAGENS, limparPrestador, limparServico, validarPrestador, validarServico
} from "../../../shared/regras.js";
import { api } from "../api.js";
import { Card } from "../componentes/Card.jsx";
import { Erro, Voltar } from "../componentes/Campo.jsx";
import {
  CampoBairros, CampoCategoria, CampoDescricao, CampoMostrarEmail, CamposBase, CamposPessoa, CampoTitulo, juntarBairros
} from "../componentes/Campos.jsx";
import { categoria, Contexto } from "../contexto.js";
import { useTitulo } from "../hooks.js";
import { Icone } from "../icones.jsx";
import { focarPrimeiro, formatarTelefone, linkCompartilhar, nomeExibido, textoFaltam } from "../util.js";

const CHAVE = "logoali:rascunho";
const VAZIO = {
  titulo: "", categoria_id: "", descricao: "", cidade: "", bairro_base: "", bairros: [], bairro_digitado: "",
  nome_completo: "", nome_comercial: "", whatsapp: "", mostrar_email: false, lgpd: false
};

function lerRascunho() {
  try {
    const d = JSON.parse(sessionStorage.getItem(CHAVE) || "null");
    if (d && typeof d === "object") return { ...VAZIO, ...d };
  } catch (e) { /* sem armazenamento */ }
  return { ...VAZIO };
}
const guardar = (v) => { try { sessionStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } };
export function descartarRascunho() { try { sessionStorage.removeItem(CHAVE); } catch (e) { /* sem armazenamento */ } }

// Erros que o servidor devolveu ao publicar: aparecem na etapa do campo.
let errosServidor = {};

const regiao = (v) => v.bairros.join(", ");

function etapas(prestador) {
  const lista = [
    { id: "servico", titulo: "O que você faz?", lead: "É grátis e leva uns 3 minutos.", campos: ["titulo", "categoria_id", "descricao"] },
    {
      id: "local", titulo: "Onde você atende?", lead: "Quem buscar por esses bairros vai te encontrar.",
      campos: prestador ? ["regiao_atendimento"] : ["bairro_base", "cidade", "regiao_atendimento"]
    }
  ];
  if (!prestador) {
    lista.push({ id: "contato", titulo: "Como te chamam?", lead: "É por aqui que os clientes vão falar com você.", campos: ["nome_completo", "nome_comercial", "whatsapp"] });
  }
  lista.push({ id: "revisar", titulo: "Confira e publique", lead: "Veja como vai ficar. Se algo estiver errado, é só alterar.", campos: prestador ? [] : ["lgpd"] });
  return lista;
}

function errosDaEtapa(etapa, v) {
  const todos = {
    ...validarServico(limparServico({ ...v, regiao_atendimento: regiao(v) })),
    ...validarPrestador(limparPrestador(v))
  };
  if (!v.lgpd) todos.lgpd = MENSAGENS.lgpd;
  return Object.fromEntries(etapa.campos.filter((c) => todos[c]).map((c) => [c, todos[c]]));
}

const hashDa = (lista, i) => (i === 0 ? "#anunciar" : `#anunciar/${lista[i].id}`);

export function Cadastro({ sub }) {
  const { publico, sessao, mostrarAviso, recarregarSessao, recarregarCatalogo } = useContext(Contexto);
  const prestador = sessao.prestador;
  const lista = etapas(prestador);

  const [v, setV] = useState(() => {
    const r = lerRascunho();
    const conta = sessao.perfil;
    // Começa com o que a conta já sabe.
    return {
      ...r,
      bairro_base: r.bairro_base || conta.bairro || "",
      cidade: r.cidade || conta.cidade || "Fortaleza",
      nome_completo: r.nome_completo || conta.nome || ""
    };
  });
  const [enviando, setEnviando] = useState(false);
  useEffect(() => guardar(v), [v]);

  // Não deixa pular etapa: volta para a primeira que ainda tem erro.
  let i = Math.max(0, lista.findIndex((e) => e.id === sub));
  const pendente = lista.slice(0, i).findIndex((e) => Object.keys(errosDaEtapa(e, v)).length);
  if (pendente !== -1) i = pendente;
  const etapa = lista[i];
  useEffect(() => {
    const certo = hashDa(lista, i);
    if (location.hash !== certo && !(i === 0 && location.hash === "#anunciar/servico")) history.replaceState(null, "", certo);
  }, [i]);

  const [erros, setErros] = useState(() => {
    const e = Object.fromEntries(etapa.campos.filter((c) => errosServidor[c]).map((c) => [c, errosServidor[c]]));
    errosServidor = {};
    return e;
  });
  useTitulo(`${etapa.titulo} | Anunciar | Logo Ali`);

  const mudar = (nome, valor) => {
    setV((a) => ({ ...a, [nome]: valor }));
    const campo = nome === "bairros" ? "regiao_atendimento" : nome;
    setErros((e) => (e[campo] ? { ...e, [campo]: undefined } : e));
  };

  if (sessao.servicos.length >= LIMITE_SERVICOS) {
    return (
      <div class="container pagina">
        <Voltar href="#conta">Minha conta</Voltar>
        <div class="vazio mt">
          <h1>Você chegou ao limite</h1>
          <p>{MENSAGENS.limite}</p>
          <div class="acoes"><a class="btn btn-primario" href="#conta">Ver meus anúncios</a></div>
        </div>
      </div>
    );
  }

  const ultima = etapa.id === "revisar";
  const servicoPrevia = { titulo: v.titulo.trim(), categoria_id: v.categoria_id, regiao_atendimento: regiao(v) };
  const prestadorPrevia = prestador || { nome_completo: v.nome_completo.trim(), nome_comercial: v.nome_comercial.trim(), bairro_base: v.bairro_base.trim() };
  const cat = v.categoria_id ? categoria(publico, v.categoria_id) : null;

  async function publicar(dados) {
    setEnviando(true);
    try {
      if (!prestador) {
        await api("/eu/prestador", {
          metodo: "PUT",
          corpo: { ...limparPrestador(dados), mostrar_email: !!dados.mostrar_email, aceite_lgpd: true }
        });
      }
      const s = await api("/servicos", { metodo: "POST", corpo: limparServico({ ...dados, regiao_atendimento: regiao(dados) }) });
      descartarRascunho();
      await Promise.all([recarregarSessao(), recarregarCatalogo()]);
      location.hash = `#publicado-${s.id}`;
    } catch (e) {
      if (e.campos) {
        // Volta para a etapa do primeiro campo com problema, já mostrando o erro.
        const alvo = lista.findIndex((et) => et.campos.some((c) => e.campos[c]));
        errosServidor = e.campos;
        if (alvo !== -1 && alvo !== i) { await recarregarSessao(); location.hash = hashDa(lista, alvo); }
        else { setErros(e.campos); mostrarAviso(e.message); }
      } else {
        mostrarAviso(e.message);
        if (e.status === 409) await recarregarSessao();
      }
    } finally {
      setEnviando(false);
    }
  }

  function enviar(e) {
    e.preventDefault();
    // O bairro digitado e não adicionado entra na lista.
    const dados = v.bairro_digitado.trim()
      ? { ...v, bairros: juntarBairros(v.bairros, v.bairro_digitado, publico.bairros), bairro_digitado: "" }
      : v;
    if (dados !== v) setV(dados);
    guardar(dados); // a próxima etapa lê o rascunho ao abrir
    const achados = errosDaEtapa(etapa, dados);
    setErros(achados);
    const n = focarPrimeiro(achados, etapa.campos);
    if (n) { mostrarAviso(textoFaltam(n)); return; }
    if (ultima) publicar(dados);
    else location.hash = hashDa(lista, i + 1);
  }

  const props = { v, erros, mudar, bairros: publico.bairros, categorias: publico.categorias };
  const anterior = i === 0 ? "#servicos" : hashDa(lista, i - 1);

  return (
    <div class="container pagina">
      <Voltar href={anterior}>{i === 0 ? "Serviços" : "Voltar"}</Voltar>
      <header>
        <div class="etapas">
          <p class="etapas-texto">Passo {i + 1} de {lista.length}</p>
          <div class="etapas-barra" aria-hidden="true">{lista.map((_, k) => <span key={k} class={k <= i ? "feita" : ""} />)}</div>
        </div>
        <h1 class="titulo-pagina">{etapa.titulo}</h1>
        <p class="lead">{etapa.lead}</p>
      </header>

      <div class="form-layout">
        <form onSubmit={enviar} noValidate>
          <div class="form-corpo">
            {etapa.id === "servico" && <><CampoTitulo {...props} /><CampoCategoria {...props} /><CampoDescricao {...props} /></>}
            {etapa.id === "local" && (prestador ? <CampoBairros {...props} comLista /> : <><CamposBase {...props} /><CampoBairros {...props} /></>)}
            {etapa.id === "contato" && <><CamposPessoa {...props} /><CampoMostrarEmail {...props} /></>}
            {etapa.id === "revisar" && (
              <>
                <div class="previa-mobile"><Card s={servicoPrevia} p={prestadorPrevia} cat={cat} previa /></div>
                <dl class="resumo">
                  <div><dt>Serviço</dt><dd>{v.titulo} · {cat?.nome}</dd><a href="#anunciar">Alterar</a></div>
                  <div><dt>Atende em</dt><dd>{regiao(v)}</dd><a href="#anunciar/local">Alterar</a></div>
                  {prestador ? (
                    <div><dt>Publicando como</dt><dd>{nomeExibido(prestador)} · {formatarTelefone(prestador.whatsapp)}</dd><a href="#conta/dados">Editar dados</a></div>
                  ) : (
                    <div>
                      <dt>Contato</dt>
                      <dd>{v.nome_comercial || v.nome_completo} · {formatarTelefone(v.whatsapp)}{v.mostrar_email && <><br />{sessao.email}</>}</dd>
                      <a href="#anunciar/contato">Alterar</a>
                    </div>
                  )}
                </dl>
                {!prestador && (
                  <div class={`campo${erros.lgpd ? " invalido" : ""}`} id="campo-lgpd">
                    <label class="marcar caixa-lgpd">
                      <input type="checkbox" id="lgpd" name="lgpd" aria-describedby="erro-lgpd" checked={v.lgpd} onChange={(e) => mudar("lgpd", e.currentTarget.checked)} />
                      <span>Entendo que meu nome, bairro e WhatsApp vão ficar visíveis para quem tem conta no Logo Ali, para que possam me contratar.</span>
                    </label>
                    <Erro nome="lgpd" erro={erros.lgpd} />
                  </div>
                )}
              </>
            )}
          </div>
          <div class="form-nav">
            <button class="btn btn-primario btn-grande" type="submit" disabled={enviando}>
              {ultima ? (enviando ? "Publicando…" : "Publicar anúncio") : <>Continuar <Icone nome="seta" /></>}
            </button>
          </div>
        </form>
        <aside class="previa" aria-label="Prévia do anúncio">
          <h2 class="previa-titulo">Assim seu anúncio vai aparecer</h2>
          <Card s={servicoPrevia} p={prestadorPrevia} cat={cat} previa />
        </aside>
      </div>
    </div>
  );
}

// ---------- Anúncio no ar ----------

export function Publicado({ id }) {
  const { publico, sessao, mostrarAviso } = useContext(Contexto);
  useTitulo("Anúncio publicado | Logo Ali");
  const s = sessao.servicos.find((x) => x.id === id);
  const p = sessao.prestador;
  useEffect(() => { if (!s || !p) location.replace("#servicos"); }, []);
  if (!s || !p) return null;

  const url = `${location.origin}${location.pathname}#servico-${s.id}`;
  const texto = `Agora estou no Logo Ali! ${s.titulo}. Me chama por lá: ${url}`;
  async function copiar() {
    try {
      await navigator.clipboard.writeText(url);
      mostrarAviso("Link copiado. Agora é só colar no grupo.");
    } catch (e) {
      mostrarAviso("Não deu para copiar. Abra o anúncio e copie o endereço.");
    }
  }

  return (
    <div class="container pagina">
      <div class="sucesso">
        <div class="sucesso-cab">
          <span class="selo" aria-hidden="true"><Icone nome="check" /></span>
          <h1 class="titulo-pagina">Seu anúncio está no ar</h1>
          <p class="lead">Agora é divulgar: mande o link nos grupos do bairro. Quem abrir vê o anúncio e cria a conta em 1 minuto para te chamar.</p>
        </div>
        <Card s={s} p={p} cat={categoria(publico, s.categoria_id)} />
        <div class="acoes">
          <a class="btn btn-zap btn-grande" href={linkCompartilhar(texto)} target="_blank" rel="noopener"><Icone nome="conversa" /> Enviar no WhatsApp</a>
          <button class="btn btn-secundario btn-grande" type="button" onClick={copiar}><Icone nome="link" /> Copiar link</button>
        </div>
        <p class="links-linha"><a href="#conta">Ir para Minha conta</a><span aria-hidden="true">·</span><a href="#anunciar">Anunciar outro serviço</a></p>
      </div>
    </div>
  );
}
