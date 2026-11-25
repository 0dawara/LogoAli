import { createContext } from "preact";

/*
 * {
 *   publico,            { categorias, bairros } — vem de /api/publico, sem dado pessoal
 *   catalogo,           { categorias, bairros, prestadores, servicos } — só com conta completa
 *   sessao,             null (não entrou) ou { email, perfil, prestador, servicos }
 *   recarregarSessao(), recarregarCatalogo(), mostrarAviso(texto), confirmar({ titulo, texto, botao, perigo })
 * }
 */
export const Contexto = createContext();

export const porId = (lista, id) => (lista || []).find((x) => x.id === id);
export const categoria = (fonte, id) =>
  porId(fonte?.categorias, id) || { id: "outros", nome: "Outros", descricao: "" };
export const prestadorDe = (catalogo, s) => porId(catalogo.prestadores, s.prestador_id);
export const contaCompleta = (sessao) => !!sessao?.perfil?.aceite_termos_em;
