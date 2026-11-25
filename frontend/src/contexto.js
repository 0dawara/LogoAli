import { createContext } from "preact";

// { catalogo, recarregar(), mostrarAviso(texto), dica, setDica }
export const Contexto = createContext();

export const porId = (lista, id) => lista.find((x) => x.id === id);
export const categoria = (catalogo, id) =>
  porId(catalogo.categorias, id) || { id: "outros", nome: "Outros" };
export const prestadorDe = (catalogo, s) => porId(catalogo.prestadores, s.prestador_id);
