import { useCallback, useContext, useEffect, useState } from "preact/hooks";
import { api, limparDica } from "./api.js";
import { Contexto } from "./contexto.js";

export function useTitulo(texto) {
  useEffect(() => {
    document.title = texto;
  }, [texto]);
}

const lerHash = () => decodeURIComponent(location.hash.replace(/^#/, ""));

export function useHash() {
  const [hash, setHash] = useState(lerHash);
  useEffect(() => {
    const aoMudar = () => setHash(lerHash());
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);
  return hash;
}

// Carrega GET /api/eu. undefined: carregando · null: falhou · objeto: resposta.
// Sem sessão (401): limpa a dica e manda para #entrar.
export function useEu() {
  const { setDica, mostrarAviso } = useContext(Contexto);
  const [eu, setEu] = useState();
  const carregar = useCallback(async () => {
    try {
      setEu(await api("/eu"));
    } catch (e) {
      if (e.status === 401) {
        limparDica();
        setDica(null);
        location.hash = "#entrar";
      } else {
        mostrarAviso(e.message);
        setEu(null);
      }
    }
  }, []);
  useEffect(() => { carregar(); }, []);
  return [eu, carregar];
}
