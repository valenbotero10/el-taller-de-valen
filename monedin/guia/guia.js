// Guía de Monedín, creada por Valentina Botero. © 2026 Todos los derechos reservados.
// Abre las instrucciones del celular de cada persona y copia el enlace. No guarda ni envía nada.
const suyo = document.getElementById(/android/i.test(navigator.userAgent) ? "android" : /iphone|ipad/i.test(navigator.userAgent) ? "iphone" : "");
if (suyo) suyo.open = true;
const boton = document.getElementById("copiar"), enlace = document.getElementById("enlace");
boton.addEventListener("click", async () => {
  let ok = false;
  try { await navigator.clipboard.writeText(enlace.textContent); ok = true; }
  catch {
    getSelection().selectAllChildren(enlace);
    try { ok = document.execCommand("copy"); } catch {}
  }
  boton.textContent = ok ? "¡Copiado! Pégalo en Safari o Chrome" : "Deja presionado el enlace de abajo y cópialo";
});
