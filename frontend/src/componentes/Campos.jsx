/*
 * Grupos de campos do anúncio, da conta e do código. Todos recebem:
 *   v (valores), erros, mudar(nome, valor) e, quando precisam, a lista oficial de bairros/categorias.
 */
import { LIMITE_DESCRICAO, soDigitos } from "../../../shared/regras.js";
import { Icone, IconeCategoria } from "../icones.jsx";
import { formatarTelefone, grafia, listaBairros, normalizar } from "../util.js";
import { Campo, Erro } from "./Campo.jsx";

const valor = (e) => e.currentTarget.value;

export const ListaBairros = ({ bairros }) => (
  <datalist id="lista-bairros">{bairros.map((b) => <option value={b} key={b} />)}</datalist>
);

// ---------- Serviço ----------

export const CampoTitulo = ({ v, erros, mudar }) => (
  <Campo nome="titulo" rotulo="Nome do serviço" dica="Escreva como o cliente procuraria." erro={erros.titulo}>
    {(a) => <input class="entrada" {...a} maxLength={70} autocomplete="off" value={v.titulo} onInput={(e) => mudar("titulo", valor(e))} placeholder="Ex.: Conserto de ar-condicionado" />}
  </Campo>
);

export const CampoCategoria = ({ v, erros, mudar, categorias }) => (
  <fieldset class={`grupo campo${erros.categoria_id ? " invalido" : ""}`} id="campo-categoria_id" aria-describedby="erro-categoria_id">
    <legend class="rotulo">Categoria</legend>
    <div class="cat-opcoes">
      {categorias.map((c) => (
        <label class="cat-opcao" key={c.id}>
          <input type="radio" name="categoria_id" value={c.id} checked={v.categoria_id === c.id} onChange={() => mudar("categoria_id", c.id)} />
          <span><IconeCategoria id={c.id} />{c.nome}</span>
        </label>
      ))}
    </div>
    <Erro nome="categoria_id" erro={erros.categoria_id} />
  </fieldset>
);

export const CampoDescricao = ({ v, erros, mudar }) => (
  <div class={`campo${erros.descricao ? " invalido" : ""}`} id="campo-descricao">
    <div class="rotulo-linha">
      <label class="rotulo" for="descricao">Conte como você trabalha</label>
      <span class="contador">{v.descricao.length}/{LIMITE_DESCRICAO}</span>
    </div>
    <textarea
      class="area" id="descricao" name="descricao" maxLength={LIMITE_DESCRICAO} value={v.descricao}
      aria-describedby="dica-descricao erro-descricao" aria-invalid={erros.descricao ? "true" : "false"}
      placeholder="O que você faz, há quanto tempo, se leva material..." onInput={(e) => mudar("descricao", valor(e))}
    />
    <span class="dica" id="dica-descricao">Pelo menos 20 letras. Quanto mais claro, mais gente chama.</span>
    <Erro nome="descricao" erro={erros.descricao} />
  </div>
);

// ---------- Onde ----------

export const CamposBase = ({ v, erros, mudar, bairros }) => (
  <>
    <div class="duas-col">
      <Campo nome="bairro_base" rotulo="Seu bairro" dica="Onde você mora ou trabalha." erro={erros.bairro_base}>
        {(a) => (
          <input class="entrada" {...a} list="lista-bairros" autocomplete="off" value={v.bairro_base}
            onInput={(e) => mudar("bairro_base", valor(e))} onChange={(e) => mudar("bairro_base", grafia(bairros, valor(e)))} />
        )}
      </Campo>
      <Campo nome="cidade" rotulo="Cidade" erro={erros.cidade}>
        {(a) => <input class="entrada" {...a} autocomplete="address-level2" value={v.cidade} onInput={(e) => mudar("cidade", valor(e))} />}
      </Campo>
    </div>
    <ListaBairros bairros={bairros} />
  </>
);

// Junta à lista o que foi digitado (um ou vários, separados por vírgula), sem repetir.
export function juntarBairros(lista, texto, bairros) {
  const novos = [...lista];
  for (const b of listaBairros(texto).map((t) => grafia(bairros, t))) {
    if (b.length >= 2 && !novos.some((x) => normalizar(x) === normalizar(b))) novos.push(b);
  }
  return novos;
}

// Bairros atendidos: digita, adiciona e tira com o ×. O texto ainda não adicionado
// fica em v.bairro_digitado; quem envia o formulário junta os dois.
export function CampoBairros({ v, erros, mudar, bairros, comLista = false }) {
  const adicionar = (texto) => {
    const novos = juntarBairros(v.bairros, texto, bairros);
    mudar("bairros", novos);
    mudar("bairro_digitado", "");
  };
  const base = grafia(bairros, v.bairro_base || "");
  const temBase = v.bairros.some((b) => normalizar(b) === normalizar(base));
  return (
    <div class={`campo${erros.regiao_atendimento ? " invalido" : ""}`} id="campo-regiao_atendimento">
      <label class="rotulo" for="regiao_atendimento">Bairros onde você atende</label>
      <div class="add-linha">
        <input
          class="entrada" id="regiao_atendimento" list="lista-bairros" autocomplete="off" enterKeyHint="done"
          placeholder="Digite um bairro" aria-describedby="dica-regiao erro-regiao_atendimento"
          aria-invalid={erros.regiao_atendimento ? "true" : "false"} value={v.bairro_digitado}
          onInput={(e) => {
            const t = valor(e);
            // Escolher uma sugestão da lista já adiciona.
            if (e.inputType === "insertReplacementText" || (e.inputType === undefined && bairros.includes(t))) adicionar(t);
            else mudar("bairro_digitado", t);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              if (e.currentTarget.value.trim()) adicionar(e.currentTarget.value);
            }
          }}
        />
        <button class="btn btn-secundario" type="button" onClick={() => adicionar(v.bairro_digitado)}>
          <Icone nome="mais" /><span class="so-largo">Adicionar</span><span class="so-estreito visualmente-oculto">Adicionar</span>
        </button>
      </div>
      <span class="dica" id="dica-regiao">Um de cada vez. Toque no × para tirar.</span>
      {base.length >= 2 && !temBase && (
        <button class="btn btn-texto btn-pequeno atalho-bairro" type="button" onClick={() => adicionar(base)}>
          <Icone nome="mais" /> {base} (seu bairro)
        </button>
      )}
      {v.bairros.length > 0 && (
        <ul class="fichas" aria-label="Bairros adicionados">
          {v.bairros.map((b, i) => (
            <li class="ficha" key={b}>
              {b}
              <button type="button" aria-label={`Tirar ${b}`} onClick={() => mudar("bairros", v.bairros.filter((_, k) => k !== i))}>
                <Icone nome="fechar" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Erro nome="regiao_atendimento" erro={erros.regiao_atendimento} />
      {comLista && <ListaBairros bairros={bairros} />}
    </div>
  );
}

// ---------- Você e contato ----------

export const CamposPessoa = ({ v, erros, mudar }) => (
  <>
    <Campo nome="nome_completo" rotulo="Nome completo" erro={erros.nome_completo}>
      {(a) => <input class="entrada" {...a} maxLength={80} autocomplete="name" value={v.nome_completo} onInput={(e) => mudar("nome_completo", valor(e))} />}
    </Campo>
    <Campo
      nome="nome_comercial" erro={erros.nome_comercial}
      rotulo={<>Como te conhecem <span class="opcional">(opcional)</span></>}
      dica="Apelido ou nome do negócio. Aparece no lugar do nome completo."
    >
      {(a) => <input class="entrada" {...a} maxLength={60} value={v.nome_comercial} onInput={(e) => mudar("nome_comercial", valor(e))} placeholder="Ex.: Seu Raimundo Eletricista" />}
    </Campo>
    <Campo nome="whatsapp" rotulo="WhatsApp" dica="Com DDD. É por aqui que os clientes vão te chamar." erro={erros.whatsapp}>
      {(a) => (
        <input class="entrada" {...a} type="tel" inputMode="numeric" autocomplete="tel-national" placeholder="(85) 9 9999-9999"
          value={formatarTelefone(v.whatsapp)} onInput={(e) => mudar("whatsapp", soDigitos(valor(e)).slice(0, 11))} />
      )}
    </Campo>
  </>
);

export const CampoMostrarEmail = ({ v, mudar }) => (
  <label class="marcar">
    <input type="checkbox" name="mostrar_email" checked={v.mostrar_email} onChange={(e) => mudar("mostrar_email", e.currentTarget.checked)} />
    <span>Mostrar meu e-mail no anúncio</span>
  </label>
);

// ---------- Código no e-mail ----------

export const CampoCodigo = ({ valor: codigo, erro, mudar }) => (
  <Campo nome="codigo" rotulo="Código" erro={erro}>
    {(a) => (
      <input class="entrada codigo-entrada" {...a} inputMode="numeric" autocomplete="one-time-code" maxLength={6}
        value={codigo} onInput={(e) => mudar(soDigitos(valor(e)).slice(0, 6))} />
    )}
  </Campo>
);
