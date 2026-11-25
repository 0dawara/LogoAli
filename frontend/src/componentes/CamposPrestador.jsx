import { useContext } from "preact/hooks";
import { Contexto } from "../contexto.js";
import { formatarTelefone } from "../util.js";
import { Campo } from "./Campo.jsx";

// `children` entra no fim do bloco de contato (ex.: campo de e-mail).
export function CamposPrestador({ valores: v, erros, aoMudar, children }) {
  const { catalogo } = useContext(Contexto);
  const texto = (nome) => ({
    id: nome, name: nome, value: v[nome],
    onInput: (e) => aoMudar(nome, e.currentTarget.value)
  });
  return (
    <>
      <fieldset>
        <legend>Sobre você</legend>
        <Campo nome="nome_completo" rotulo="Nome completo" erro={erros.nome_completo}>
          {(a) => <input class="entrada" {...texto("nome_completo")} maxLength={80} autocomplete="name" required {...a} />}
        </Campo>
        <Campo
          nome="nome_comercial"
          rotulo={<>Como te conhecem <span class="opcional">(opcional)</span></>}
          dica="Apelido ou nome do seu negócio. Aparece no lugar do nome completo."
          erro={erros.nome_comercial}
        >
          {(a) => <input class="entrada" {...texto("nome_comercial")} maxLength={60} placeholder="Ex.: Seu Raimundo Eletricista" {...a} />}
        </Campo>
        <div class="duas-col">
          <Campo nome="cidade" rotulo="Cidade" erro={erros.cidade}>
            {(a) => <input class="entrada" {...texto("cidade")} maxLength={60} autocomplete="address-level2" required {...a} />}
          </Campo>
          <Campo nome="bairro_base" rotulo="Seu bairro" erro={erros.bairro_base}>
            {(a) => (
              <>
                <input class="entrada" {...texto("bairro_base")} maxLength={60} list="lista-bairros" autocomplete="off" required {...a} />
                <datalist id="lista-bairros">{catalogo.bairros.map((b) => <option key={b} value={b} />)}</datalist>
              </>
            )}
          </Campo>
        </div>
      </fieldset>

      <fieldset>
        <legend>Contato</legend>
        <Campo nome="whatsapp" rotulo="WhatsApp" dica="Com DDD. É por aqui que os clientes vão te chamar." erro={erros.whatsapp}>
          {(a) => (
            <input
              class="entrada" id="whatsapp" name="whatsapp" type="tel" inputMode="numeric" autocomplete="tel-national"
              placeholder="(85) 9 9999-9999" required value={v.whatsapp}
              onInput={(e) => aoMudar("whatsapp", formatarTelefone(e.currentTarget.value))}
              {...a}
            />
          )}
        </Campo>
        <div class="campo opcao-simples">
          <input type="checkbox" id="mostrar_email" name="mostrar_email" checked={v.mostrar_email} onChange={(e) => aoMudar("mostrar_email", e.currentTarget.checked)} />
          <label for="mostrar_email">Mostrar meu e-mail no anúncio</label>
        </div>
        {children}
      </fieldset>
    </>
  );
}
