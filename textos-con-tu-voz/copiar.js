// Botón para copiar las instrucciones.
document.getElementById("copiar").addEventListener("click", async (e) => {
  try { await navigator.clipboard.writeText(document.getElementById("texto").textContent); e.target.textContent = "¡Copiado!"; }
  catch { e.target.textContent = "Mantén el dedo sobre el texto para copiarlo"; }
});
