// El Taller de Valen, creado por Valentina Botero. © 2026 Todos los derechos reservados.
// Recuerda en el celular de la persona qué recurso escogió y si ya se registró. No guarda ni ve su nombre ni su correo.
const RECURSOS = {
  inicio: { nombre: "el Taller", enlace: "" },
  monedin: { nombre: "Monedín", enlace: "monedin/guia/" },
  textos: { nombre: "Textos con tu voz", enlace: "textos-con-tu-voz/" },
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

// Buscador y filtros. Sin JavaScript no salen y se ve la lista completa.
const filtros = document.querySelector(".filtros");
if (filtros) {
  const filas = [...document.querySelectorAll(".lista li")], caja = document.querySelector(".buscar"), nada = document.querySelector(".nada");
  const limpio = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  let tipo = "";
  const pintar = () => {
    const q = limpio(caja.firstElementChild.nextElementSibling.value.trim());
    let n = 0;
    for (const li of filas) { li.hidden = (tipo && li.dataset.tipo !== tipo) || !limpio(li.textContent).includes(q); if (!li.hidden) n++; }
    nada.hidden = n > 0;
    for (const x of filtros.children) x.setAttribute("aria-pressed", x.dataset.ver === tipo);
  };
  for (const c of document.querySelectorAll(".cat")) {
    const n = filas.filter((li) => li.dataset.tipo === c.dataset.ver).length;
    c.querySelector(".n").textContent = n;
    c.addEventListener("click", () => { tipo = c.dataset.ver; pintar(); filtros.scrollIntoView(); });
  }
  filtros.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { tipo = b.dataset.ver; pintar(); } });
  caja.addEventListener("input", pintar);
  filtros.hidden = caja.hidden = false;
}
