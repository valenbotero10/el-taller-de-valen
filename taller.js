// El Taller de Valen, creado por Valentina Botero. © 2026 Todos los derechos reservados.
// Recuerda en el celular de la persona qué recurso escogió y si ya se registró. No guarda ni ve su nombre ni su correo.
const RECURSOS = {
  inicio: { nombre: "el Taller", enlace: "" },
  monedin: { nombre: "Monedín", enlace: "monedin/guia/" },
  whatsapp: { nombre: "la guía de WhatsApp", enlace: "whatsapp/" },
};
const guardar = (k, v) => { try { localStorage.setItem("taller-" + k, v); } catch {} };
const leer = (k) => { try { return localStorage.getItem("taller-" + k); } catch { return null; } };
const seguir = document.getElementById("seguir");

if (seguir) {
  // Aquí llega el formulario al enviarse. Si abrió dentro de la ventanita, pasa a la página completa.
  if (self !== top) { try { top.location.replace(location.href); } catch { open(location.href, "_top"); } }
  else {
    guardar("registro", "si"); // llegar aquí es haber enviado el formulario
    const r = RECURSOS[leer("escogido")];
    if (r) {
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
