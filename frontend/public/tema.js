// Aplica o tema escolhido no botão antes de pintar a tela (sem piscar).
// Arquivo separado, e não <script> inline, para caber na Content-Security-Policy.
try {
  var t = localStorage.getItem("logoali:tema");
  if (t === "claro" || t === "escuro") document.documentElement.dataset.tema = t;
} catch (e) {}
