import { useContext } from "preact/hooks";
import { LIMITE_DESCRICAO } from "../../../shared/regras.js";
import { Contexto } from "../contexto.js";
import { Alerta, IconeCategoria } from "../icones.jsx";
import { Campo } from "./Campo.jsx";

export function CamposServico({ valores: v, erros, aoMudar }) {
  const { catalogo } = useContext(Contexto);
  const texto = (nome) => ({
    id: nome, name: nome, value: v[nome],
    onInput: (e) => aoMudar(nome, e.currentTarget.value)
  });
  return (
    <fieldset>
      <legend>Seu serviço</legend>
      <Campo nome="titulo" rotulo="O que você faz" dica="Escreva como o cliente procuraria." erro={erros.titulo}>
        {(a) => <input class="entrada" {...texto("titulo")} maxLength={70} placeholder="Ex.: Conserto de ar-condicionado" required {...a} />}
      </Campo>

      <fieldset class={`campo grupo-cat${erros.categoria_id ? " invalido" : ""}`} id="campo-categoria_id" aria-describedby="erro-categoria_id">
        <legend class="campo-rotulo">Categoria</legend>
        <div class="cat-opcoes">
          {catalogo.categorias.map((c) => (
            <label class="cat-opcao" key={c.id}>
              <input type="radio" name="categoria_id" value={c.id} checked={v.categoria_id === c.id} onChange={() => aoMudar("categoria_id", c.id)} />
              <span><IconeCategoria id={c.id} />{c.nome}</span>
            </label>
          ))}
        </div>
        <span class="erro-msg" id="erro-categoria_id"><Alerta /><span>{erros.categoria_id || ""}</span></span>
      </fieldset>

      <Campo
        nome="descricao"
        rotulo={<>Descrição <span class="contador">{v.descricao.length}/{LIMITE_DESCRICAO}</span></>}
        erro={erros.descricao}
      >
        {(a) => (
          <textarea
            class="area" {...texto("descricao")} maxLength={LIMITE_DESCRICAO} required
            placeholder="Conte o que você faz, há quanto tempo e se leva material." {...a}
          />
        )}
      </Campo>

      <Campo nome="regiao_atendimento" rotulo="Bairros onde você atende" dica="Separe os bairros por vírgula." erro={erros.regiao_atendimento}>
        {(a) => <input class="entrada" {...texto("regiao_atendimento")} maxLength={200} placeholder="Ex.: Cocó, Aldeota, Papicu" required {...a} />}
      </Campo>
    </fieldset>
  );
}
