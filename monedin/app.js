// Monedín: aplicación creada por Valentina Botero. Instagram: @valenbotero_oficial.
// © 2026 Valentina Botero. Todos los derechos reservados.
"use strict";

const CAJONES = {
  fijos:  ["Gastos fijos", "Lo que pagas sí o sí: arriendo, servicios, internet."],
  repiten:["Gastos que se repiten", "Suscripciones, domicilios, transporte, mercado."],
  nada:   ["Gastos de la nada", "Un regalo, un arreglo, el médico."]
};
// nombre, símbolo, formato de los números, decimales
const MONEDAS = {
  COP: ["Peso colombiano", "$", "de-DE", 0], MXN: ["Peso mexicano", "$", "en-US", 2],
  USD: ["Dólar", "US$", "en-US", 2], EUR: ["Euro", "€", "de-DE", 2],
  PEN: ["Sol peruano", "S/ ", "en-US", 2], CLP: ["Peso chileno", "$", "de-DE", 0],
  ARS: ["Peso argentino", "$", "de-DE", 2], OTRA: ["Otra moneda", "", "de-DE", 2]
};
const DIBUJOS = ["✈️","🏠","🚗","💻","🎓","💍","👶","🐶","🏖️","💼","🎁","🌱"];
const LLAVE = "mis-cuentas-v1";
const MES = /^\d{4}-(0[1-9]|1[0-2])$/, DIA = /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/;

const $ = id => document.getElementById(id);
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const dos = n => String(n).padStart(2, "0");
const mesDe = d => d.getFullYear() + "-" + dos(d.getMonth() + 1);
const diaDe = d => mesDe(d) + "-" + dos(d.getDate());
const sumar = l => l.reduce((s, x) => s + x.monto, 0);
const mesMas = (m, n) => { const [a, b] = m.split("-").map(Number); return mesDe(new Date(a, b - 1 + n, 1)); };
const mesTexto = m => { const [a, b] = m.split("-").map(Number); return new Date(a, b - 1, 1).toLocaleDateString("es", { month: "long", year: "numeric" }); };
const mesesEntre = (a, b) => { const [x, y] = a.split("-").map(Number), [z, w] = b.split("-").map(Number); return (z - x) * 12 + w - y; };
const mayus = t => t[0].toUpperCase() + t.slice(1);

function h(tag, props, ...hijos) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...hijos.filter(x => x !== null && x !== undefined));
  return e;
}

/* ---------- Datos ---------- */
const vacio = () => ({ nombre: "", lugar: "", moneda: "COP", ingresos: {}, gastos: [], fijos: [], hasta: null, metas: [], grupos: [], listo: false });
const esPlata = n => Number.isFinite(n) && n > 0 && n < 1e13;
const texto = (t, n) => String(t ?? "").slice(0, n);

const cuando = n => Number.isFinite(n) && n > 0 ? Math.min(n, Date.now()) : 0;
function limpiarGrupo(g) {
  const lista = v => Array.isArray(v) ? v.filter(i => i && typeof i === "object").slice(0, 3000) : [];
  const personas = lista(g.personas).slice(0, 50).map(p => ({ id: texto(p.id, 30), nombre: texto(p.nombre, 30) })).filter(p => p.id && p.nombre), ids = personas.map(p => p.id);
  if (!g.id || personas.length < 2 || new Set(ids).size < ids.length) return null;
  return { id: texto(g.id, 30), nombre: texto(g.nombre, 40) || "Grupo", mod: cuando(g.mod), personas,
    borrados: lista(g.borrados).map(b => [texto(b[0], 30), cuando(b[1])]),
    gastos: lista(g.gastos).filter(c => c.id && esPlata(c.monto) && DIA.test(c.fecha) && ids.includes(c.pago) && Array.isArray(c.entre) && c.entre.length && c.entre.every(i => ids.includes(i)))
      .map(c => ({ id: texto(c.id, 30), nota: texto(c.nota, 60), monto: c.monto, pago: c.pago, entre: [...new Set(c.entre)], fecha: c.fecha, saldo: !!c.saldo, mod: cuando(c.mod) })) };
}

// Revisa lo que viene del teléfono o de una copia antes de usarlo.
function limpiar(x) {
  if (!x || typeof x !== "object" || !Array.isArray(x.gastos)) return null;
  const d = vacio(), lista = v => Array.isArray(v) ? v.filter(i => i && typeof i === "object") : [];
  d.nombre = texto(x.nombre, 20);
  d.lugar = texto(x.lugar, 30);
  if (Object.hasOwn(MONEDAS, x.moneda)) d.moneda = x.moneda;
  for (const [m, v] of Object.entries(x.ingresos || {})) if (MES.test(m) && (v === 0 || esPlata(v))) d.ingresos[m] = v;
  for (const f of lista(x.fijos)) if (esPlata(f.monto) && Object.hasOwn(CAJONES, f.cajon)) d.fijos.push({ id: texto(f.id, 30), monto: f.monto, cajon: f.cajon, nota: texto(f.nota, 60) });
  for (const g of lista(x.gastos)) if (esPlata(g.monto) && Object.hasOwn(CAJONES, g.cajon) && DIA.test(g.fecha))
    d.gastos.push({ id: texto(g.id, 30), monto: g.monto, cajon: g.cajon, nota: texto(g.nota, 60), fecha: g.fecha, fijo: d.fijos.some(f => f.id === g.fijo) ? g.fijo : null });
  if (MES.test(x.hasta)) d.hasta = x.hasta;
  for (const m of lista(x.metas)) if (esPlata(m.valor) && MES.test(m.fecha))
    d.metas.push({ id: texto(m.id, 30), nombre: texto(m.nombre, 40), lugar: texto(m.lugar, 30), bolsillo: texto(m.bolsillo, 30), valor: m.valor, fecha: m.fecha, dibujo: DIBUJOS.includes(m.dibujo) ? m.dibujo : DIBUJOS[0],
      foto: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.foto) ? m.foto : null,
      abonos: lista(m.abonos).filter(a => esPlata(a.monto) && DIA.test(a.fecha)).map(a => ({ id: texto(a.id, 30), monto: a.monto, fecha: a.fecha })) });
  d.grupos = lista(x.grupos).map(limpiarGrupo).filter(Boolean);
  d.listo = x.listo === true || d.gastos.length > 0 || Object.keys(d.ingresos).length > 0;
  return d;
}

let datos = vacio(), dano = false;
try {
  const t = localStorage.getItem(LLAVE);
  if (t) { datos = limpiar(JSON.parse(t)); if (!datos) throw 0; }
} catch { dano = true; datos = vacio(); datos.listo = true; }

function guardar() {
  try { localStorage.setItem(LLAVE, JSON.stringify(datos)); return true; }
  catch { mensaje("No pude guardar. Puede que estés en modo privado o que haya demasiadas fotos."); return false; }
}

// Al empezar un mes, copia lo que entra y los gastos marcados "cada mes".
function ponerAlDia() {
  const hoy = mesDe(new Date());
  if (!datos.hasta) datos.hasta = hoy;
  if (datos.hasta >= hoy) return;
  while (datos.hasta < hoy) {
    const antes = datos.hasta, m = datos.hasta = mesMas(antes, 1);
    if (!(m in datos.ingresos) && antes in datos.ingresos) datos.ingresos[m] = datos.ingresos[antes];
    for (const f of datos.fijos) datos.gastos.push({ id: nuevoId(), monto: f.monto, cajon: f.cajon, nota: f.nota, fecha: m + "-01", fijo: f.id });
  }
  guardar();
}

/* ---------- Plata ---------- */
const mon = () => MONEDAS[datos.moneda];
const separador = () => mon()[2] === "en-US" ? "." : ",";
function numero(n) {
  const d = mon()[3], r = Math.round(n * 10 ** d) / 10 ** d;
  return r.toLocaleString(mon()[2], { minimumFractionDigits: Number.isInteger(r) ? 0 : d, maximumFractionDigits: d });
}
const plata = n => { const t = numero(Math.abs(n)); return (n < 0 && t !== "0" ? "-" : "") + mon()[1] + t; };
function aNumero(t) {
  const [e, d = ""] = t.split(separador());
  return Number((e.replace(/\D/g, "").slice(0, 12) || "0") + "." + (d.replace(/\D/g, "").slice(0, mon()[3]) || "0"));
}
for (const i of document.querySelectorAll(".plata")) prepararPlata(i);
function prepararPlata(i) {
  // El punto o la coma del teclado siempre sirven como separador de centavos.
  i.addEventListener("beforeinput", e => {
    if (e.data !== "." && e.data !== ",") return;
    e.preventDefault();
    if (mon()[3] && !i.value.includes(separador())) i.value = (i.value || "0") + separador();
  });
  i.addEventListener("input", () => {
    const s = separador(), [e, d] = i.value.split(s), n = e.replace(/\D/g, "").slice(0, 12);
    const entero = n ? Number(n).toLocaleString(mon()[2]) : "";
    i.value = d === undefined || !mon()[3] ? entero : (entero || "0") + s + d.replace(/\D/g, "").slice(0, mon()[3]);
  });
}
function teclados() { for (const i of document.querySelectorAll(".plata")) i.inputMode = mon()[3] ? "decimal" : "numeric"; }

/* ---------- Lugares donde está la plata ---------- */
// Sugiere los que ya usó la persona y, en pesos colombianos, los más conocidos de allá. Siempre puede escribir otro.
const igual = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
function sugerir() {
  const todos = [datos.lugar, ...datos.metas.map(m => m.lugar), ...(datos.moneda === "COP" ? ["Nequi", "Bancolombia", "Daviplata"] : []), "Efectivo"].filter(Boolean);
  const unicos = todos.filter((t, i) => todos.findIndex(o => igual(o, t)) === i).slice(0, 7);
  for (const i of document.querySelectorAll(".lugar")) {
    if (!i.nextElementSibling?.matches(".chips")) i.after(h("div", { className: "chips" }));
    i.nextElementSibling.replaceChildren(...unicos.map(t => h("button", { type: "button", className: "chip chica", onclick: () => i.value = t }, t)));
  }
}
const dondeEsta = m => (m.lugar || "Sin anotar") + (m.bolsillo ? " · " + m.bolsillo : "");

/* ---------- Mensajes y ventanas ---------- */
function mensaje(t, si, alAceptar) {
  $("tMensaje").textContent = t;
  $("noMensaje").hidden = !si;
  $("siMensaje").textContent = si || "Entendido";
  $("noMensaje").onclick = () => $("dMensaje").close();
  $("siMensaje").onclick = () => { $("dMensaje").close(); alAceptar?.(); };
  if (!$("dMensaje").open) $("dMensaje").showModal();
}
const error = (id, t) => { $(id).textContent = t || ""; $(id).hidden = !t; return !!t; };
document.querySelectorAll("[data-cerrar]").forEach(b => b.onclick = () => b.closest("dialog").close());

/* ---------- Pestañas ---------- */
let pagina = "mes", grupoAbierto = null;
const grupo = () => datos.grupos.find(g => g.id === grupoAbierto);
function ir(p) { pagina = p; if (p !== "grupos") grupoAbierto = null; pintar(); scrollTo(0, 0); }
document.querySelectorAll("nav button").forEach(b => b.onclick = () => { grupoAbierto = null; ir(b.dataset.p); });
$("mas").onclick = () => pagina === "mes" ? abrirGasto() : pagina === "metas" ? abrirMeta() : grupo() ? abrirComp() : abrirGrupo();

function pintar() {
  for (const p of ["mes", "metas", "grupos"]) $("p-" + p).hidden = p !== pagina;
  for (const b of document.querySelectorAll("nav button")) b.dataset.p === pagina ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current");
  $("mas").textContent = pagina === "metas" ? "+ Nuevo sueño" : pagina === "grupos" && !grupo() ? "+ Nuevo grupo" : "+ Anotar gasto";
  teclados();
  ({ mes: pintarMes, metas: pintarMetas, grupos: pintarGrupos })[pagina]();
}

/* ---------- Lo que dice Monedín ---------- */
// Habla como un amigo: corto, con cariño y sin regañar.
const CONSEJO = {
  fijos: "Esos casi no se mueven, así que miremos los otros dos.",
  repiten: "¿Hay alguna suscripción que ya no uses?",
  nada: "Eso pasa. Si puedes, guardemos un poquito para la próxima."
};
function decirMes({ mes, gastos, ingreso, queda, mayor }) {
  const hoy = new Date(), este = mesDe(hoy);
  if (dano) return "No pude leer lo que tenías guardado. Si tienes una copia, tráela abajo.";
  const cajon = mayor ? CAJONES[mayor][0].toLowerCase() : "";
  if (mes < este) return cajon ? "Ese mes, donde más se te fue la plata: " + cajon + "." : gastos.length ? "Ese mes ya pasó. Aquí te guardé tus gastos." : "De ese mes no tengo nada anotado.";
  if (mes > este) return "Ese mes todavía no llega. ¡Vamos paso a paso!";
  if (!ingreso) return "Cuéntame cuánta plata te entra y te digo cuánto puedes gastar.";
  if (queda < 0) return "Este mes se fue más plata de la que entró. Tranquilidad, lo miramos juntos." + (cajon ? " Donde más se te va: " + cajon + "." : "");
  const mios = gastos.filter(g => !(g.fijo && g.fecha.endsWith("-01")));
  if (!mios.length) return "¡Ya empezamos! Cuando gastes en algo, cuéntame. Yo hago las cuentas por ti.";
  const dias = hoy.getDate() - Math.max(...mios.map(g => Number(g.fecha.slice(8))));
  if (dias >= 4) return "Hace " + dias + " días no me cuentas nada. No pasa nada: ¿retomamos hoy?";
  if (queda < ingreso * .1) return "Ya queda poquito. Vamos con calma hasta fin de mes, tú puedes.";
  return mayor ? "Donde más se te va la plata: " + cajon + ". " + CONSEJO[mayor] : "¡Vas muy bien! Sigue contándome tus gastos.";
}
function decirMetas() {
  if (!datos.metas.length) return "¿Qué sueñas para 2027? Cuéntame y te digo cuánto apartar cada mes.";
  const pct = m => llevas(m) / m.valor, faltan = datos.metas.filter(m => pct(m) < 1).sort((a, b) => pct(b) - pct(a)), m = faltan[0];
  if (!m) return "¡Lo lograste! Qué orgullo. ¿Cuál es el próximo sueño?";
  if (!llevas(m)) return "Todo empieza con el primer poquito. Toca tu sueño y anota lo que apartes.";
  return pct(m) >= .5 ? "¡Ya casi! \"" + m.nombre + "\" pasó de la mitad." : "¡Vamos bien! Cada ahorro le pone más color a \"" + m.nombre + "\".";
}
const decirGrupos = () => !datos.grupos.length ? "Cuentas claras, amistades largas. Anota quién pagó y yo digo quién le debe a quién."
  : datos.grupos.some(g => deudas(g).length) ? "Hay cuentas por saldar. Entra al grupo y mándales el resumen, sin pena." : "Todo está al día. ¡Así da gusto!";

/* ---------- Mi mes ---------- */
let ver = new Date(); ver.setDate(1);
let editando = null, cajon = null;

function pintarMes() {
  const mes = mesDe(ver), hoy = new Date();
  const gastos = datos.gastos.filter(g => g.fecha.startsWith(mes));
  const ingreso = datos.ingresos[mes] || 0, total = sumar(gastos);
  const ahorro = sumar(datos.metas.flatMap(m => m.abonos).filter(a => a.fecha.startsWith(mes)));
  const queda = ingreso - total - ahorro;
  $("saludo").replaceChildren(...(datos.nombre ? ["Hola, ", h("em", {}, datos.nombre)] : ["Mis ", h("em", {}, "cuentas")]));
  $("nombre").value = datos.nombre;
  $("nombreMes").textContent = mayus(mesTexto(mes));
  $("queda").textContent = ingreso ? plata(queda) : "—";
  $("entro").textContent = plata(ingreso);
  $("gaste").textContent = plata(total);
  $("aparte").textContent = plata(ahorro);
  $("filaAhorro").hidden = !ahorro;
  $("lugarMes").textContent = datos.lugar;
  $("filaLugar").hidden = !datos.lugar;
  $("btnIngreso").textContent = ingreso ? "Cambiar lo que entró" : "Anotar lo que me entra";
  $("saldo").classList.toggle("rojo", ingreso > 0 && queda < 0);

  const faltan = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0).getDate() - hoy.getDate() + 1;
  const reserva = mes === mesDe(hoy) ? datos.metas.reduce((s, m) => s + porApartar(m), 0) : 0, libre = queda - reserva;
  $("reserva").textContent = plata(reserva);
  $("filaReserva").hidden = !(ingreso && reserva >= .5 / 10 ** mon()[3]);
  $("dia").hidden = !(ingreso && queda > 0 && mes === mesDe(hoy));
  $("dia").textContent = libre <= 0 ? "Lo que te queda es para tus sueños. Si gastas de ahí, tardan un poquito más."
    : (faltan === 1 ? "Hoy es el último día: puedes gastar " + plata(libre) : "Puedes gastar " + plata(libre / faltan) + " al día hasta fin de mes") + (reserva ? ", sin tocar tus sueños" : "");

  const sumas = Object.keys(CAJONES).map(k => [k, sumar(gastos.filter(g => g.cajon === k))]);
  const max = Math.max(...sumas.map(s => s[1])), mayores = sumas.filter(s => s[1] === max);
  const mayor = max > 0 && mayores.length === 1 ? mayores[0][0] : null;
  $("aviso").textContent = decirMes({ mes, gastos, ingreso, queda, mayor });

  $("cajones").replaceChildren(...sumas.map(([k, s]) => {
    const i = h("i"); i.style.width = (total ? s / total * 100 : 0) + "%";
    return h("div", { className: "cajon" + (k === mayor ? " mayor" : "") },
      h("div", { className: "fila" }, h("b", {}, CAJONES[k][0]), h("b", {}, plata(s))), h("p", {}, CAJONES[k][1]), h("div", { className: "barra" }, i));
  }));

  const orden = [...gastos].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id));
  $("lista").replaceChildren(...(orden.length ? orden.map(g => h("button", { className: "gasto", onclick: () => abrirGasto(g) },
    h("span", {}, g.nota || CAJONES[g.cajon][0], h("small", {}, g.fecha.slice(8) + "/" + g.fecha.slice(5, 7) + " · " + CAJONES[g.cajon][0] + (g.fijo ? " · cada mes" : ""))),
    h("b", {}, plata(g.monto)))) : [h("p", { className: "vacio" }, "Todavía no has anotado gastos este mes. Toca el botón de abajo.")]));
  $("moneda").value = datos.moneda;
}

for (const id of ["moneda", "holaMoneda"]) for (const [k, m] of Object.entries(MONEDAS)) $(id).append(h("option", { value: k }, m[0] + (m[1] ? " (" + m[1].trim() + ")" : "")));
$("nombre").onchange = e => { datos.nombre = e.target.value.trim(); guardar(); pintar(); };
$("moneda").onchange = e => { datos.moneda = e.target.value; guardar(); pintar(); };

const marcar = k => { cajon = k; for (const b of $("opciones").children) b.setAttribute("aria-pressed", b.dataset.k === k); };
for (const [k, [n, d]] of Object.entries(CAJONES)) {
  const b = h("button", { type: "button", className: "op", onclick: () => { marcar(k); if (!editando) $("repite").checked = k === "fijos"; } }, n, h("small", {}, d));
  b.dataset.k = k; $("opciones").append(b);
}

function abrirGasto(g) {
  editando = g || null;
  $("tGasto").textContent = g ? "Corregir gasto" : "Nuevo gasto";
  $("monto").value = g ? numero(g.monto) : "";
  $("nota").value = g ? g.nota : "";
  marcar(g ? g.cajon : null);
  $("repite").checked = !!g?.fijo;
  $("lRepite").hidden = mesDe(ver) !== mesDe(new Date());
  $("borrar").hidden = !g;
  error("eGasto");
  $("dGasto").showModal();
  if (!g) $("monto").focus();
}

$("fGasto").onsubmit = e => {
  e.preventDefault();
  const monto = aNumero($("monto").value);
  if (error("eGasto", !monto ? "Escribe cuánto fue." : !cajon ? "Elige un cajón." : "")) return;
  const hoy = new Date(), esHoy = mesDe(ver) === mesDe(hoy);
  const g = editando || { id: nuevoId(), fecha: esHoy ? diaDe(hoy) : mesDe(ver) + "-01", fijo: null };
  Object.assign(g, { monto, cajon, nota: $("nota").value.trim() });
  if (esHoy) {
    const f = datos.fijos.find(x => x.id === g.fijo);
    if (!$("repite").checked) { datos.fijos = datos.fijos.filter(x => x !== f); g.fijo = null; }
    else if (f) Object.assign(f, { monto, cajon, nota: g.nota });
    else { g.fijo = nuevoId(); datos.fijos.push({ id: g.fijo, monto, cajon, nota: g.nota }); }
  }
  if (!editando) datos.gastos.push(g);
  $("dGasto").close(); guardar(); pintar();
};
$("borrar").onclick = () => {
  const g = editando, repite = g.fijo && mesDe(ver) === mesDe(new Date()) && datos.fijos.some(f => f.id === g.fijo);
  mensaje(repite ? "¿Borrar este gasto? Tampoco volverá a aparecer los próximos meses." : "¿Borrar este gasto?", "Sí, borrar", () => {
    datos.gastos = datos.gastos.filter(x => x !== g);
    if (repite) datos.fijos = datos.fijos.filter(f => f.id !== g.fijo);
    $("dGasto").close(); guardar(); pintar();
  });
};

$("btnIngreso").onclick = () => { const v = datos.ingresos[mesDe(ver)]; $("ingreso").value = v ? numero(v) : ""; $("iLugar").value = datos.lugar; sugerir(); $("dIngreso").showModal(); };
$("fIngreso").onsubmit = e => { e.preventDefault(); datos.ingresos[mesDe(ver)] = aNumero($("ingreso").value); datos.lugar = $("iLugar").value.trim(); $("dIngreso").close(); guardar(); pintar(); };
$("antes").onclick = () => { ver.setMonth(ver.getMonth() - 1); pintar(); };
$("despues").onclick = () => { ver.setMonth(ver.getMonth() + 1); pintar(); };

/* ---------- Bienvenida ---------- */
function filaFijo(nombre) {
  const n = h("input", { type: "text", value: nombre, maxLength: 60, autocomplete: "off", ariaLabel: "Nombre del gasto", placeholder: "¿Qué es?" });
  const m = h("input", { type: "text", className: "plata", autocomplete: "off", ariaLabel: "Cuánto pagas de " + (nombre || "este gasto"), placeholder: "0" });
  prepararPlata(m); $("holaFijos").append(h("div", { className: "par" }, n, m)); teclados();
}
["Arriendo", "Servicios", "Internet", "Celular"].forEach(filaFijo);
$("holaOtro").onclick = () => { filaFijo(""); $("holaFijos").lastChild.firstChild.focus(); };
$("holaMoneda").onchange = e => { datos.moneda = e.target.value; for (const i of $("fHola").querySelectorAll(".plata")) i.value = ""; teclados(); sugerir(); };
const ANIMOS = [
  ["Se me va y no sé en qué", "Te entiendo, le pasa a mucha gente. Vamos a descubrirlo."],
  ["Me alcanza justo", "Te entiendo, eso cansa. Vamos a cuidar cada peso."],
  ["Quiero ahorrar para algo", "¡Qué emoción! Vamos a hacerle espacio a ese sueño."],
  ["Voy bien, solo quiero orden", "¡Qué bien! Vamos a ponerlo todo en su lugar."]
];
const PASOS = ["hola0", "holaS", "hola1", "hola2"];
let paso = 0;
function pasoHola(n) {
  paso = n;
  PASOS.forEach((id, i) => $(id).hidden = i !== n);
  datos.nombre = $("holaNombre").value.trim();
  $("holaTitulo").textContent = (datos.nombre ? "Mucho gusto, " + datos.nombre + ". " : "Mucho gusto. ") + "¿Cómo vas con tu plata?";
  $("dHola").scrollTop = 0;
}
for (const [t, r] of ANIMOS) $("holaAnimo").append(h("button", { type: "button", className: "op", onclick: () => { $("holaRespuesta").textContent = r; pasoHola(2); } }, t));
$("holaListo").onclick = $("holaVolver").onclick = () => pasoHola(1);
$("holaAtras0").onclick = () => pasoHola(0);
$("holaAtras").onclick = () => pasoHola(2);
$("holaSigue").onclick = () => pasoHola(3);
$("saltar").onclick = () => $("dHola").close();
$("dHola").onclose = () => { datos.listo = true; guardar(); pintar(); };
$("fHola").onsubmit = e => {
  e.preventDefault();
  if (paso !== 3) { if (paso !== 1) pasoHola(paso + 1); return; }
  const mes = mesDe(new Date()), ing = aNumero($("holaIngreso").value);
  if (ing) datos.ingresos[mes] = ing;
  datos.lugar = $("holaLugar").value.trim();
  for (const f of $("holaFijos").children) {
    const monto = aNumero(f.lastChild.value);
    if (!monto) continue;
    const x = { id: nuevoId(), monto, cajon: "fijos", nota: f.firstChild.value.trim() };
    datos.fijos.push(x);
    datos.gastos.push({ ...x, id: nuevoId(), fecha: mes + "-01", fijo: x.id });
  }
  $("dHola").close();
};

/* ---------- Mis sueños ---------- */
let meta = null, foto = null, dibujo = null;
const llevas = m => sumar(m.abonos);
const esteMes = m => sumar(m.abonos.filter(a => a.fecha.startsWith(mesDe(new Date()))));
// Lo que faltaba al empezar el mes, repartido entre este mes y el mes de la meta.
const cuota = m => Math.max(0, m.valor - llevas(m) + esteMes(m)) / Math.max(1, mesesEntre(mesDe(new Date()), m.fecha) + 1);
// Lo que todavía falta apartar este mes. Los sueños con la fecha vencida no cuentan hasta que la cambien.
const porApartar = m => m.fecha < mesDe(new Date()) ? 0 : Math.max(0, Math.min(cuota(m) - esteMes(m), m.valor - llevas(m)));

function pintarMetas() {
  $("dMetas").textContent = decirMetas();
  $("resumenMetas").hidden = !datos.metas.length;
  $("totalMetas").textContent = plata(sumar(datos.metas.map(m => ({ monto: llevas(m) }))));
  $("alMes").textContent = plata(sumar(datos.metas.map(m => ({ monto: cuota(m) }))));
  pintarLugares();
  if (!datos.metas.length) return $("tablero").replaceChildren(h("p", { className: "vacio", style: "grid-column:1/-1" }, "Aquí va tu tablero. ¿Qué quieres lograr en 2027? Agrega tu primer sueño con el botón de abajo."));
  $("tablero").replaceChildren(...[...datos.metas].sort((a, b) => a.fecha.localeCompare(b.fecha)).map(m => {
    const pct = Math.min(100, Math.floor(llevas(m) / m.valor * 100 + 1e-9)), listo = llevas(m) >= m.valor - 1e-6;
    const cara = c => m.foto ? h("img", { src: m.foto, alt: "", className: c }) : h("div", { className: c, ariaHidden: "true" }, m.dibujo);
    const color = cara("color"); color.style.clipPath = `inset(${100 - pct}% 0 0 0)`;
    return h("button", { className: "meta" + (listo ? " lista" : ""), onclick: () => abrirAbono(m) },
      h("div", { className: "foto" }, cara("gris"), color, h("b", {}, pct + "%")),
      h("div", { className: "txt" }, h("b", {}, m.nombre), plata(llevas(m)) + " de " + plata(m.valor), h("br"),
        listo ? "¡Lo lograste!" : m.fecha < mesDe(new Date()) ? "Se pasó la fecha. Tócalo y cámbiala." : "Aparta " + plata(cuota(m)) + " al mes hasta " + mesTexto(m.fecha)));
  }));
}

function pintarLugares() {
  const grupos = [];
  for (const m of datos.metas) {
    if (!llevas(m)) continue;
    const g = grupos.find(x => igual(x.lugar, m.lugar));
    g ? g.metas.push(m) : grupos.push({ lugar: m.lugar, metas: [m] });
  }
  const total = g => sumar(g.metas.flatMap(m => m.abonos));
  $("vLugares").hidden = !grupos.length;
  $("lugares").replaceChildren(...grupos.sort((a, b) => total(b) - total(a)).map(g => h("div", { className: "cajon" },
    h("div", { className: "fila" }, h("b", {}, g.lugar || "Sin anotar"), h("b", {}, plata(total(g)))),
    ...g.metas.map(m => h("p", { className: "fila" }, h("span", {}, m.nombre + (m.bolsillo ? " (bolsillo " + m.bolsillo + ")" : "")), h("span", {}, plata(llevas(m))))),
    g.lugar ? null : h("p", {}, "Toca el sueño y luego \"Cambiar este sueño\" para anotar dónde está."))));
}

const marcarDibujo = d => { dibujo = d; for (const b of $("dibujos").children) b.setAttribute("aria-pressed", !foto && b.textContent === d); $("fotoLista").hidden = !foto; };
for (const d of DIBUJOS) $("dibujos").append(h("button", { type: "button", className: "chip dibujo", ariaLabel: "Dibujo " + d, onclick: () => { foto = null; marcarDibujo(d); } }, d));

function abrirMeta(m) {
  meta = m || null; foto = m?.foto || null;
  $("tMeta").textContent = m ? "Cambiar este sueño" : "Nuevo sueño";
  $("mNombre").value = m?.nombre || ""; $("mValor").value = m ? numero(m.valor) : "";
  $("mFecha").min = mesDe(new Date());
  $("mFecha").value = m?.fecha || "2027-12";
  $("mLugar").value = m?.lugar || ""; $("mBolsillo").value = m?.bolsillo || ""; sugerir();
  marcarDibujo(m?.dibujo || DIBUJOS[0]); $("borrarMeta").hidden = !m; error("eMeta");
  $("dMeta").showModal();
}
$("mFoto").onchange = async e => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  const url = URL.createObjectURL(f);
  try {
    const img = new Image(); img.src = url; await img.decode();
    // Recorta al centro y achica, para que no llene el celular.
    const l = Math.min(img.naturalWidth, img.naturalHeight), c = h("canvas", { width: 480, height: 480 });
    c.getContext("2d").drawImage(img, (img.naturalWidth - l) / 2, (img.naturalHeight - l) / 2, l, l, 0, 0, 480, 480);
    foto = c.toDataURL("image/jpeg", .72); marcarDibujo(dibujo);
  } catch { mensaje("No pude abrir esa foto. Prueba con otra."); }
  URL.revokeObjectURL(url);
};
$("fMeta").onsubmit = e => {
  e.preventDefault();
  const nombre = $("mNombre").value.trim(), valor = aNumero($("mValor").value), fecha = $("mFecha").value.trim();
  if (error("eMeta", !nombre ? "Escribe qué quieres lograr." : !valor ? "Escribe cuánto cuesta." : !MES.test(fecha) ? "Elige el mes. Si lo escribes, así: 2027-06." : fecha < mesDe(new Date()) ? "Elige un mes que no haya pasado." : "")) return;
  const antes = datos.metas;
  const m = { ...(meta || { id: nuevoId(), abonos: [] }), nombre, valor, fecha, dibujo, foto, lugar: $("mLugar").value.trim(), bolsillo: $("mBolsillo").value.trim() };
  datos.metas = meta ? antes.map(x => x === meta ? m : x) : [...antes, m];
  if (!guardar()) { datos.metas = antes; return; }
  $("dMeta").close(); pintar();
};
$("borrarMeta").onclick = () => mensaje("¿Borrar este sueño y lo que anotaste en él?", "Sí, borrar", () => { datos.metas = datos.metas.filter(m => m !== meta); $("dMeta").close(); guardar(); pintar(); });

function abrirAbono(m) {
  meta = m;
  const falta = Math.max(0, m.valor - llevas(m));
  $("tAbono").textContent = m.nombre;
  $("pAbono").textContent = falta ? "Te faltan " + plata(falta) + ". " + (m.lugar ? "Guárdalo en: " + dondeEsta(m) + ". " : "") + "Lo que apartes se resta de lo que te queda en el mes." : "¡Ya juntaste todo!";
  $("abono").value = falta ? numero(Math.min(porApartar(m) || cuota(m), falta)) : "";
  error("eAbono");
  $("listaAbonos").replaceChildren(...(m.abonos.length ? [h("span", { className: "t" }, "Lo que has apartado (toca para borrar)")] : []),
    ...[...m.abonos].reverse().map(a => h("button", { type: "button", className: "gasto", onclick: () => mensaje("¿Borrar este ahorro de " + plata(a.monto) + "?", "Sí, borrar", () => { m.abonos = m.abonos.filter(x => x !== a); guardar(); pintar(); $("dAbono").close(); }) },
      h("span", {}, a.fecha.split("-").reverse().join("/")), h("b", {}, plata(a.monto)))));
  $("dAbono").showModal();
}
$("fAbono").onsubmit = e => {
  e.preventDefault();
  const monto = aNumero($("abono").value);
  if (error("eAbono", monto ? "" : "Escribe cuánto vas a apartar.")) return;
  const antes = llevas(meta) >= meta.valor - 1e-6;
  meta.abonos.push({ id: nuevoId(), monto, fecha: diaDe(new Date()) });
  $("dAbono").close();
  if (guardar() && !antes && llevas(meta) >= meta.valor - 1e-6) mensaje("¡Lo lograste! Juntaste todo para \"" + meta.nombre + "\". ¡Qué orgullo!");
  pintar();
};
$("editarMeta").onclick = () => { $("dAbono").close(); abrirMeta(meta); };

/* ---------- Compartidos ---------- */
let editGrupo = null, comp = null, pago = null, entre = [];
const nombreDe = (g, id) => g.personas.find(p => p.id === id).nombre;

// Lo que cada quien puso menos lo que le tocaba; luego, los pagos para quedar a mano.
function deudas(g) {
  const s = new Map(g.personas.map(p => [p.id, 0]));
  for (const c of g.gastos) {
    s.set(c.pago, s.get(c.pago) + c.monto);
    for (const i of c.entre) s.set(i, s.get(i) - c.monto / c.entre.length);
  }
  const nada = .5 / 10 ** mon()[3], r = [];
  const deben = [...s].filter(x => x[1] < -nada).sort((a, b) => a[1] - b[1]), reciben = [...s].filter(x => x[1] > nada).sort((a, b) => b[1] - a[1]);
  while (deben.length && reciben.length) {
    const d = deben[0], c = reciben[0], monto = Math.min(-d[1], c[1]);
    if (monto > nada) r.push({ de: d[0], a: c[0], monto });
    d[1] += monto; c[1] -= monto;
    if (d[1] > -nada) deben.shift();
    if (c[1] < nada) reciben.shift();
  }
  return r;
}
const frase = (g, d) => nombreDe(g, d.de) + " le debe " + plata(d.monto) + " a " + nombreDe(g, d.a);

function pintarGrupos() {
  $("dGrupos").textContent = decirGrupos();
  const g = grupo();
  $("vGrupos").hidden = !!g; $("vGrupo").hidden = !g;
  if (!g) return $("grupos").replaceChildren(...(datos.grupos.length ? datos.grupos.map(x => {
    const d = deudas(x);
    return h("button", { className: "tarjeta", onclick: () => { grupoAbierto = x.id; pintar(); scrollTo(0, 0); } },
      h("b", {}, x.nombre), x.personas.map(p => p.nombre).join(", "), h("br"), !x.gastos.length ? "Sin gastos todavía" : !d.length ? "Están a mano" : d.length === 1 ? frase(x, d[0]) : "Hay " + d.length + " cuentas por saldar");
  }) : [h("p", { className: "vacio" }, "Crea un grupo con las personas con las que compartes gastos: tu pareja, tu roomie o tus amigos del viaje.")]));

  $("nombreGrupo").textContent = g.nombre;
  const ds = deudas(g);
  $("deudas").replaceChildren(...(ds.length ? ds.map(d => h("div", { className: "deuda" }, h("b", {}, frase(g, d)), h("br"),
    h("button", { onclick: () => mensaje("¿" + nombreDe(g, d.de) + " ya le pagó " + plata(d.monto) + " a " + nombreDe(g, d.a) + "?", "Sí, ya pagó", () => {
      g.gastos.push({ id: idPago(g, d), mod: Date.now(), nota: "", monto: d.monto, pago: d.de, entre: [d.a], fecha: diaDe(new Date()), saldo: true }); guardar(); pintar();
    }) }, "Ya se pagó"))) : [h("p", { className: "vacio" }, g.gastos.length ? "Están a mano. Nadie debe nada." : "Anota el primer gasto con el botón de abajo.")]));
  $("resumen").hidden = $("resumen").nextElementSibling.hidden = !g.gastos.length;
  prepararEnlace(g);
  $("listaGrupo").replaceChildren(...(g.gastos.length ? [...g.gastos].reverse().map(c => h("button", { className: "gasto", onclick: () => c.saldo ? borrarSaldo(g, c) : abrirComp(c) },
    h("span", {}, c.saldo ? nombreDe(g, c.pago) + " le pagó a " + nombreDe(g, c.entre[0]) : c.nota || "Gasto",
      h("small", {}, c.fecha.slice(8) + "/" + c.fecha.slice(5, 7) + (c.saldo ? " · deuda saldada" : " · pagó " + nombreDe(g, c.pago) + " · entre " + c.entre.length))),
    h("b", {}, plata(c.monto)))) : [h("p", {}, "Todavía nada.")]));
}
function idPago(g, d) {
  let n = 7;
  for (const l of JSON.stringify([d.de, d.a, g.gastos.map(c => c.id + c.mod).sort()])) n = (Math.imul(n, 31) + l.charCodeAt(0)) >>> 0;
  return "p" + n.toString(36) + g.gastos.length;
}
function quitarGasto(g, c) { g.gastos = g.gastos.filter(x => x !== c); g.borrados.push([c.id, Date.now()]); }
const borrarSaldo = (g, c) => mensaje("¿Borrar este pago? La deuda vuelve a aparecer.", "Sí, borrar", () => { quitarGasto(g, c); guardar(); pintar(); });
$("volver").onclick = () => { grupoAbierto = null; pintar(); };
$("editarGrupo").onclick = () => abrirGrupo(grupo());

/* ---------- Enviar y recibir cuentas ---------- */
// Las cuentas viajan dentro del enlace, después del #. Esa parte no se le envía a ningún servidor.
const CASA = location.href.split("#")[0];
const pasar = async (bytes, tubo) => new Response(new Blob([bytes]).stream().pipeThrough(tubo)).arrayBuffer();
async function empacar(g) {
  const pos = new Map(g.personas.map((p, i) => [p.id, i]));
  const corto = [1, g.id, g.nombre, g.mod, datos.moneda, g.personas.map(p => [p.id, p.nombre]), g.gastos.map(c => [c.id, c.nota, c.monto, pos.get(c.pago), c.entre.map(i => pos.get(i)), c.fecha, c.saldo ? 1 : 0, c.mod]), g.borrados];
  let b = new TextEncoder().encode(JSON.stringify(corto)), tipo = "a";
  try { b = new Uint8Array(await pasar(b, new CompressionStream("deflate-raw"))); tipo = "z"; } catch {}
  let t = ""; for (const x of b) t += String.fromCharCode(x);
  return tipo + btoa(t).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function desempacar(t) {
  try {
    if (t.length > 60000) return null;
    let b = Uint8Array.from(atob(t.slice(1).replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    if (t[0] === "z") b = new Uint8Array(await pasar(b, new DecompressionStream("deflate-raw")));
    if (b.length > 2e6) return null;
    const [v, id, nombre, mod, moneda, ps, gs, borrados] = JSON.parse(new TextDecoder().decode(b));
    if (v !== 1) return null;
    const personas = ps.map(p => ({ id: p[0], nombre: p[1] }));
    const g = limpiarGrupo({ id, nombre, mod, personas, borrados, gastos: gs.map(c => ({ id: c[0], nota: c[1], monto: c[2], pago: personas[c[3]]?.id, entre: c[4].map(i => personas[i]?.id), fecha: c[5], saldo: c[6], mod: c[7] })) });
    return g && { g, moneda: Object.hasOwn(MONEDAS, moneda) ? moneda : datos.moneda };
  } catch { return null; }
}
let enlace = "", turno = 0;
async function prepararEnlace(g) { const n = ++turno; enlace = ""; const t = await empacar(g); if (n === turno) enlace = CASA + "#g=" + t; }
$("resumen").onclick = async () => {
  const g = grupo(), ds = deudas(g);
  const t = g.nombre + "\n" + g.gastos.filter(c => !c.saldo).map(c => "• " + (c.nota || "Gasto") + ": " + plata(c.monto) + " (pagó " + nombreDe(g, c.pago) + ")").join("\n") + "\n\n" + (ds.length ? ds.map(d => frase(g, d)).join("\n") : "Estamos a mano.") + (enlace ? "\n\nMira las cuentas en Monedín:\n" + enlace : "");
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(t); mensaje("Copiado. Ahora pégalo en WhatsApp."); } catch { mensaje("No pude copiarlo en este celular."); }
};

// Junta dos versiones del mismo grupo: de cada gasto queda la más nueva, y lo borrado no vuelve.
function juntar(mio, suyo) {
  const nuevo = suyo.mod > mio.mod ? suyo : mio, viejo = nuevo === mio ? suyo : mio;
  const borrados = new Map(), gastos = new Map();
  for (const [id, m] of [...mio.borrados, ...suyo.borrados]) borrados.set(id, Math.max(m, borrados.get(id) || 0));
  for (const c of [...mio.gastos, ...suyo.gastos]) if (!gastos.has(c.id) || c.mod > gastos.get(c.id).mod) gastos.set(c.id, c);
  const quedan = [...gastos.values()].filter(c => !(borrados.get(c.id) >= c.mod)).sort((a, b) => a.fecha.localeCompare(b.fecha) || a.mod - b.mod);
  const usadas = new Set(quedan.flatMap(c => [c.pago, ...c.entre]));
  const personas = [...nuevo.personas, ...viejo.personas.filter(p => usadas.has(p.id) && !nuevo.personas.some(q => q.id === p.id))];
  return { ...nuevo, personas, gastos: quedan, borrados: [...borrados] };
}
async function recibir(codigo) {
  const r = await desempacar(codigo);
  if (!r) { mensaje("No pude leer esas cuentas. Pide que te las envíen otra vez."); return; }
  const mio = datos.grupos.find(x => x.id === r.g.id), g = mio ? juntar(mio, r.g) : r.g, ds = deudas(g);
  const otra = r.moneda !== datos.moneda;
  $("tRecibir").textContent = mio ? "Hay novedades en \"" + g.nombre + "\"" : "Te compartieron las cuentas de \"" + g.nombre + "\"";
  $("pRecibir").replaceChildren(h("p", {}, (n => n === 1 ? "Hay 1 gasto entre " : "Hay " + n + " gastos entre ")(g.gastos.filter(c => !c.saldo).length) + g.personas.map(p => p.nombre).join(", ") + "."),
    ...(otra ? [h("p", { className: "error" }, "Ojo: vienen en " + MONEDAS[r.moneda][0].toLowerCase() + " y tu app está en " + MONEDAS[datos.moneda][0].toLowerCase() + ". Los números no se convierten.")]
      : ds.length ? ds.map(d => h("p", { style: "font-weight:700;margin-top:8px" }, frase(g, d))) : [h("p", { style: "font-weight:700;margin-top:8px" }, "Están a mano.")]));
  $("iphoneRecibir").hidden = instalada || !esIphone;
  $("copiarRecibir").onclick = async () => { try { await navigator.clipboard.writeText(CASA + "#g=" + codigo); $("copiarRecibir").textContent = "¡Copiadas!"; } catch { mensaje("No pude copiarlas."); } };
  $("siRecibir").textContent = mio ? "Actualizar" : "Agregar";
  $("siRecibir").onclick = () => {
    datos.grupos = mio ? datos.grupos.map(x => x === mio ? g : x) : [...datos.grupos, g];
    guardar(); $("dRecibir").close(); ir("grupos"); grupoAbierto = g.id; pintar();
  };
  $("dRecibir").showModal();
}
$("traer").onclick = () => { $("tTraer").value = ""; error("eTraer"); $("dTraer").showModal(); };
$("fTraer").onsubmit = e => {
  e.preventDefault();
  const m = $("tTraer").value.match(/#g=([\w-]+)/);
  if (error("eTraer", m ? "" : "Ahí no veo el enlace de Monedín. Pega el mensaje completo.")) return;
  $("dTraer").close(); recibir(m[1]);
};
const codigoDe = () => { const m = location.hash.match(/^#g=([\w-]+)$/); if (m) history.replaceState(null, "", CASA); return m?.[1]; };
let llego = codigoDe();
addEventListener("hashchange", () => { const c = codigoDe(); if (c) { document.querySelectorAll("dialog[open]").forEach(d => d.close()); recibir(c); } });

function filaPersona(p) {
  const i = h("input", { type: "text", value: p.nombre, maxLength: 30, autocomplete: "off", ariaLabel: "Nombre de la persona", placeholder: "Nombre", style: "margin-bottom:8px" });
  i.dataset.id = p.id; $("gPersonas").append(i); return i;
}
function abrirGrupo(g) {
  editGrupo = g || null;
  $("tGrupo").textContent = g ? "Editar grupo" : "Nuevo grupo";
  $("gNombre").value = g?.nombre || "";
  $("gPersonas").replaceChildren();
  (g?.personas || [{ id: nuevoId(), nombre: datos.nombre }, { id: nuevoId(), nombre: "" }]).forEach(filaPersona);
  $("borrarGrupo").hidden = !g; error("eGrupo");
  $("dGrupo").showModal();
}
$("gOtra").onclick = () => filaPersona({ id: nuevoId(), nombre: "" }).focus();
$("fGrupo").onsubmit = e => {
  e.preventDefault();
  const nombre = $("gNombre").value.trim(), personas = [...$("gPersonas").children].map(i => ({ id: i.dataset.id, nombre: i.value.trim() })).filter(p => p.nombre);
  const usadas = new Set((editGrupo?.gastos || []).flatMap(c => [c.pago, ...c.entre])), quedan = new Set(personas.map(p => p.id));
  if (error("eGrupo", !nombre ? "Ponle un nombre al grupo." : personas.length < 2 ? "Escribe al menos dos personas."
    : new Set(personas.map(p => p.nombre.toLowerCase())).size < personas.length ? "Hay dos personas con el mismo nombre."
    : [...usadas].some(i => !quedan.has(i)) ? "No puedes quitar a alguien que ya tiene gastos anotados." : "")) return;
  if (editGrupo) Object.assign(editGrupo, { nombre, personas, mod: Date.now() });
  else { const g = { id: nuevoId(), nombre, personas, mod: Date.now(), borrados: [], gastos: [] }; datos.grupos.push(g); grupoAbierto = g.id; }
  $("dGrupo").close(); guardar(); pintar();
};
$("borrarGrupo").onclick = () => mensaje("¿Borrar este grupo y todas sus cuentas?", "Sí, borrar", () => { datos.grupos = datos.grupos.filter(g => g !== editGrupo); grupoAbierto = null; $("dGrupo").close(); guardar(); pintar(); });

function pintarComp() {
  const g = grupo();
  const fila = (activo, tocar) => g.personas.map(p => { const b = h("button", { type: "button", className: "chip", onclick: () => { tocar(p.id); pintarComp(); } }, p.nombre); b.setAttribute("aria-pressed", activo(p.id)); return b; });
  $("cPago").replaceChildren(...fila(i => i === pago, i => pago = i));
  $("cEntre").replaceChildren(...fila(i => entre.includes(i), i => entre = entre.includes(i) ? entre.filter(x => x !== i) : [...entre, i]));
}
function abrirComp(c) {
  comp = c || null;
  $("tComp").textContent = c ? "Corregir gasto compartido" : "Nuevo gasto compartido";
  $("cNota").value = c?.nota || ""; $("cMonto").value = c ? numero(c.monto) : "";
  pago = c?.pago || null; entre = c ? [...c.entre] : grupo().personas.map(p => p.id);
  $("borrarComp").hidden = !c; error("eComp"); pintarComp();
  $("dComp").showModal();
}
$("fComp").onsubmit = e => {
  e.preventDefault();
  const monto = aNumero($("cMonto").value);
  if (error("eComp", !monto ? "Escribe cuánto costó." : !pago ? "Elige quién lo pagó." : !entre.length ? "Elige entre quiénes se divide." : "")) return;
  const v = { mod: Date.now(), nota: $("cNota").value.trim(), monto, pago, entre: [...entre] };
  if (comp) Object.assign(comp, v); else grupo().gastos.push({ id: nuevoId(), ...v, fecha: diaDe(new Date()), saldo: false });
  $("dComp").close(); guardar(); pintar();
};
$("borrarComp").onclick = () => mensaje("¿Borrar este gasto?", "Sí, borrar", () => { quitarGasto(grupo(), comp); $("dComp").close(); guardar(); pintar(); });

/* ---------- Copias ---------- */
$("exportar").onclick = async () => {
  const nombre = "monedin-copia.json";
  const archivo = new File([JSON.stringify(datos)], nombre, { type: "application/json" });
  if (navigator.canShare?.({ files: [archivo] })) {
    try { await navigator.share({ files: [archivo] }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = h("a", { href: URL.createObjectURL(archivo), download: nombre }); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("importar").onchange = async e => {
  const f = e.target.files[0]; e.target.value = "";
  if (!f) return;
  let d = null;
  try { d = limpiar(JSON.parse(await f.text())); } catch {}
  if (!d) return mensaje("Ese archivo no es una copia de Monedín.");
  mensaje("Esto reemplaza lo que tienes anotado aquí. ¿Seguimos?", "Sí, seguir", () => { datos = d; datos.listo = true; dano = false; ponerAlDia(); guardar(); pintar(); });
};

document.addEventListener("visibilitychange", () => { if (!document.hidden && !document.querySelector("dialog[open]")) { ponerAlDia(); pintar(); } });
navigator.storage?.persist?.();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
ponerAlDia();
pintar();

/* ---------- Instalar en el celular ---------- */
const instalada = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const esIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
let invitacion = null; // Android deja instalar con un toque; iPhone pide hacerlo a mano.
addEventListener("beforeinstallprompt", e => { e.preventDefault(); invitacion = e; });
addEventListener("appinstalled", () => { invitacion = null; mensaje("¡Listo! Busca a Monedín en la pantalla de tu celular y entra siempre por ahí."); });
function instalar() {
  if (invitacion) { invitacion.prompt(); invitacion = null; return; }
  const ua = navigator.userAgent, iphone = esIphone;
  const enRed = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Bytedance/i.test(ua);
  const [t, pasos] = enRed ? ["Estás dentro de una red social y desde aquí no se puede instalar. Primero sal al navegador:", ["Copia el enlace con el botón de abajo.", "Abre " + (iphone ? "Safari" : "Chrome") + ".", "Pega el enlace arriba y entra."]]
    : iphone ? ["En iPhone se hace una sola vez, desde Safari:", ["Toca el menú de la página (en algunos iPhone se llama Más) y luego Compartir.", "Baja y toca Agregar a pantalla de inicio.", "Toca Agregar. ¡Listo! Entra siempre por el ícono de Monedín."]]
    : /Android/.test(ua) ? ["En Android se hace una sola vez, desde Chrome:", ["Toca los tres puntos de arriba.", "Toca Agregar a pantalla de inicio o Instalar app.", "Toca Instalar. ¡Listo! Entra siempre por el ícono de Monedín."]]
    : ["Monedín está pensada para el celular:", ["Copia el enlace con el botón de abajo.", "Mándatelo y ábrelo en tu celular."]];
  $("iTexto").textContent = t; $("iPasos").replaceChildren(...pasos.map(x => h("li", {}, x)));
  $("dInstalar").showModal();
}
$("instalar1").onclick = $("instalar2").onclick = instalar;
$("segura1").onclick = $("segura2").onclick = () => $("dSegura").showModal();
$("iCopiar").onclick = async () => { try { await navigator.clipboard.writeText(CASA); $("iCopiar").textContent = "¡Enlace copiado!"; } catch { mensaje("No pude copiarlo. Copia la dirección de arriba, en el navegador."); } };

/* ---------- Entrada animada ---------- */
// La primera vez espera a que toquen "Empezar"; después saluda un segundo y se quita sola.
const primera = !datos.listo;
$("lemas").append(...(primera ? ["Cuida tu plata. Organízala.", "Cumple tus sueños."] : ["Hola" + (datos.nombre ? ", " + datos.nombre : ""), "¡Qué bueno verte!"]).map(t => h("span", {}, t)));
$("botones").hidden = !primera;
$("empezar").textContent = instalada ? "Empezar" : "Empezar sin instalar";
$("empezar").classList.toggle("principal", instalada);
$("instalar1").hidden = $("instalar2").hidden = instalada;
if (llego && primera) { $("empezar").textContent = "Ver las cuentas que me enviaron"; $("empezar").classList.add("principal"); $("instalar1").hidden = true; }
$("inicio").classList.toggle("corto", !primera);
const inicio = $("inicio");
function entrar() {
  if (inicio.classList.contains("fuera")) return;
  inicio.classList.add("fuera");
  setTimeout(() => inicio.remove(), 400);
  if (llego) { recibir(llego); llego = null; }
  else if (primera) { $("holaMoneda").value = datos.moneda; sugerir(); $("dHola").showModal(); }
}
if (primera) $("empezar").onclick = entrar;
else { $("inicio").onclick = entrar; setTimeout(entrar, 1500); }
