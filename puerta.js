// El Taller de Valen · © 2026 Valentina Botero. Todos los derechos reservados.
// Un solo formulario para todo el Taller. Se pide una vez y queda recordado en este celular.
// Aquí no se guarda ni se ve el nombre ni el correo: eso lo recibe el formulario del CRM.
(() => {
  const yo = document.currentScript, entrada = yo.dataset.entrada || "inicio";
  const poner = (k, v) => { try { localStorage.setItem("taller-" + k, v); return true; } catch { return false; } };
  const leer = (k) => { try { return localStorage.getItem("taller-" + k); } catch { return null; } };
  if (leer("registro") || !window.HTMLDialogElement) return;
  if (!poner("escogido", entrada)) return; // si el celular no deja recordar, no se encierra a nadie
  const CRM = "https://info.valentinabotero.com", ID = "bIkcE7ZbuiHwzCE9IxWj";

  const estilo = document.createElement("style");
  estilo.textContent = `#puerta{border:0;border-radius:22px;padding:22px 18px 16px;width:min(440px,94vw);max-height:94vh;margin:auto;background:#FFFDF9;color:#33241D;text-align:center;font:500 15px/1.5 system-ui,sans-serif;box-shadow:0 30px 80px rgba(40,22,12,.45)}
#puerta::backdrop{background:rgba(43,26,20,.72);backdrop-filter:blur(3px)}
#puerta h2{margin:0 0 6px;font-size:26px;line-height:1.1;color:#33241D}#puerta p{margin:0 0 12px}
#puerta iframe{display:block;width:100%;height:560px;max-height:62vh;border:0;border-radius:10px}
#puerta a{color:#96533A;font-weight:700}#puerta small{display:block;margin-top:10px;font-size:12.5px;color:#6E5A50}`;
  const v = document.createElement("dialog");
  v.id = "puerta"; v.setAttribute("aria-labelledby", "puerta-titulo");
  v.innerHTML = `<h2 id="puerta-titulo">Únete gratis a mi comunidad</h2><p>Suscríbete y usa <b>todos los recursos</b> que voy creando para ti, en tu día a día y en tu negocio.</p>
<iframe title="El Taller de Valen" id="inline-${ID}" data-layout="{'id':'INLINE'}" data-form-name="El Taller de Valen" data-layout-iframe-id="inline-${ID}" data-form-id="${ID}" data-cookie-consent="true" data-cookie-consent-provider="auto" src="${CRM}/widget/form/${ID}?entrada=${encodeURIComponent(entrada)}"></iframe>
<small>¿No te abre? <a href="https://www.instagram.com/valenbotero_oficial/" target="_blank" rel="noopener">Escríbeme en Instagram</a> y te ayudo.</small>`;
  const guion = document.createElement("script"); guion.src = CRM + "/js/form_embed.js";
  document.head.append(estilo); document.body.append(v, guion);
  v.addEventListener("cancel", (e) => e.preventDefault());
  v.addEventListener("close", () => { if (!leer("registro")) v.showModal(); });
  v.showModal();
})();
