import { render } from "preact";
import "./cores.css";
import "./estilos.css";
import { App } from "./app.jsx";

const raiz = document.getElementById("raiz");
raiz.textContent = ""; // descarta o HTML estático de pré-pintura
render(<App />, raiz);
