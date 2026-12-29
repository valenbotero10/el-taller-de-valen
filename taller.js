// El Taller de Valen, creado por Valentina Botero. © 2026 Todos los derechos reservados.
// Recuerda en el celular de la persona qué recurso escogió y si ya se registró. No guarda ni ve su nombre ni su correo.
const RECURSOS = {
  monedin: { nombre: "Monedín", enlace: "monedin/guia/" },
  whatsapp: { nombre: "la guía de WhatsApp", enlace: "whatsapp/" },
};
const guardar = (k, v) => { try { localStorage.setItem("taller-" + k, v); } catch {} };
const leer = (k) => { try { return localStorage.getItem("taller-" + k); } catch { return null; } };
const ventana = document.getElementById("ventana"), seguir = document.getElementById("seguir");

if (ventana) {
  // Página principal: al escoger un recurso se abre la ventanita. Quien ya se registró pasa directo.
  for (const boton of document.querySelectorAll("[data-recurso]")) boton.addEventListener("click", (e) => {
    const r = RECURSOS[boton.dataset.recurso];
    if (!r || leer("registro") || !ventana.showModal) return;
    e.preventDefault();
    boton.closest("dialog")?.close();
    guardar("escogido", boton.dataset.recurso);
    document.getElementById("ventana-recurso").textContent = r.nombre;
    const caja = document.getElementById("formulario");
    if (!caja.children.length) caja.append(document.getElementById("codigo-formulario").content.cloneNode(true));
    ventana.showModal();
  });
  // Cada tema se toca y abre su ventanita con los recursos que tiene.
  for (const tema of document.querySelectorAll("[data-tema]")) tema.addEventListener("click", (e) => {
    const sala = document.getElementById("sala-" + tema.dataset.tema);
    if (!sala?.showModal) return;
    e.preventDefault();
    sala.showModal();
  });
  for (const d of document.querySelectorAll("dialog")) {
    d.querySelector(".cerrar").addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  }
}

if (seguir) {
  // Aquí llega el formulario al enviarse. Si abrió dentro de la ventanita, pasa a la página completa.
  if (self !== top) { try { top.location.replace(location.href); } catch { open(location.href, "_top"); } }
  else {
    const r = RECURSOS[leer("escogido")];
    if (r) {
      guardar("registro", "si");
      document.getElementById("mensaje").textContent = `Qué bueno tenerte aquí. Ya te abro ${r.nombre}.`;
      seguir.textContent = `Abrir ${r.nombre}`;
      seguir.href = "../" + r.enlace;
      setTimeout(() => location.assign(seguir.href), 2500);
    }
  }
}

// Botones para ver solo apps, guías o skills. Sin JavaScript no salen y se ve todo.
const filtros = document.querySelector(".filtros");
if (filtros) {
  filtros.hidden = false;
  filtros.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    for (const x of filtros.children) x.setAttribute("aria-pressed", x === b);
    for (const li of document.querySelectorAll(".lista li")) li.hidden = b.dataset.ver && li.dataset.tipo !== b.dataset.ver;
  });
}
