import { useCallback, useEffect, useState } from "preact/hooks";

export function useTitulo(texto) {
  useEffect(() => {
    document.title = texto;
  }, [texto]);
}

const lerHash = () => decodeURIComponent(location.hash.replace(/^#/, ""));

// [hash, irPara]. irPara troca a rota no mesmo render de outras mudanças de estado
// (ex.: sair da conta), sem passar um instante pela tela antiga.
export function useHash() {
  const [hash, setHash] = useState(lerHash);
  useEffect(() => {
    const aoMudar = () => setHash(lerHash());
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);
  const irPara = useCallback((novo) => {
    history.pushState(null, "", novo);
    setHash(lerHash());
  }, []);
  return [hash, irPara];
}

// Liga uma classe no <body> enquanto a tela estiver aberta (ex.: "tem-barra").
export function useClasseNoCorpo(classe) {
  useEffect(() => {
    document.body.classList.add(classe);
    return () => document.body.classList.remove(classe);
  }, [classe]);
}
