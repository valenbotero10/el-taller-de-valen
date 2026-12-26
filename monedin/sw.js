// Monedín: aplicación creada por Valentina Botero. © 2026 Todos los derechos reservados.
// Permite abrir la app sin internet. Si cambias archivos, sube el número de versión.
const V = "mis-cuentas-13";
const ARCHIVOS = ["./", "index.html", "app.js", "manifest.webmanifest", "fonts/jakarta.woff2", "fonts/serif.woff2", "monedin.svg", "icono-180.png", "icono-192.png", "icono-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("mis-cuentas-") && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(V).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
