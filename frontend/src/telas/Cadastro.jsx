import { useContext, useEffect, useState } from "preact/hooks";
import {
  MENSAGENS, emailValido, limparPrestador, limparServico, soDigitos,
  validarPrestador, validarServico
} from "../../../shared/regras.js";
import { ErroApi, api, limparDica, salvarDica } from "../api.js";
import { Campo } from "../componentes/Campo.jsx";
import { CamposPrestador } from "../componentes/CamposPrestador.jsx";
import { CamposServico } from "../componentes/CamposServico.jsx";
import { Card } from "../componentes/Card.jsx";
import { EtapaCodigo } from "../componentes/EtapaCodigo.jsx";
import { LinkVoltar } from "../componentes/LinkVoltar.jsx";
import { Alerta } from "../icones.jsx";
import { Contexto } from "../contexto.js";
import { useTitulo } from "../hooks.js";
import { focarCampo, formatarTelefone, nomeExibido } from "../util.js";

const INICIAL = {
  nome_completo: "", nome_comercial: "", cidade: "Fortaleza", bairro_base: "", whatsapp: "",
  mostrar_email: false, email: "",
  titulo: "", categoria_id: "", descricao: "", regiao_atendimento: "",
  lgpd: false
};

// Ordem visual dos campos, para focar o primeiro com erro.
const ORDEM = [
  "nome_completo", "nome_comercial", "cidade", "bairro_base", "whatsapp", "email",
  "titulo", "categoria_id", "descricao", "regiao_atendimento", "lgpd"
];

function errosDe(v, { pedePrestador, pedeEmail }) {
  const e = {};
  if (pedePrestador) Object.assign(e, validarPrestador(limparPrestador(v)));
  Object.assign(e, validarServico(limparServico(v)));
  if (pedeEmail && !emailValido(v.email)) e.email = MENSAGENS.email;
  if (pedePrestador && !v.lgpd) e.lgpd = MENSAGENS.lgpd;
  return e;
}

export function Cadastro() {
  const { recarregar, mostrarAviso, dica, setDica } = useContext(Contexto);
  useTitulo("Cadastrar meu serviço | Logo Ali");

  // undefined: carregando · null: sem sessão · objeto: resposta de GET /api/eu
  const [eu, setEu] = useState(dica ? undefined : null);
  const [v, setV] = useState(INICIAL);
  const [erros, setErros] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [pedindoCodigo, setPedindoCodigo] = useState(false);

  useEffect(() => {
    if (!dica) return;
    api("/eu").then(setEu).catch((e) => {
      if (e.status === 401) { limparDica(); setDica(null); } else mostrarAviso(e.message);
      setEu(null);
    });
  }, []);

  const logado = !!eu;
  const prestadorSalvo = eu?.prestador ?? null;
  const regras = { pedePrestador: !prestadorSalvo, pedeEmail: !logado };

  const mudar = (nome, valor) => {
    const prox = { ...v, [nome]: valor };
    setV(prox);
    if (erros[nome]) setErros((e) => ({ ...e, [nome]: errosDe(prox, regras)[nome] }));
  };

  function tratarErro(err) {
    if (!(err instanceof ErroApi)) throw err;
    if (err.status === 401) {
      limparDica(); setDica(null); setEu(null);
      mostrarAviso(MENSAGENS.sem_sessao);
    } else if (err.campos) {
      setErros(err.campos);
      const primeiro = ORDEM.find((n) => err.campos[n]);
      if (primeiro) focarCampo(primeiro);
    } else {
      mostrarAviso(err.mensagem || err.message);
    }
  }

  // Grava o perfil (se preciso) e o serviço, e leva para o anúncio publicado.
  async function publicar({ gravarPerfil, avisoLongo }) {
    let prestador = prestadorSalvo;
    if (gravarPerfil) {
      prestador = await api("/eu", { metodo: "PUT", corpo: { ...limparPrestador(v), aceite_lgpd: true } });
      setEu((atual) => ({ email: atual?.email ?? v.email.trim().toLowerCase(), prestador, servicos: [] }));
    }
    const servico = await api("/servicos", { metodo: "POST", corpo: limparServico(v) });
    setDica(salvarDica({ prestadorId: prestador.id, nome: nomeExibido(prestador) }));
    await recarregar();
    location.hash = `#servico-${servico.id}`;
    mostrarAviso(avisoLongo
      ? "Serviço publicado! Para editar depois, toque em Entrar e use seu e-mail."
      : "Serviço publicado!");
  }

  async function aoEnviar(e) {
    e.preventDefault();
    if (enviando) return;
    const achados = errosDe(v, regras);
    setErros(achados);
    const invalidos = ORDEM.filter((n) => achados[n]);
    if (invalidos.length) {
      focarCampo(invalidos[0]);
      mostrarAviso(invalidos.length === 1 ? "Falta corrigir 1 campo." : `Faltam corrigir ${invalidos.length} campos.`);
      return;
    }
    setEnviando(true);
    try {
      if (!logado) {
        await api("/auth/codigo", { metodo: "POST", corpo: { email: v.email.trim().toLowerCase() } });
        setPedindoCodigo(true);
      } else {
        await publicar({ gravarPerfil: !prestadorSalvo, avisoLongo: false });
      }
    } catch (err) {
      tratarErro(err);
    } finally {
      setEnviando(false);
    }
  }

  // Código confirmado: a sessão já existe, então qualquer falha daqui em
  // diante deixa o formulário no estado "logado sem perfil".
  async function aoConfirmar() {
    setPedindoCodigo(false);
    setEu({ email: v.email.trim().toLowerCase(), prestador: null, servicos: [] });
    setEnviando(true);
    try {
      await publicar({ gravarPerfil: true, avisoLongo: true });
    } catch (err) {
      tratarErro(err);
    } finally {
      setEnviando(false);
    }
  }

  const previaP = prestadorSalvo ?? {
    nome_completo: v.nome_completo.trim(), nome_comercial: v.nome_comercial.trim(),
    bairro_base: v.bairro_base.trim(), whatsapp: soDigitos(v.whatsapp)
  };
  const previaS = {
    titulo: v.titulo.trim(), categoria_id: v.categoria_id,
    regiao_atendimento: v.regiao_atendimento.trim() || previaP.bairro_base
  };

  const travado = enviando || pedindoCodigo || eu === undefined;
  const rotuloEnviar = enviando ? (logado ? "Publicando…" : "Enviando código…") : "Cadastrar serviço";

  return (
    <div class="secao">
      <LinkVoltar />
      <header class="form-cab">
        <h1>Cadastrar meu serviço</h1>
        <p>
          {prestadorSalvo
            ? "Seus dados de contato já estão salvos. Só falta descrever o serviço."
            : "É grátis e leva uns 3 minutos. Quem procurar seu serviço no bairro vai poder te chamar direto no WhatsApp."}
        </p>
      </header>

      <div class="form-layout">
        <form onSubmit={aoEnviar} noValidate>
          <fieldset class="trava" disabled={travado}>
            {prestadorSalvo ? (
              <section class="bloco resumo-prestador" aria-label="Seus dados">
                <p>
                  Cadastrando como <strong>{nomeExibido(prestadorSalvo)}</strong>, {prestadorSalvo.bairro_base}, {prestadorSalvo.cidade}.
                  {" "}WhatsApp {formatarTelefone(prestadorSalvo.whatsapp)}.
                </p>
                <p><a href="#meu-perfil">Editar meus dados</a></p>
              </section>
            ) : (
              <CamposPrestador valores={v} erros={erros} aoMudar={mudar}>
                {!logado && (
                  <Campo
                    nome="email" rotulo="Seu e-mail" erro={erros.email}
                    dica="Enviamos um código para confirmar. Ele não aparece no anúncio, a não ser que você marque a opção acima."
                  >
                    {(a) => (
                      <input
                        class="entrada" id="email" name="email" type="email" autocomplete="email" required
                        value={v.email} onInput={(e) => mudar("email", e.currentTarget.value)} {...a}
                      />
                    )}
                  </Campo>
                )}
              </CamposPrestador>
            )}

            <CamposServico valores={v} erros={erros} aoMudar={mudar} />

            {!prestadorSalvo && (
              <div class={`campo${erros.lgpd ? " invalido" : ""}`} id="campo-lgpd">
                <div class="lgpd">
                  <input type="checkbox" id="lgpd" name="lgpd" aria-describedby="erro-lgpd" checked={v.lgpd} onChange={(e) => mudar("lgpd", e.currentTarget.checked)} />
                  <label for="lgpd">Entendo que meu nome, bairro e WhatsApp vão ficar visíveis para qualquer pessoa no site, para que possam me contratar.</label>
                </div>
                <span class="erro-msg" id="erro-lgpd"><Alerta /><span>{erros.lgpd || ""}</span></span>
              </div>
            )}

            {!pedindoCodigo && (
              <button class="btn btn-sol btn-grande" type="submit" disabled={travado}>{rotuloEnviar}</button>
            )}
          </fieldset>

          {pedindoCodigo && (
            <EtapaCodigo
              email={v.email.trim().toLowerCase()}
              aoConfirmar={aoConfirmar}
              aoTrocarEmail={() => { setPedindoCodigo(false); focarCampo("email"); }}
            />
          )}
        </form>

        <aside class="previa" aria-label="Prévia do anúncio">
          <h2>Assim seu anúncio vai aparecer</h2>
          <Card s={previaS} p={previaP} previa />
        </aside>
      </div>
    </div>
  );
}
