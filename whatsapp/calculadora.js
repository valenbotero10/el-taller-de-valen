// Calculadora de costos de WhatsApp 2027, creada por Valentina Botero. © 2026 Todos los derechos reservados.
// Todo se calcula en el celular de la persona. No guarda ni envía nada. Los precios están en tarifas.js.
const GRATIS = 1000, TIPOS = { atencion: "Atención", avisos: "Avisos", codigos: "Códigos", promos: "Promociones" };
const CERCA = ["AR","BO","BR","CL","CR","CO","EC","SV","ES","US","GT","HT","HN","JM","MX","NI","PA","PY","PE","PR","DO","UY","VE"];
const $ = (id) => document.getElementById(id);
const campos = Object.keys(TIPOS).map($), pais = $("pais");
const miles = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const conDecimales = (n, d) => { const [e, r] = n.toFixed(d).split("."); return miles(e) + (r ? "," + r : ""); };
const pesos = (n) => "$" + conDecimales(n, 0);
const dolares = (n) => n > 0 && n < 0.01 ? "menos de US$ 0,01" : "US$ " + conDecimales(n, 2);
const numero = (c) => Number(c.value.replace(/\D/g, "")) || 0;
const costo = (t, i) => campos.reduce((s, c) => s + (c.id === "atencion" ? Math.max(0, numero(c) - GRATIS) : numero(c)) * t[c.id][i], 0);
const fila = (cuerpo, celdas) => { const tr = cuerpo.insertRow(); for (const x of celdas) tr.insertCell().textContent = x; };

for (const [titulo, cerca] of [["Latinoamérica, Estados Unidos y España", true], ["Otros países", false]]) {
  const g = document.createElement("optgroup"); g.label = titulo;
  for (const [nombre, codigo] of PAISES) if (CERCA.includes(codigo) === cerca) g.append(new Option(nombre, codigo));
  if (!cerca) g.append(new Option("Mi país no está en la lista", "otro"));
  pais.append(g);
}
pais.value = "CO";

let meses = 1;
function calcular() {
  const [nombre, codigo, mercado] = PAISES.find((p) => p[1] === pais.value) || ["ese país", "otro", "Other"];
  const usd = TARIFAS[mercado], colombia = codigo === "CO", t = colombia ? COP : usd, plata = colombia ? pesos : dolares;
  const antes = costo(t, 0), ahora = costo(t, 1), dif = ahora - antes;

  const suma = Math.sign(usd.atencion[1] - usd.atencion[0]);
  $("cambio").textContent = suma > 0 ? `En ${nombre} suben la atención, los avisos y los códigos. Las promociones siguen igual.`
    : suma < 0 ? `En ${nombre} los precios bajan desde enero. ¡Buena noticia!`
    : `En ${nombre} los precios en dólares no cambian en enero. Aquí ves cuánto pagas.`;
  $("mes").textContent = plata(ahora * meses);
  $("frase").textContent = ahora === 0 ? "Con estos mensajes no le pagas nada a Meta."
    : Math.abs(dif) < 1e-9 ? "Es lo mismo que pagabas antes de enero."
    : `Antes eran ${plata(antes * meses)}. Son ${plata(Math.abs(dif) * meses)} ${dif > 0 ? "más" : "menos"}.`;
  $("endolares").textContent = colombia && ahora > 0 ? `Si tu cuenta paga en dólares: ${dolares(costo(usd, 1) * meses)}.` : "";
  const mayor = Math.max(antes, ahora) || 1;
  for (const [id, v] of [["antes", antes], ["ahora", ahora]]) {
    $("v" + id).textContent = plata(v * meses);
    $("b" + id).style.setProperty("--v", (v / mayor) * 100 + "%");
  }
  $("precios").textContent = "";
  const uno = (n) => colombia ? "$" + conDecimales(n, 2) : "US$ " + String(n).replace(".", ",");
  for (const k in TIPOS) fila($("precios"), [TIPOS[k], uno(t[k][0]), uno(t[k][1])]);
  $("donde").textContent = `Para números de ${nombre}, en ${colombia ? "pesos colombianos" : "dólares"}.` +
    (usd.inter ? " Para este país Meta también tiene una tarifa internacional de códigos, más alta, que no está en esta cuenta." : "");
}
for (const c of campos) {
  c.addEventListener("input", () => {
    const d = c.value.replace(/\D/g, "").slice(0, 7);
    c.value = d ? miles(Number(d)) : "";
    calcular();
  });
  c.addEventListener("focus", () => c.select());
  c.addEventListener("blur", () => { if (!c.value) c.value = "0"; });
}
pais.addEventListener("change", calcular);
const periodos = document.querySelectorAll("[data-meses]");
for (const b of periodos) b.addEventListener("click", () => {
  meses = Number(b.dataset.meses);
  for (const x of periodos) x.setAttribute("aria-pressed", x === b);
  calcular();
});
$("copiar").addEventListener("click", async () => {
  const texto = [...$("carta").children].map((p) => p.textContent).join("\n");
  let ok = false;
  try { await navigator.clipboard.writeText(texto); ok = true; }
  catch { getSelection().selectAllChildren($("carta")); try { ok = document.execCommand("copy"); } catch {} }
  $("copiar").textContent = ok ? "¡Copiado! Ahora envíaselo" : "Deja presionado el mensaje y cópialo";
});
calcular();
