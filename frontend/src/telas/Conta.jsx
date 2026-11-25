/*
 * Minha conta (RF-08, RF-09): dados da pessoa, perfil de quem anuncia e anúncios numa tela só.
 *   #conta          conta + anúncios (ver, editar, pausar, excluir) + sair e excluir conta
 *   #conta/dados    editar meus dados (conta e, se anuncia, o que aparece no anúncio)
 *   #editar-<id>    editar um anúncio
 */
import { useContext, useState } from "preact/hooks";
import {
  LIMITE_SERVICOS, limparPerfil, limparPrestador, limparServico, validarPerfil, validarPrestador, validarServico
} from "../../../shared/regras.js";
import { api } from "../api.js";
import { Etiqueta } from "../componentes/Card.jsx";
import { Campo, Voltar } from "../componentes/Campo.jsx";
import {
  CampoBairros, CampoCategoria, CampoDescricao, CampoMostrarEmail, CamposPessoa, CampoTitulo, juntarBairros, ListaBairros
} from "../componentes/Campos.jsx";
import { categoria, Contexto } from "../contexto.js";
import { useTitulo } from "../hooks.js";
import { Icone } from "../icones.jsx";
import { focarPrimeiro, formatarTelefone, grafia, iniciais, listaBairros, nomeExibido, textoFaltam } from "../util.js";
import { descartarRascunho } from "./Cadastro.jsx";
import { NaoEncontrado } from "./Detalhe.jsx";

const ESTADO = { ATIVO: ["estado-ar", "No ar"], INATIVO: ["estado-pausado", "Pausado"], BLOQUEADO: ["estado-pausado", "Ocultado pela equipe"] };

export function Conta() {
  const { publico, sessao, mostrarAviso, confirmar, recarregarSessao, recarregarCatalogo, sairDaConta } = useContext(Contexto);
  useTitulo("Minha conta | Logo Ali");
  const { perfil, prestador: p, servicos } = sessao;
  const n = servicos.length;

  async function sair() {
    await api("/auth/sair", { metodo: "POST" }).catch(() => {});
    descartarRascunho();
    sairDaConta(); // volta para a landing
    mostrarAviso("Você saiu da sua conta.");
  }

  async function excluirConta(ev) {
    const botao = ev.currentTarget;
    const ok = await confirmar({
      titulo: "Excluir sua conta?",
      texto: p
        ? `Sua conta e ${n === 1 ? "seu anúncio saem" : `seus ${n} anúncios saem`} do Logo Ali e não dá para desfazer.`
        : "Sua conta sai do Logo Ali e não dá para desfazer.",
      botao: "Excluir conta",
      perigo: true
    });
    if (!ok) { botao.focus(); return; }
    try {
      await api("/eu", { metodo: "DELETE" });
      descartarRascunho();
      sairDaConta(); // volta para a landing
      mostrarAviso("Conta excluída. Seus dados foram apagados.");
    } catch (e) { mostrarAviso(e.message); }
  }

  async function pausar(s) {
    try {
      const novo = s.status === "ATIVO" ? "INATIVO" : "ATIVO";
      await api(`/servicos/${s.id}`, { metodo: "PATCH", corpo: { status: novo } });
      await Promise.all([recarregarSessao(), recarregarCatalogo()]);
      mostrarAviso(novo === "ATIVO" ? "Anúncio no ar de novo." : "Anúncio pausado. Ele não aparece na busca.");
    } catch (e) { mostrarAviso(e.message); }
  }

  async function excluir(s, botao) {
    const ok = await confirmar({
      titulo: "Excluir este anúncio?",
      texto: `"${s.titulo}" sai do Logo Ali e não dá para desfazer. Se quiser só dar um tempo, use Pausar.`,
      botao: "Excluir",
      perigo: true
    });
    if (!ok) { botao.focus(); return; }
    try {
      await api(`/servicos/${s.id}`, { metodo: "DELETE" });
      await Promise.all([recarregarSessao(), recarregarCatalogo()]);
      document.querySelector("#app h1")?.focus();
      mostrarAviso("Anúncio excluído.");
    } catch (e) { mostrarAviso(e.message); }
  }

  return (
    <div class="container pagina">
      <div class="conta-cab">
        <div class="perfil-topo">
          <span class="avatar avatar-g" aria-hidden="true">{iniciais(perfil.nome || sessao.email)}</span>
          <div>
            <h1 class="titulo-pagina">{perfil.nome ? `Olá, ${perfil.nome}` : "Sua conta"}</h1>
            <p>{sessao.email}</p>
          </div>
        </div>
        <button class="btn btn-secundario btn-pequeno" type="button" onClick={sair}><Icone nome="sair" /> Sair</button>
      </div>

      <section class="cartao perfil" aria-labelledby="t-dados">
        <div>
          <h2 id="t-dados" class="rotulo-secao">Seus dados</h2>
          <dl>
            <div><dt>Bairro</dt><dd>{perfil.bairro}, {perfil.cidade}</dd></div>
            {p && (
              <>
                <div><dt>No anúncio</dt><dd>{nomeExibido(p)}</dd></div>
                <div><dt>WhatsApp</dt><dd>{formatarTelefone(p.whatsapp)}</dd></div>
                <div><dt>E-mail no anúncio</dt><dd>{p.mostrar_email ? "aparece" : "não aparece"}</dd></div>
              </>
            )}
          </dl>
        </div>
        <a class="btn btn-secundario" href="#conta/dados"><Icone nome="editar" /> Editar meus dados</a>
      </section>

      {p ? (
        <>
          <div class="secao-cab">
            <h2>Meus anúncios <span class="contagem">{n} de {LIMITE_SERVICOS}</span></h2>
            {n > 0 && n < LIMITE_SERVICOS && <a class="btn btn-primario btn-pequeno" href="#anunciar"><Icone nome="mais" /> Novo anúncio</a>}
          </div>
          {n ? (
            <ul class="lista-anuncios">
              {servicos.map((s) => {
                const [classe, rotulo] = ESTADO[s.status] || ESTADO.INATIVO;
                const bloqueado = s.status === "BLOQUEADO";
                return (
                  <li key={s.id} class={`anuncio${s.status === "ATIVO" ? "" : " pausado"}`}>
                    <div>
                      <div class="anuncio-topo">
                        <span class={`estado ${classe}`}>{rotulo}</span>
                        <Etiqueta cat={categoria(publico, s.categoria_id)} />
                      </div>
                      <h3>{s.titulo}</h3>
                    </div>
                    <div class="acoes">
                      <a class="btn btn-secundario btn-pequeno" href={`#servico-${s.id}`}><Icone nome="ver" /> Ver</a>
                      {!bloqueado && <a class="btn btn-secundario btn-pequeno" href={`#editar-${s.id}`}><Icone nome="editar" /> Editar</a>}
                      {!bloqueado && (
                        <button class="btn btn-secundario btn-pequeno" type="button" onClick={() => pausar(s)}>
                          {s.status === "ATIVO" ? <><Icone nome="pausar" /> Pausar</> : <><Icone nome="retomar" /> Reativar</>}
                        </button>
                      )}
                      <button class="btn btn-perigo btn-pequeno" type="button" aria-label={`Excluir ${s.titulo}`} onClick={(e) => excluir(s, e.currentTarget)}>
                        <Icone nome="lixo" /> Excluir
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div class="vazio">
              <h3>Nenhum anúncio no momento</h3>
              <p>Quando quiser voltar a anunciar, seus dados de contato já estão salvos.</p>
              <div class="acoes"><a class="btn btn-primario" href="#anunciar">Anunciar meu serviço</a></div>
            </div>
          )}
        </>
      ) : (
        <section class="convite" aria-labelledby="t-convite">
          <span class="icone-redondo" aria-hidden="true"><Icone nome="megafone" /></span>
          <div>
            <h2 id="t-convite">Você também faz algum serviço?</h2>
            <p>Anuncie de graça. Quem precisa no seu bairro te chama no WhatsApp.</p>
          </div>
          <a class="btn btn-primario" href="#anunciar">Anunciar meu serviço</a>
        </section>
      )}

      <section class="zona-final" aria-labelledby="t-privacidade">
        <h2 id="t-privacidade" class="rotulo-secao">Privacidade</h2>
        <p>Veja o que fazemos com seus dados nos <a href="#privacidade">termos de uso e privacidade</a>. Se quiser sair do Logo Ali, você pode apagar tudo agora.</p>
        <button class="btn btn-perigo btn-pequeno" type="button" onClick={excluirConta}><Icone nome="lixo" /> Excluir minha conta</button>
      </section>
    </div>
  );
}

// ---------- Editar meus dados ----------

export function Dados() {
  const { publico, sessao, mostrarAviso, recarregarSessao, recarregarCatalogo } = useContext(Contexto);
  useTitulo("Meus dados | Logo Ali");
  const { perfil, prestador: p } = sessao;
  const [v, setV] = useState({
    nome: perfil.nome, bairro: perfil.bairro, cidade: perfil.cidade,
    nome_completo: p?.nome_completo || "", nome_comercial: p?.nome_comercial || "",
    whatsapp: p?.whatsapp || "", mostrar_email: !!p?.mostrar_email
  });
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const mudar = (nome, valor) => { setV((a) => ({ ...a, [nome]: valor })); setErros((e) => ({ ...e, [nome]: undefined })); };
  const ordem = ["nome", "bairro", "cidade", ...(p ? ["nome_completo", "nome_comercial", "whatsapp"] : [])];

  async function salvar(e) {
    e.preventDefault();
    const conta = limparPerfil({ ...v, bairro: grafia(publico.bairros, v.bairro) });
    const anuncio = limparPrestador({ ...v, bairro_base: conta.bairro, cidade: conta.cidade });
    const achados = { ...validarPerfil(conta), ...(p ? validarPrestador(anuncio) : {}) };
    setErros(achados);
    const n = focarPrimeiro(achados, ordem);
    if (n) { mostrarAviso(textoFaltam(n)); return; }
    setEnviando(true);
    try {
      await api("/eu", { metodo: "PUT", corpo: conta });
      if (p) await api("/eu/prestador", { metodo: "PUT", corpo: { ...anuncio, mostrar_email: v.mostrar_email } });
      await Promise.all([recarregarSessao(), recarregarCatalogo()]);
      location.hash = "#conta";
      mostrarAviso("Dados salvos.");
    } catch (erro) {
      if (erro.campos) { setErros(erro.campos); focarPrimeiro(erro.campos, ordem); }
      mostrarAviso(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div class="container pagina estreito">
      <Voltar href="#conta">Minha conta</Voltar>
      <h1 class="titulo-pagina">Meus dados</h1>
      <p class="lead">E-mail da conta: {sessao.email}</p>
      <form class="mt-g" onSubmit={salvar} noValidate>
        <div class="form-corpo">
          <h2 class="rotulo-secao">Sua conta</h2>
          <Campo nome="nome" rotulo="Como podemos te chamar?" erro={erros.nome}>
            {(a) => <input class="entrada" {...a} maxLength={60} autocomplete="given-name" value={v.nome} onInput={(e) => mudar("nome", e.currentTarget.value)} />}
          </Campo>
          <div class="duas-col">
            <Campo nome="bairro" rotulo="Bairro" dica={p ? "Também é o bairro do seu anúncio." : ""} erro={erros.bairro || erros.bairro_base}>
              {(a) => (
                <input class="entrada" {...a} list="lista-bairros" autocomplete="off" value={v.bairro}
                  onInput={(e) => mudar("bairro", e.currentTarget.value)} onChange={(e) => mudar("bairro", grafia(publico.bairros, e.currentTarget.value))} />
              )}
            </Campo>
            <Campo nome="cidade" rotulo="Cidade" erro={erros.cidade}>
              {(a) => <input class="entrada" {...a} autocomplete="address-level2" value={v.cidade} onInput={(e) => mudar("cidade", e.currentTarget.value)} />}
            </Campo>
          </div>
          <ListaBairros bairros={publico.bairros} />
          {p && (
            <>
              <h2 class="rotulo-secao mt">No seu anúncio</h2>
              <CamposPessoa v={v} erros={erros} mudar={mudar} />
              <CampoMostrarEmail v={v} mudar={mudar} />
            </>
          )}
        </div>
        <div class="form-acoes">
          <a class="btn btn-secundario btn-grande" href="#conta">Cancelar</a>
          <button class="btn btn-primario btn-grande" type="submit" disabled={enviando}>{enviando ? "Salvando…" : "Salvar"}</button>
        </div>
      </form>
    </div>
  );
}

// ---------- Editar anúncio ----------

const CAMPOS_SERVICO = ["titulo", "categoria_id", "descricao", "regiao_atendimento"];

export function EditarAnuncio({ id }) {
  const { publico, sessao, mostrarAviso, recarregarSessao, recarregarCatalogo } = useContext(Contexto);
  useTitulo("Editar anúncio | Logo Ali");
  const s = sessao.servicos.find((x) => x.id === id);
  const [v, setV] = useState(() => s && {
    titulo: s.titulo, categoria_id: s.categoria_id, descricao: s.descricao,
    bairro_base: sessao.prestador.bairro_base, bairros: [...new Set(listaBairros(s.regiao_atendimento))], bairro_digitado: ""
  });
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  if (!s || s.status === "BLOQUEADO") return <NaoEncontrado />;

  const mudar = (nome, valor) => {
    setV((a) => ({ ...a, [nome]: valor }));
    const campo = nome === "bairros" ? "regiao_atendimento" : nome;
    setErros((e) => ({ ...e, [campo]: undefined }));
  };

  async function salvar(e) {
    e.preventDefault();
    const bairros = juntarBairros(v.bairros, v.bairro_digitado, publico.bairros);
    if (v.bairro_digitado.trim()) setV((a) => ({ ...a, bairros, bairro_digitado: "" }));
    const dados = limparServico({ ...v, regiao_atendimento: bairros.join(", ") });
    const achados = validarServico(dados);
    setErros(achados);
    const n = focarPrimeiro(achados, CAMPOS_SERVICO);
    if (n) { mostrarAviso(textoFaltam(n)); return; }
    setEnviando(true);
    try {
      await api(`/servicos/${s.id}`, { metodo: "PATCH", corpo: dados });
      await Promise.all([recarregarSessao(), recarregarCatalogo()]);
      location.hash = "#conta";
      mostrarAviso("Alterações salvas.");
    } catch (erro) {
      if (erro.campos) setErros(erro.campos);
      mostrarAviso(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  const props = { v, erros, mudar, bairros: publico.bairros, categorias: publico.categorias };
  return (
    <div class="container pagina">
      <Voltar href="#conta">Minha conta</Voltar>
      <h1 class="titulo-pagina">Editar anúncio</h1>
      <p class="lead">As mudanças aparecem na hora para quem visitar o anúncio.</p>
      <form class="mt-g form-estreito" onSubmit={salvar} noValidate>
        <div class="form-corpo">
          <CampoTitulo {...props} />
          <CampoCategoria {...props} />
          <CampoDescricao {...props} />
          <CampoBairros {...props} comLista />
        </div>
        <div class="form-acoes">
          <a class="btn btn-secundario btn-grande" href="#conta">Cancelar</a>
          <button class="btn btn-primario btn-grande" type="submit" disabled={enviando}>{enviando ? "Salvando…" : "Salvar alterações"}</button>
        </div>
      </form>
    </div>
  );
}
