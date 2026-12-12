/* =========================================================
   MAISON — panel admin. Vive en una dirección secreta de maison.pe (secreto ADMIN_RUTA en Cloudflare;
   copia local en _hoja/ruta-panel.txt). maison.pe/admin ya no existe.
   Productos, colores, tallas y fotos: los mismos de la tienda (datos.js y fotos.js).
   Stock, precios, estado, pedidos, clientes y reclamos: la base de datos (API /api/admin).
   Lo que se guarda aquí se ve en la tienda en el momento.
   ========================================================= */
(() => {
"use strict";

const C = window.CONFIG, PRODUCTS = window.PRODUCTS, CATS = window.CATEGORIES, LINES = window.LINES || {}, FOTOS = window.FOTOS || {}, LOGO = window.MAISON_LOGO;
const PROD = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const money = n => (n == null ? "—" : "S/" + Number(n).toFixed(2));
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const lineName = slug => { const l = LINES[slug]; return l ? l.collab || l.name : ""; };
const catName = slug => (CATS.find(c => c.slug === slug) || {}).name || "";

/* ---------- Fechas en hora de Perú ---------- */
const TZ = "America/Lima";
const fFecha = iso => (iso ? new Date(iso).toLocaleString("es-PE", { timeZone: TZ, day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—");
const fDia = iso => (iso ? new Date(iso).toLocaleDateString("es-PE", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" }) : "—");
const diaLima = d => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d);
/* Cumpleaños del cliente ("MM-DD", sin año) → "14 de marzo" */
const MESES_LARGO = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];
const fCumple = c => (c ? `${+c.slice(3)} de ${MESES_LARGO[+c.slice(0, 2) - 1]}` : "");
/* Libro de Reclamaciones: se responde en 15 días hábiles (lunes a viernes) desde que llegó */
function venceReclamo(iso) {
  const d = new Date(diaLima(new Date(iso)) + "T12:00:00Z");
  for (let n = 0; n < 15;) { d.setUTCDate(d.getUTCDate() + 1); const w = d.getUTCDay(); if (w && w !== 6) n++; }
  return d;
}

/* ---------- Fotos (las mismas WebP de la tienda) ---------- */
const fotoKey = f => String(f).split("/").pop().replace(/\.[^.]+$/, "");
function fotoUrl(f, w = 200) {
  const m = FOTOS[fotoKey(f)]; if (!m) return "img/" + f;
  const ws = Object.keys(m.s).map(Number).sort((a, b) => a - b);
  return "img/" + m.s[ws.find(x => x >= w) || ws[ws.length - 1]];
}
function imgDe(slug, color) {
  const p = PROD[slug]; if (!p) return "";
  const c = (color && p.colors.find(x => x[0] === color)) || p.colors[0];
  return fotoUrl(c[2][0], 200);
}
const colorHex = (slug, color) => ((PROD[slug] && PROD[slug].colors.find(c => c[0] === color)) || [])[1] || "#ddd";

/* ---------- Logo MAISON (vector de marca.js) ---------- */
const [MX0, MY0, MX1, MY1] = LOGO.box.mark, [WX0, WY0, WX1, WY1] = LOGO.box.word, PAD = 24;
const VB = {
  stacked: [Math.min(MX0, WX0) - PAD, MY0 - PAD, Math.max(MX1, WX1) - Math.min(MX0, WX0) + PAD * 2, WY1 - MY0 + PAD * 2],
  word: [WX0 - PAD, WY0 - PAD, WX1 - WX0 + PAD * 2, WY1 - WY0 + PAD * 2],
};
function logoSVG(v) {
  const m = `<path class="logo-m" d="${LOGO.mark}" fill-rule="evenodd"/>`, l = LOGO.letters.map(d => `<path class="lt" d="${d}" fill-rule="evenodd"/>`).join("");
  return `<svg class="logo-svg" viewBox="${VB[v].join(" ")}" role="img" aria-label="MAISON">${v === "word" ? l : m + l}</svg>`;
}

/* ---------- Íconos ---------- */
const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  resumen: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  pedidos: svg('<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  stock: svg('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>'),
  productos: svg('<path d="M3 12V3h9l9 9-9 9-9-9Z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
  clientes: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>'),
  reclamos: svg('<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17Z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5M9 7h7M9 11h5"/>'),
  salir: svg('<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>'),
  buscar: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  check: svg('<path d="m5 12 4.5 4.5L19 7"/>'),
  x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  hist: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'),
  ref: svg('<path d="M20 12a8 8 0 1 1-2.3-5.7L20 8"/><path d="M20 3v5h-5"/>'),
  bajar: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/>'),
  print: svg('<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><path d="M7 14h10v7H7z"/>'),
  wa: svg('<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z"/>'),
  mayorista: svg('<rect x="2.5" y="13" width="8.5" height="8" rx="1"/><rect x="13" y="13" width="8.5" height="8" rx="1"/><rect x="7.75" y="3" width="8.5" height="8" rx="1"/>'),
  reparto: svg('<path d="M12 21s-6.5-5.6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.4"/>'),
  entregas: svg('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'),
  caja: svg('<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8"/><circle cx="6" cy="18.5" r="1.8"/><circle cx="18" cy="18.5" r="1.8"/>'),
  entrada: svg('<path d="M12 3v11M7.5 9.5 12 14l4.5-4.5"/><path d="M4 14v6h16v-6"/>'),
  salida: svg('<path d="M12 14V3M7.5 7.5 12 3l4.5 4.5"/><path d="M4 14v6h16v-6"/>'),
  mas: svg('<path d="M12 5v14M5 12h14"/>'),
  editar: svg('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>'),
  recompensas: svg('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>'),
  cupon: svg('<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7Z"/><path d="M15 7v2M15 11v2M15 15v2"/>'),
  menos: svg('<path d="M5 12h14"/>'),
};

/* ---------- API ---------- */
const fallo = (codigo, data = {}) => Object.assign(new Error(codigo), { codigo, data });
let YO = null;
/* La dirección secreta en la que se abrió el panel: la API del panel solo responde si se la mandan (cabecera x-panel) */
const PANEL = location.pathname.split("/").filter(Boolean)[0] || "";
async function api(ruta, { method = "GET", body } = {}) {
  let r;
  try {
    r = await fetch("/api/admin/" + ruta, {
      method, credentials: "same-origin", cache: "no-store",
      headers: { "x-maison": "1", "x-panel": PANEL, ...(body ? { "content-type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (_) { throw fallo("sin_conexion"); }
  let j = {}; try { j = await r.json(); } catch (_) {}
  if (!r.ok || j.ok === false) {
    if (r.status === 401 && YO) { YO = null; pantallaEntrar("Tu sesión terminó. Vuelve a entrar."); }
    throw fallo(j.error || "error", j);
  }
  return j;
}
const MSG = {
  datos_incorrectos: "Usuario o contraseña incorrectos.",
  bloqueado: d => `Demasiados intentos. Vuelve a intentarlo en ${plural(d.minutos || 15, "minuto", "minutos")}.`,
  demasiados_intentos: "Demasiados intentos. Espera unos minutos.",
  enlace_vencido: "Este enlace ya se usó o venció. Pide uno nuevo.",
  usuario_invalido: "El usuario debe tener de 3 a 30 letras minúsculas o números (también punto o guion bajo).",
  clave_corta: "La contraseña debe tener al menos 10 caracteres.",
  clave_con_usuario: "La contraseña no puede contener tu usuario.",
  usuario_existe: "Ese usuario ya existe. Elige otro.",
  ya_procesado: "Este pedido ya fue procesado.",
  solo_cancelados: "Solo se pueden eliminar pedidos cancelados.",
  solo_confirmados: "Solo los pedidos confirmados se pueden marcar como entregados.",
  hora_invalida: "Escribe todas las horas completas (hora y minutos).",
  dias_invalidos: "Los días de Shalom (a Nuevo Chimbote y a provincia) van de 1 a 10.",
  semana_invalida: "Marca al menos un día en cada lista de días.",
  reparto_invalido: "En el reparto, «desde» tiene que ser antes que «hasta».",
  cierre_invalido: "La hora de compra para hoy tiene que ser antes del cierre.",
  franjas_invalidas: "Los horarios del cliente tienen que caber justos en el reparto y tener bloques enteros (por ejemplo, de 8 a. m. a 8 p. m. en horarios de 240 minutos = 3 horarios).",
  ezzeta_invalido: "El orden tiene que ser: corte de EZZETA, luego entrega a Shalom y luego salida de Shalom.",
  llegada_invalida: "En la llegada a Nuevo Chimbote, «desde» tiene que ser antes que «hasta».",
  reglas_invalidas: "Revisa las reglas de entrega.",
  fecha_invalida: "Elige una fecha válida.",
  falta_nombre: "Escribe el nombre del feriado o cierre.",
  sin_cupo: "Ese bloque o día ya no tiene cupo. Elige otro.",
  estado_invalido: "Ese paso ya no corresponde: vuelve a cargar el pedido.",
  estado_cambio: "Otra persona cambió el paso de este pedido al mismo tiempo. Vuelve a cargar.",
  falta_recibio: "Escribe quién recibió el pedido.",
  solo_domicilio: "Solo los pedidos a domicilio se reprograman con día y bloque.",
  ya_entregado: "Ese pedido ya se entregó.",
  falta_motivo_reprograma: "Escribe el motivo de la reprogramación.",
  sin_reprogramacion: "Ese pedido no tiene una reprogramación por confirmar.",
  sin_cuenta: "Este pedido no tiene cuenta: súmale los puntos en Clientes cuando la cree.",
  no_entregado: "El reto se suma cuando el pedido ya está entregado.",
  sin_cambios: "No hay pedidos para reprogramar.",
  bloque_pasado: "Ese bloque ya pasó o no da tiempo de preparación. Elige otro.",
  bloque_invalido: "Ese bloque no está en la jornada de reparto.",
  reserva_invalida: "Elige un día y un bloque válidos.",
  cupos_invalidos: "Revisa los cupos: por día de 0 a 200, por bloque de 1 a 100, bloques de 15 a 240 minutos y preparación de 0 a 480 minutos.",
  bloques_invalidos: "Los bloques tienen que caber justos en el horario de reparto (por ejemplo, de 4 a 8 p. m. en bloques de 60 o 120 minutos).",
  cupos_bajo_reservas: d => `Ese día ya tiene ${d.reservas} ${d.reservas === 1 ? "reserva" : "reservas"}: el cupo no puede ser menor. Mueve o quita reservas primero.`,
  bloque_con_reservas: d => `Ese bloque tiene ${d.reservas} ${d.reservas === 1 ? "reserva" : "reservas"}: muévelas antes de cerrarlo.`,
  sin_conexion: "No hay conexión. Revisa tu internet.",
  precio_invalido: "Revisa el precio.",
  precio_antes_invalido: "El precio normal debe ser mayor que el precio final.",
  falta_respuesta: "Escribe la respuesta antes de guardar.",
  sin_stock: "No hay stock virtual suficiente.",
  sin_stock_fisico: "No hay suficiente en tu almacén.",
  falta_origen: "Elige de dónde sale la mercadería.",
  costo_invalido: "Revisa el costo.",
  precio_mayor_invalido: "Revisa el precio mayorista.",
  motivo_invalido: "Elige el motivo de la salida.",
  sin_prendas: "Agrega al menos una prenda con su cantidad.",
  tipo_invalido: "No se pudo registrar el movimiento.",
  prenda_no_existe: "Una de las prendas ya no está en la tienda. Recarga la página.",
  stock_invalido: "Revisa las cantidades.",
  datos_invalidos: "Revisa los datos.",
  descuento_invalido: "El descuento no puede ser mayor que el subtotal.",
  envio_invalido: "Revisa el monto del envío.",
  puntos_insuficientes: "No le alcanzan los puntos: nadie puede quedar en negativo.",
  falta_motivo: "Escribe el motivo del ajuste.",
  cantidad_invalida: "Revisa la cantidad de puntos.",
  cumple_invalido: "Esa fecha no existe. Revisa el día y el mes.",
  cupon_no_activo: "Ese cupón ya no está sin usar (está en un pedido, ya se usó o ya se anuló).",
  nombre_invalido: "Escribe un nombre de al menos 3 letras.",
  puntos_invalidos: "Los puntos van de 1 a 100 000.",
  valor_invalido: "Revisa el monto o el porcentaje.",
  no_existe: "Ya no existe. Recarga la página.",
  supera_tope: d => `El máximo de puntos por pedido es ${Number(d.tope || 0).toLocaleString("es-PE")} pts: una recompensa encendida no puede costar más.`,
  tope_invalido: "Escribe un número de puntos (de 1 a 100 000).",
  error: "No se pudo completar. Inténtalo de nuevo.",
};
const msg = e => { const m = MSG[e.codigo] || MSG.error; return typeof m === "function" ? m(e.data || {}) : m; };

/* ---------- Avisos y ventanas ---------- */
let toastT;
function toast(t) {
  const el = $("#toast"); if (!el) return;
  el.textContent = t; el.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 3200);
}
/* Ventana propia (nunca alert/confirm). acciones: [{ t, clase, v, antes }] → devuelve el v del botón tocado (o null)
   antes(d): se ejecuta al tocar el botón; si devuelve false la ventana sigue abierta · fijo: no se cierra al tocar afuera */
function ventana({ titulo, html, acciones = [], ancho = false, alAbrir, fijo = false }) {
  return new Promise(resolve => {
    const d = document.createElement("div");
    d.className = "dlg" + (ancho ? " dlg--ancho" : "");
    d.innerHTML = `<div class="dlg__bg"></div><div class="dlg__box" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
      <button class="dlg__x" type="button" aria-label="Cerrar">${I.x}</button><h2>${esc(titulo)}</h2><div class="dlg__body">${html}</div>
      ${acciones.length ? `<div class="dlg__acts">${acciones.map((a, i) => `<button type="button" class="btn ${a.clase || ""}" data-i="${i}">${a.t}</button>`).join("")}</div>` : ""}</div>`;
    document.body.append(d);
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    requestAnimationFrame(() => d.classList.add("open"));
    const cerrar = v => {
      d.classList.remove("open"); document.body.style.overflow = prev;
      removeEventListener("keydown", esc_); setTimeout(() => d.remove(), 300); resolve(v);
    };
    const esc_ = e => { if (e.key === "Escape") cerrar(null); };
    addEventListener("keydown", esc_);
    if (!fijo) $(".dlg__bg", d).addEventListener("click", () => cerrar(null));
    $(".dlg__x", d).addEventListener("click", () => cerrar(null));
    $$(".dlg__acts button", d).forEach(b => b.addEventListener("click", async () => {
      const a = acciones[+b.dataset.i];
      if (a.antes) { b.disabled = true; const ok = await a.antes(d); b.disabled = false; if (!ok) return; }
      cerrar(a.v === undefined ? true : a.v);
    }));
    if (alAbrir) alAbrir(d);
    setTimeout(() => ($(".dlg__acts .btn--pri, .dlg__acts .btn--bad", d) || $(".dlg__x", d)).focus(), 60);
  });
}
const confirmar = (titulo, html, ok, clase = "btn--pri") => ventana({ titulo, html, acciones: [{ t: "Volver", v: false }, { t: ok, clase, v: true }] }).then(v => v === true);
const avisar = (titulo, html) => ventana({ titulo, html, acciones: [{ t: "Entendido", clase: "btn--pri" }] });

/* =========================================================
   ACCESO
   ========================================================= */
function pantallaEntrar(aviso) {
  document.title = "Panel · MAISON";
  $("#app").innerHTML = `<div class="gate"><form class="gate__box" id="fEntrar" novalidate>
    <div class="gate__logo">${logoSVG("stacked")}</div>
    <h1>Panel MAISON</h1>
    <p class="gate__lead">Entra con tu usuario y tu contraseña</p>
    ${aviso ? `<p class="alert alert--warn">${esc(aviso)}</p>` : ""}
    <div class="f"><label for="eU">Usuario</label><input class="inp" id="eU" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
    <div class="f"><label for="eC">Contraseña</label><input class="inp" id="eC" type="password" autocomplete="current-password" required></div>
    <p class="alert alert--bad" id="eErr" hidden></p>
    <button class="btn btn--pri btn--full" id="eBtn">Entrar</button>
  </form></div>`;
  $("#eU").focus();
  $("#fEntrar").addEventListener("submit", async e => {
    e.preventDefault();
    const u = $("#eU").value.trim(), c = $("#eC").value, err = $("#eErr");
    if (!u || !c) { err.textContent = "Escribe tu usuario y tu contraseña."; err.hidden = false; return; }
    $("#eBtn").disabled = true; err.hidden = true;
    try {
      await api("entrar", { method: "POST", body: { usuario: u, clave: c } });
      YO = await api("yo"); armar();
    } catch (x) {
      err.textContent = msg(x) + (x.codigo === "datos_incorrectos" && x.data.quedan ? ` Te quedan ${plural(x.data.quedan, "intento", "intentos")}.` : "");
      err.hidden = false; $("#eBtn").disabled = false; $("#eC").select();
    }
  });
}

async function pantallaActivar(token) {
  const limpiar = () => history.replaceState(null, "", location.pathname);
  let nombre;
  try { nombre = (await api("invitacion", { method: "POST", body: { token } })).nombre; }
  catch (e) {
    limpiar();
    $("#app").innerHTML = `<div class="gate"><div class="gate__box"><div class="gate__logo">${logoSVG("stacked")}</div>
      <h1>Enlace no válido</h1><p class="gate__lead">${esc(msg(e))}</p><a class="btn btn--pri btn--full" href="${esc(location.pathname)}">Ir a entrar</a></div></div>`;
    return;
  }
  $("#app").innerHTML = `<div class="gate"><form class="gate__box" id="fAct" novalidate>
    <div class="gate__logo">${logoSVG("stacked")}</div>
    <h1>Crea tu acceso</h1>
    <p class="gate__lead">Panel de MAISON</p>
    <div class="f"><label for="aN">Tu nombre</label><input class="inp" id="aN" autocomplete="name" maxlength="60" value="${esc(nombre)}"></div>
    <div class="f"><label for="aU">Usuario</label><input class="inp" id="aU" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="ej. daniel"></div>
    <div class="f"><label for="aC">Contraseña</label><input class="inp" id="aC" type="password" autocomplete="new-password" placeholder="Mínimo 10 caracteres"></div>
    <div class="f"><label for="aC2">Repite la contraseña</label><input class="inp" id="aC2" type="password" autocomplete="new-password"></div>
    <p class="alert alert--bad" id="aErr" hidden></p>
    <button class="btn btn--pri btn--full" id="aBtn">Crear mi acceso</button>
  </form></div>`;
  $("#aN").focus(); $("#aN").select();
  $("#fAct").addEventListener("submit", async e => {
    e.preventDefault();
    const n = $("#aN").value.trim(), u = $("#aU").value.trim().toLowerCase(), c = $("#aC").value, err = $("#aErr");
    const mal = t => { err.textContent = t; err.hidden = false; };
    if (n.length < 2) return mal("Escribe tu nombre.");
    if (!/^[a-z0-9._-]{3,30}$/.test(u)) return mal(MSG.usuario_invalido);
    if (c.length < 10) return mal(MSG.clave_corta);
    if (c !== $("#aC2").value) return mal("Las contraseñas no coinciden.");
    $("#aBtn").disabled = true; err.hidden = true;
    try {
      await api("activar", { method: "POST", body: { token, nombre: n, usuario: u, clave: c } });
      limpiar(); YO = await api("yo"); armar(); toast(`Listo, ${n.split(" ")[0]}. Tu acceso quedó creado.`);
    } catch (x) { mal(msg(x)); $("#aBtn").disabled = false; }
  });
}

/* =========================================================
   ESTRUCTURA Y NAVEGACIÓN
   ========================================================= */
const SECCIONES = [["resumen", "Resumen"], ["pedidos", "Pedidos"], ["reparto", "Reparto"], ["entregas", "Entregas"], ["mayorista", "Mayorista"], ["stock", "Stock"], ["productos", "Productos"], ["clientes", "Clientes"], ["recompensas", "Recompensas"], ["reclamos", "Reclamos"]];
let actual = "", sucio = null, badgeT;
function armar() {
  actual = "";
  $("#app").innerHTML = `<div class="shell">
    <aside class="side">
      <a class="side__logo" href="#resumen">${logoSVG("word")}<small>Panel</small></a>
      <nav class="nav">${SECCIONES.map(([k, t]) => `<a href="#${k}" data-k="${k}">${I[k]}<span>${t}</span><b class="badge" data-badge="${k}" hidden></b></a>`).join("")}</nav>
      <div class="side__user"><b>${esc(YO.nombre)}</b><button type="button" id="salir">${I.salir}<span>Salir</span></button></div>
    </aside>
    <main class="main" id="main"></main>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`;
  $("#salir").addEventListener("click", async () => {
    if (sucio && sucio() && !(await confirmar("Tienes cambios sin guardar", "<p>Si sales ahora, se pierden los cambios que no guardaste.</p>", "Salir sin guardar", "btn--bad"))) return;
    try { await api("salir", { method: "POST" }); } catch (_) {}
    YO = null; sucio = null; pantallaEntrar();
  });
  clearInterval(badgeT); badgeT = setInterval(badges, 90000);
  ir();
}
async function ir() {
  if (!YO || !$("#main")) return;
  const k = location.hash.slice(1), v = VISTAS[k] ? k : "resumen";
  if (v === actual) return;
  if (sucio && sucio()) {
    if (!(await confirmar("Tienes cambios sin guardar", "<p>Si sales ahora, se pierden los cambios que no guardaste.</p>", "Salir sin guardar", "btn--bad"))) {
      history.replaceState(null, "", "#" + actual); return;
    }
  }
  sucio = null; actual = v;
  document.title = `${SECCIONES.find(s => s[0] === v)[1]} · Panel MAISON`;
  $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.k === v));
  const m = $("#main");
  m.innerHTML = `<div class="loading">Cargando…</div>`; scrollTo(0, 0);
  try { await VISTAS[v](m); } catch (e) { if (YO && actual === v) m.innerHTML = `<div class="empty"><b>No se pudo cargar</b>${esc(msg(e))}</div>`; }
  badges();
}
addEventListener("hashchange", ir);
addEventListener("beforeunload", e => { if (sucio && sucio()) { e.preventDefault(); e.returnValue = ""; } });
async function badges() {
  if (!YO) return;
  try {
    const r = await api("resumen");
    const set = (k, n) => { const b = $(`[data-badge="${k}"]`); if (b) { b.textContent = n; b.hidden = !n; } };
    set("pedidos", r.pendientes.n); set("reclamos", r.reclamos);
  } catch (_) {}
}

/* =========================================================
   RESUMEN
   ========================================================= */
async function vResumen(m) {
  const r = await api("resumen");
  const kpi = (t, v, sub, href, tono) => `<${href ? `a href="${href}"` : "div"} class="kpi${tono ? " kpi--" + tono : ""}"><span>${t}</span><b>${v}</b>${sub ? `<em>${sub}</em>` : ""}</${href ? "a" : "div"}>`;
  const rank = (lista, fn) => lista.length
    ? `<ul class="rank">${lista.map(x => `<li><img src="${imgDe(x.slug, x.color)}" alt="" loading="lazy"><div><b>${esc(x.nombre)}</b>${x.color ? `<span>${esc(x.color)} · Talla ${esc(x.talla)}</span>` : ""}</div><strong>${fn(x)}</strong></li>`).join("")}</ul>`
    : `<p class="empty" style="padding:24px 0">Todavía no hay datos</p>`;
  const pctCarga = r.stock.tallas ? Math.round((r.stock.cargadas / r.stock.tallas) * 100) : 0;
  // Ganancia del mes (sobre el precio de venta): solo cuenta las ventas cuyas prendas tienen costo
  const gan = g => {
    const ganancia = g.ventas_con_costo - g.costo, pct = g.ventas_con_costo ? Math.round((ganancia / g.ventas_con_costo) * 100) : null;
    return { valor: money(ganancia), sub: !g.n ? "Sin ventas este mes" : `Margen ${pct == null ? "—" : pct + "%"} · ${plural(g.n, "venta", "ventas")}${g.sin_costo ? ` · ${g.sin_costo} sin costo` : ""}`, tono: ganancia < 0 ? "bad" : "" };
  };
  const gMin = gan(r.ganancia.minorista), gMay = gan(r.ganancia.mayorista);
  m.innerHTML = `
    <header class="top"><div><h1>Resumen</h1><p class="top__sub">${new Date().toLocaleDateString("es-PE", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" })}</p></div></header>
    <section class="kpis">
      ${kpi("Ventas de hoy", money(r.ventas.hoy.monto), plural(r.ventas.hoy.n, "pedido", "pedidos"))}
      ${kpi("Últimos 7 días", money(r.ventas.semana.monto), plural(r.ventas.semana.n, "pedido", "pedidos"))}
      ${kpi("Este mes", money(r.ventas.mes.monto), plural(r.ventas.mes.n, "pedido", "pedidos"))}
      ${kpi("Pedidos por confirmar", r.pendientes.n, r.pendientes.n ? money(r.pendientes.monto) : "", "#pedidos", r.pendientes.n ? "warn" : "")}
      ${kpi("Reclamos por responder", r.reclamos, "", "#reclamos", r.reclamos ? "bad" : "")}
      ${kpi("Clientes con cuenta", r.clientes.n, r.clientes.n ? `${r.clientes.promos} aceptan promociones` : "", "#clientes")}
    </section>
    <section class="kpis">
      ${kpi("Ganancia minorista del mes", gMin.valor, gMin.sub, "#pedidos", gMin.tono)}
      ${kpi("Ganancia mayorista del mes", gMay.valor, gMay.sub, "#mayorista", gMay.tono)}
      ${kpi("Inventario en tu almacén", money(r.fisico.valor), `${plural(r.fisico.unidades, "unidad", "unidades")} a precio de costo${r.fisico.sin_costo ? ` · ${r.fisico.sin_costo} sin costo` : ""}`, "#stock")}
    </section>
    <section class="card ventas" id="vCard">
      <div class="ventas__cal"><div class="cal" id="vCal"></div><div class="atajos" id="vAtajos"></div></div>
      <div class="ventas__dat"><div class="ventas__head" id="vHead"></div><div class="chart" id="vChart"></div></div>
    </section>
    <div class="grid3" style="margin-bottom:18px">
      <section class="card"><h2>Lo más vendido en 30 días</h2>${rank(r.vendidos, x => plural(x.n, "unidad", "unidades"))}</section>
      <section class="card"><h2>Lo más consultado en 30 días</h2>${rank(r.consultados, x => plural(x.n, "unidad", "unidades"))}</section>
      <section class="card"><h2>Stock virtual bajo</h2>${rank(r.bajo, x => `<span class="pill ${x.stock ? "pill--pendiente" : "pill--bad"}">${x.stock ? `Quedan ${x.stock}` : "Agotado"}</span>`)}</section>
    </div>
    <section class="card"><h2>Stock virtual cargado</h2><div class="meter"><i style="width:${pctCarga}%"></i></div>
      <div class="cargado"><p><b>${r.stock.cargadas}</b> de ${r.stock.tallas} tallas · <b>${r.stock.unidades}</b> unidades en la tienda</p><a class="btn btn--pri" href="#stock">${I.stock}Cargar stock</a></div>
    </section>`;
  ventasRango();
}

/* ---------- Ventas por rango de fechas: calendario + gráfica ----------
   Un clic marca el inicio y otro clic el fin (o se arrastra de un día a otro). Fechas en hora de Perú, como "AAAA-MM-DD". */
const fD = s => new Date(s + "T12:00:00Z");
const sumarDias = (s, n) => { const d = fD(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const entreDias = (a, b) => Math.round((fD(b) - fD(a)) / 86400e3);
const fCorta = (s, o = {}) => fD(s).toLocaleDateString("es-PE", { timeZone: "UTC", day: "numeric", month: "short", ...o }).replace(".", "");
const finMes = ym => sumarDias(sumarDias(ym + "-01", 32).slice(0, 7) + "-01", -1);
const VR = { desde: null, hasta: null, mes: null, atajo: "14" }; // se recuerda al cambiar de sección
const conVenta = new Map(); // "AAAA-MM" → Set de días con ventas (puntitos del calendario)
function atajosVentas(hoy) {
  const mes = hoy.slice(0, 7), pasado = sumarDias(mes + "-01", -1).slice(0, 7);
  return [["7", "7 días", sumarDias(hoy, -6), hoy], ["14", "14 días", sumarDias(hoy, -13), hoy], ["30", "30 días", sumarDias(hoy, -29), hoy],
    ["mes", "Este mes", mes + "-01", hoy], ["pasado", "Mes pasado", pasado + "-01", finMes(pasado)]];
}
function ventasRango() {
  const cal = $("#vCal"); if (!cal) return;
  const hoy = diaLima(new Date()), ATAJOS = atajosVentas(hoy);
  if (!VR.desde) { const a = ATAJOS.find(x => x[0] === VR.atajo) || ATAJOS[1]; VR.desde = a[2]; VR.hasta = a[3]; }
  if (!VR.mes) VR.mes = VR.hasta.slice(0, 7);
  let ancla = null, sobre = null, arrastrando = false, pide = 0;

  const pintarAtajos = () => {
    $("#vAtajos").innerHTML = ATAJOS.map(([k, t, a, b]) => `<button type="button" data-a="${k}" class="${VR.desde === a && VR.hasta === b ? "on" : ""}">${t}</button>`).join("");
  };
  // Calendario del mes visible
  const pintarMes = () => {
    const ym = VR.mes, ini = ym + "-01", fin = finMes(ym), hueco = (fD(ini).getUTCDay() + 6) % 7, marcas = conVenta.get(ym);
    const titulo = fD(ini).toLocaleDateString("es-PE", { timeZone: "UTC", month: "long", year: "numeric" });
    let dias = "";
    for (let s = ini; s <= fin; s = sumarDias(s, 1))
      dias += `<button type="button" class="cal__d${s === hoy ? " hoy" : ""}${marcas && marcas.has(s) ? " con" : ""}" data-d="${s}"${s > hoy ? " disabled" : ""} aria-label="${fCorta(s, { year: "numeric" })}"><span>${+s.slice(8)}</span></button>`;
    cal.innerHTML = `<div class="cal__head"><button type="button" class="cal__nav" data-m="-1" aria-label="Mes anterior">${svg('<path d="m15 6-6 6 6 6"/>')}</button>
      <b>${titulo}</b><button type="button" class="cal__nav" data-m="1" aria-label="Mes siguiente"${ym >= hoy.slice(0, 7) ? " disabled" : ""}>${svg('<path d="m9 6 6 6-6 6"/>')}</button></div>
      <div class="cal__grid">${["L", "M", "M", "J", "V", "S", "D"].map(d => `<span class="cal__dow">${d}</span>`).join("")}${'<i></i>'.repeat(hueco)}${dias}</div>
      <p class="cal__ayuda" id="vAyuda"></p>`;
    pintarRango();
    if (!marcas) puntitos(ym);
  };
  // Marca el rango elegido (o el que se está eligiendo) sin redibujar el mes
  const pintarRango = () => {
    const [a, b] = ancla ? [ancla, sobre || ancla].sort() : [VR.desde, VR.hasta];
    $$(".cal__d", cal).forEach(el => {
      const d = el.dataset.d;
      el.classList.toggle("ini", d === a); el.classList.toggle("fin", d === b); el.classList.toggle("en", d > a && d < b);
    });
    const ay = $("#vAyuda");
    if (ay) ay.textContent = ancla ? "Ahora elige el día final (o vuelve a tocar el mismo día para ver solo ese)." : "Toca un día de inicio y luego el día final, o arrastra de uno a otro.";
    cal.classList.toggle("eligiendo", !!ancla);
  };
  const puntitos = async ym => {
    try {
      const r = await api(`ventas?desde=${ym}-01&hasta=${finMes(ym) > hoy ? hoy : finMes(ym)}`);
      conVenta.set(ym, new Set([...r.tienda, ...r.mayor].filter(x => x.monto > 0 || x.n > 0).map(x => x.dia)));
      if (VR.mes === ym && $("#vCal") === cal) $$(".cal__d", cal).forEach(el => el.classList.toggle("con", conVenta.get(ym).has(el.dataset.d)));
    } catch (_) {}
  };
  const fijar = (a, b) => {
    [VR.desde, VR.hasta] = [a, b].sort(); ancla = sobre = null; arrastrando = false;
    VR.atajo = (ATAJOS.find(x => x[2] === VR.desde && x[3] === VR.hasta) || [""])[0];
    pintarRango(); pintarAtajos(); cargar();
  };

  // Gráfica y totales del rango
  const cargar = async () => {
    const n = ++pide, ch = $("#vChart");
    ch.classList.add("cargando");
    let r;
    try { r = await api(`ventas?desde=${VR.desde}&hasta=${VR.hasta}`); }
    catch (e) { if (n === pide) { ch.classList.remove("cargando"); toast(msg(e)); } return; }
    if (n !== pide || $("#vChart") !== ch) return;
    ch.classList.remove("cargando");
    const T = Object.fromEntries(r.tienda.map(x => [x.dia, x])), M = Object.fromEntries(r.mayor.map(x => [x.dia, x]));
    // Agrupa por día (hasta 2 meses), por semana (hasta 6 meses) o por mes
    const total = entreDias(VR.desde, VR.hasta) + 1, modo = total <= 62 ? "dia" : total <= 186 ? "semana" : "mes";
    const grupos = [];
    for (let s = VR.desde, i = 0; s <= VR.hasta; s = sumarDias(s, 1), i++) {
      const k = modo === "dia" ? s : modo === "semana" ? Math.floor(i / 7) : s.slice(0, 7);
      let g = grupos[grupos.length - 1];
      if (!g || g.k !== k) grupos.push(g = { k, desde: s, hasta: s, t: 0, tn: 0, m: 0, mn: 0 });
      g.hasta = s;
      if (T[s]) { g.t += T[s].monto; g.tn += T[s].n; }
      if (M[s]) { g.m += M[s].monto; g.mn += M[s].n; }
    }
    const sum = (f) => grupos.reduce((a, g) => a + g[f], 0), st = sum("t"), stn = sum("tn"), sm = sum("m"), smn = sum("mn");
    const rango = VR.desde === VR.hasta ? fCorta(VR.desde, { weekday: "long", year: "numeric" })
      : `${fCorta(VR.desde, VR.desde.slice(0, 4) !== VR.hasta.slice(0, 4) ? { year: "numeric" } : {})} – ${fCorta(VR.hasta, { year: "numeric" })}`;
    $("#vHead").innerHTML = `<div><span class="ventas__rango">${rango} · ${plural(total, "día", "días")}</span><b class="ventas__total">${money(st + sm)}</b></div>
      <div class="leyenda"><span><i></i>Tienda <b>${money(st)}</b> · ${plural(stn, "pedido", "pedidos")}</span><span><i class="may"></i>Mayorista <b>${money(sm)}</b> · ${plural(smn, "venta", "ventas")}</span></div>`;
    // Etiquetas: el número del día si son pocos días; si no, "3 nov" cada tantas columnas según el ancho disponible
    const corta = modo === "dia" && grupos.length <= 16, max = Math.max(1, ...grupos.map(g => g.t + g.m));
    const cada = Math.ceil(grupos.length / Math.max(3, Math.floor((ch.clientWidth || 700) / (corta ? 30 : 58))));
    const etiqueta = g => modo === "mes" ? fD(g.desde).toLocaleDateString("es-PE", { timeZone: "UTC", month: "short" }).replace(".", "")
      : corta ? String(+g.desde.slice(8)) : fCorta(g.desde);
    const titulo = g => `${g.desde === g.hasta ? fCorta(g.desde, { weekday: "short", year: "numeric" }) : `${fCorta(g.desde)} – ${fCorta(g.hasta, { year: "numeric" })}`}: ${money(g.t + g.m)}`
      + ` · Tienda ${money(g.t)} (${plural(g.tn, "pedido", "pedidos")})${g.mn ? ` · Mayorista ${money(g.m)} (${plural(g.mn, "venta", "ventas")})` : ""}`;
    ch.className = "chart" + (grupos.length > 16 ? " chart--denso" : "") + (grupos.length > 40 ? " chart--muy" : "");
    ch.style.gridTemplateColumns = `repeat(${grupos.length}, minmax(0, 1fr))`;
    ch.innerHTML = grupos.map((g, i) => { const v = g.t + g.m;
      return `<div class="chart__col${v ? "" : " cero"}" title="${esc(titulo(g))}"><em>${v ? "S/" + Math.round(v) : ""}</em>`
        + `<i style="height:${Math.max(2, (v / max) * 100)}%">${g.m ? `<u style="height:${(g.m / v) * 100}%"></u>` : ""}</i>`
        + `<span${i % cada ? ' class="oculto"' : ""}>${etiqueta(g)}</span></div>`; }).join("");
  };

  // Clic en un día: el primero marca el inicio, el segundo el fin. Arrastrar también sirve.
  cal.addEventListener("pointerdown", e => {
    const b = e.target.closest(".cal__d"); if (!b || b.disabled || e.button > 0) return;
    e.preventDefault();
    if (ancla) return fijar(ancla, b.dataset.d);
    ancla = sobre = b.dataset.d; arrastrando = true; pintarRango();
  });
  cal.addEventListener("pointerover", e => {
    const b = e.target.closest(".cal__d");
    if (ancla && b && !b.disabled && b.dataset.d !== sobre) { sobre = b.dataset.d; pintarRango(); }
  });
  const soltar = () => { if (arrastrando) { arrastrando = false; if (ancla && sobre && sobre !== ancla) fijar(ancla, sobre); } };
  const tecla = e => { if (e.key === "Escape" && ancla && $("#vCal") === cal) { ancla = sobre = null; arrastrando = false; pintarRango(); } };
  addEventListener("pointerup", soltar); addEventListener("keydown", tecla);
  // Al salir del resumen se quitan los escuchas globales
  const limpiar = () => { if ($("#vCal") !== cal) { removeEventListener("pointerup", soltar); removeEventListener("keydown", tecla); removeEventListener("hashchange", limpiar); } };
  addEventListener("hashchange", limpiar);
  // Teclado: Enter/Espacio sobre un día hace lo mismo que el clic
  cal.addEventListener("click", e => {
    const nav = e.target.closest("[data-m]");
    if (nav) { VR.mes = sumarDias(VR.mes + "-01", nav.dataset.m > 0 ? 32 : -1).slice(0, 7); pintarMes(); return; }
    const b = e.target.closest(".cal__d");
    if (b && e.detail === 0) { if (ancla) fijar(ancla, b.dataset.d); else { ancla = sobre = b.dataset.d; pintarRango(); } }
  });
  $("#vAtajos").addEventListener("click", e => {
    const b = e.target.closest("[data-a]"), a = b && ATAJOS.find(x => x[0] === b.dataset.a); if (!a) return;
    VR.mes = a[3].slice(0, 7); ancla = sobre = null; pintarMes(); fijar(a[2], a[3]);
  });
  pintarMes(); pintarAtajos(); cargar();
}

/* =========================================================
   PEDIDOS
   ========================================================= */
const ORIGEN = { carrito: "Carrito", producto: "Producto", pack: "Pack Deluxe" };
const ESTADO = { pendiente: "Pendiente", procede: "Confirmado", cancelado: "Cancelado" };
const DESDE = { almacen: "desde tu almacén", proveedor: "desde el proveedor" };
const ENTREGA = { domicilio: "Envío a domicilio", recojo: "Recojo en tienda", provincia: "Envío a provincia" };
const ped = { estado: "pendiente", q: "" };
function entregaTexto(e) {
  if (e.tipo === "domicilio") return `<b>Envío a domicilio</b><br>${esc(e.direccion || "")}${e.distrito ? `, ${esc(e.distrito)}` : ""}${e.referencia ? `<br>Referencia: ${esc(e.referencia)}` : ""}`
    + (e.horario ? `<br><span class="chip ${e.horario === "ya" ? "chip--warn" : "chip--teal"}">${e.horario === "ya" ? "⚡ Lo quiere ya" : `Eligió: ${esc(horarioPanel(e.horario))}`}</span>` : "");
  if (e.tipo === "recojo") return "<b>Recojo en tienda</b>";
  if (e.tipo === "provincia") return `<b>Envío a provincia por ${esc(C.courier)}</b><br>${esc(e.destino || "")}${e.agencia ? `<br>Agencia: ${esc(e.agencia)}` : ""}`;
  return "A coordinar por WhatsApp";
}
const waCel = cel => { const d = String(cel || "").replace(/\D/g, ""); return d.length === 9 ? "51" + d : d; };
/* Stock virtual de una prenda del pedido; si está por confirmar, cómo quedaría */
function stockCelda(v, cant, estado) {
  if (v == null) return `<span class="chip">Sin cargar</span>`;
  if (estado !== "pendiente") return v;
  if (v < cant) return `<span class="pill pill--bad">Solo hay ${v}</span>`;
  return `${v} → <b>${v - cant}</b>`;
}
/* Ganancia de un pedido confirmado: prendas (menos descuento, sin envío) frente a su costo del día */
function ganPedido(p) {
  if (p.estado !== "procede" || !p.items.length || p.items.some(i => i.costo == null)) return null;
  const venta = p.items.reduce((s, i) => s + i.precio * i.cantidad, 0) - (p.descuento || 0), costo = p.items.reduce((s, i) => s + i.costo * i.cantidad, 0);
  return { venta, costo, g: venta - costo };
}
const pctDe = (g, venta) => (venta ? Math.round((g / venta) * 100) : 0);
/* El descuento del pedido incluye el del cupón: aquí, solo la parte que no es del cupón */
const descAparte = p => r2((p.descuento || 0) - (p.cupon && p.cupon.aplicado ? p.cupon.desc || 0 : 0));
function pedidoHTML(p) {
  const c = p.cliente, g = ganPedido(p);
  return `<article class="ped ped--${p.estado}" data-cod="${p.codigo}">
    <header class="ped__head">
      <div><span class="ped__cod">${p.codigo}</span><span class="ped__fecha">${fFecha(p.fecha)}${p.editado ? ` · Editado por ${esc(p.editado_por || "—")} el ${fFecha(p.editado)}` : ""}</span></div>
      <div class="ped__tags"><span class="chip">${ORIGEN[p.origen] || p.origen}</span>${c.registrado ? `<span class="chip chip--teal">Con cuenta</span>` : ""}${p.cupon && p.cupon.aplicado ? `<span class="chip chip--teal">${I.cupon}Cupón</span>` : ""}${p.entregado ? `<span class="chip chip--teal">${I.check}Entregado</span>` : ""}<span class="pill pill--${p.estado}">${ESTADO[p.estado]}</span></div>
    </header>
    <div class="ped__body">
      <div class="ped__cli">
        <h3>Cliente</h3>
        <p><b>${esc(c.nombre || "Sin nombre")}</b>${c.email ? `<br>${esc(c.email)}` : ""}</p>
        ${c.celular ? `<p><a class="lnk" href="https://wa.me/${waCel(c.celular)}" target="_blank" rel="noopener">${I.wa}${esc(c.celular)}</a></p>` : ""}
        <h3>Entrega</h3><p>${entregaTexto(p.entrega)}</p>
      </div>
      <div class="wrap-tbl"><table class="tbl">
        <thead><tr><th>Prenda</th><th>Color</th><th>Talla</th><th class="num">Cant.</th><th class="num">Precio</th><th class="num">Virtual</th><th class="num">Físico</th></tr></thead>
        <tbody>${p.items.map(i => `<tr><td><div class="prd"><img src="${imgDe(i.slug, i.color)}" alt="" loading="lazy"><b>${esc(i.nombre)}</b></div></td><td data-l="Color">${esc(i.color)}</td><td data-l="Talla">${esc(i.talla)}</td><td class="num" data-l="Cantidad">${i.cantidad}</td><td class="num" data-l="Precio">${money(i.precio)}</td><td class="num" data-l="Virtual">${stockCelda(i.stock, i.cantidad, p.estado)}</td><td class="num" data-l="Físico">${i.fisico == null ? `<span class="chip">Sin cargar</span>` : i.fisico}</td></tr>`).join("")}</tbody>
      </table></div>
    </div>
    <footer class="ped__foot">
      ${p.cupon && !p.cupon.aplicado ? `<p class="alert alert--warn ped__aviso">${p.cupon.canje
        ? `El cliente quiso canjear sus puntos por «${esc(p.cupon.nombre)}» en el carrito, pero no se pudo (no le alcanzaban o la recompensa ya no estaba disponible): el pedido se guardó sin ese descuento.`
        : `El cliente quiso usar el cupón ${esc(p.cupon.codigo)}, pero ya no estaba disponible (usado o anulado): el pedido se guardó sin ese descuento.`}</p>` : ""}
      <div class="tot"><span>Subtotal <b>${money(p.subtotal)}</b></span>${descAparte(p) ? `<span>Descuento <b>−${money(descAparte(p))}</b></span>` : ""}${p.cupon && p.cupon.aplicado && p.cupon.desc ? `<span>Cupón ${esc(p.cupon.nombre)} <b>−${money(p.cupon.desc)}</b></span>` : ""}<span>Envío <b>${p.envio == null ? (p.entrega.tipo === "provincia" ? "Tarifa Shalom" : "A coordinar") : p.envio ? money(p.envio) : p.cupon && p.cupon.aplicado && p.cupon.tipo === "envio" ? "Gratis (cupón)" : "Gratis"}</b></span><span class="grande">Total <b>${money(p.total)}</b></span>${g ? `<span>Ganancia <b class="${g.g < 0 ? "neg" : "pos"}">${money(g.g)} · ${pctDe(g.g, g.venta)}%</b></span>` : ""}${p.puntos ? `<span>Puntos <b class="pos">+${p.puntos} pts</b></span>` : p.puntos_al_confirmar ? `<span>Al confirmar <b>+${p.puntos_al_confirmar} pts</b></span>` : ""}</div>
      ${p.estado === "pendiente"
        ? `<div class="ped__acts"><button class="btn" type="button" data-accion="cancelado">${I.x}Cancelar</button><button class="btn" type="button" data-accion="editar">${I.editar}Editar</button><button class="btn btn--pri" type="button" data-accion="procede">${I.check}Procede</button></div>`
        : p.estado === "cancelado"
        ? `<div class="ped__fin"><p class="ped__done">Cancelado por ${esc(p.procesado_por || "—")} · ${fFecha(p.procesado)}</p>
            <span class="ped__borra" data-elimina="${p.elimina_en ?? 0}">${I.hist}<span>Se elimina en ${mmss(p.elimina_en ?? 0)}</span></span>
            <button class="btn btn--bad btn--sm" type="button" data-accion="eliminar">${I.x}Eliminar ahora</button></div>`
        : `<p class="ped__done">${ESTADO[p.estado]}${p.origen_stock ? " " + DESDE[p.origen_stock] : ""} por ${esc(p.procesado_por || "—")} · ${fFecha(p.procesado)}</p>${entregaPanelHTML(p)}`}
    </footer>
  </article>`;
}
/* Pedido confirmado: fecha estimada de entrega (mismas reglas que ve el cliente: CONFIG + fechaEntrega en datos.js)
   y el botón para marcarlo como entregado (el cliente lo ve en Mis pedidos). */
const fDiaLargo = d => `${d.toLocaleDateString("es-PE", { timeZone: TZ, weekday: "long" })} ${d.toLocaleDateString("es-PE", { timeZone: TZ, day: "numeric", month: "long" })}`;
function entregaPanelHTML(p) {
  if (p.estado !== "procede") return "";
  // Con las reglas que guardó el pedido al aprobarse (null = aprobado antes de que se guardaran: fórmula anterior)
  const f = typeof window.fechaEntrega === "function" && p.procesado ? window.fechaEntrega(p.procesado, p.origen_stock === "almacen" ? "almacen" : "proveedor", p.entrega.tipo || "domicilio", p.reglas_entrega || null) : null;
  const txt = !f ? "" : f.limite ? `a más tardar el ${fDiaLargo(f.dia)}` : `${p.entrega.tipo === "provincia" ? `en la agencia ${esc(C.courier)}, ` : ""}el ${fDiaLargo(f.dia)}${f.franja ? `, ${f.franja}` : ""}`;
  const dom = p.entrega.tipo !== "provincia" && p.entrega.tipo !== "recojo";
  // Pasos del pedido (fase 3): los marca el panel; el cliente los ve en Mis pedidos
  const flujo = window.flujoDe(p.origen_stock, p.entrega.tipo), paso = p.seguimiento || "confirmado", i = Math.max(0, flujo.indexOf(paso));
  const sig = flujo[i + 1], hecho = paso === "entregado";
  const fecha = p.reserva ? `Entrega reservada: <b>${esc(reservaTxt(p.reserva))}</b>` : txt ? `Entrega estimada: <b>${txt}</b>` : "Sin fecha estimada";
  const eventos = (p.eventos || []).map(e => `<li><b>${fFecha(e.fecha)}</b> · ${esc(e.admin || "—")} · ${esc(eventoTxt(e, p))}</li>`).join("");
  return `<div class="ped__ent ped__seg${hecho ? " ped__ent--ok" : ""}">
    <ol class="pseg" aria-label="Pasos del pedido">${flujo.map((k, j) => `<li class="${j < i || hecho ? "ok" : j === i ? "now" : ""}">${esc(pasoTxt(k, p.entrega.tipo, true))}</li>`).join("")}</ol>
    <p class="ped__segtxt">${hecho ? `${I.check}Entregado${p.recibio ? ` · recibió <b>${esc(p.recibio)}</b>` : ""}${p.entregado ? ` · ${fFecha(p.entregado)}` : ""}` : `${I.caja}${fecha}`}${p.reprogramado === "pendiente" ? ` <span class="chip chip--warn">Reprogramado · por confirmar</span>` : p.reprogramado === "aceptado" ? ` <span class="chip chip--teal">Reprogramado · aceptado</span>` : ""}</p>
    <div class="ped__segacts">
      ${sig ? `<button class="btn btn--pri btn--sm" type="button" data-accion="siguiente">${I.check}Siguiente: ${esc(pasoTxt(sig, p.entrega.tipo))}</button>` : ""}
      ${i > 0 ? `<button class="lnk-btn" type="button" data-accion="atras">Deshacer «${esc(pasoTxt(paso, p.entrega.tipo))}»</button>` : ""}
      ${dom && !hecho ? (p.reserva ? `<button class="btn btn--sm" type="button" data-accion="reprogramar">${I.editar}Reprogramar</button>` : `<button class="btn btn--sm" type="button" data-accion="reserva">${I.mas}Reservar día y bloque</button>`) : ""}
      ${p.reprogramado === "pendiente" ? `<button class="btn btn--sm" type="button" data-accion="aceptado">${I.check}El cliente aceptó</button>` : ""}
      <a class="btn btn--sm" href="${waEstado(p, paso)}" target="_blank" rel="noopener">${I.wa}${hecho ? "Agradecer y enviar el reto" : "Avisar por WhatsApp"}</a>
      ${!hecho ? "" : p.reto ? `<span class="chip chip--teal">Reto cumplido · +${p.reto} pts</span>`
        : `${p.cliente.registrado ? `<button class="btn btn--sm" type="button" data-accion="reto">${I.check}Reto cumplido</button>` : ""}<button class="lnk-btn" type="button" data-accion="retofalta">Reto: falta algo</button>`}
    </div>
    ${hecho && !p.reto && !p.cliente.registrado ? `<p class="bar__nota">Sin cuenta: si cumple el reto, pídele que cree su cuenta y súmale los puntos en Clientes.</p>` : ""}
    ${eventos ? `<details class="ped__his"><summary>Historial del pedido</summary><ul>${eventos}</ul></details>` : ""}
  </div>`;
}
/* Historial: «En ruta → Entregado (Recibió: María)» · «Reprogramado: lunes 7, de 4 a 5 p. m. → martes 8… (motivo)» */
function eventoTxt(e, p) {
  const fb = v => { if (!v) return "—"; const [f, b] = v.split(" "); return `${diaReserva(f)}${b ? `, ${bloqueTxt(b)}` : ""}`; };
  if (e.tipo === "estado") return `${pasoTxt(e.de, p.entrega.tipo)} → ${pasoTxt(e.a, p.entrega.tipo)}${e.nota ? ` (${e.nota})` : ""}`;
  if (e.tipo === "reprograma") return `Reprogramado: ${fb(e.de)} → ${fb(e.a)}${e.nota ? ` (${e.nota})` : ""}`;
  if (e.tipo === "acepta") return "El cliente aceptó la nueva fecha";
  return e.nota || e.tipo;
}
/* Mensajes de WhatsApp para el cliente según el paso (plantillas del dueño, dic. 2026): título en negrita, código y fecha de entrega.
   El de «Entregado» cierra con el Reto MAISON (historia + etiqueta + 2 amigos → puntos) para que más gente conozca la marca.
   Pocos emojis, y solo de los básicos (los más nuevos a veces llegan como «�»). */
const RETO = C.reto || { puntos: 10, usuario: "@maison.pe_dandy", horas: 48 };
const LINEA_WA = "━━━━━━━━━━━━━━";
// Primer nombre con mayúscula inicial («juan pérez» → «Juan»)
const nombreCli = p => { const n = (p.cliente.nombre || "").trim().split(/\s+/)[0] || ""; return n ? n.charAt(0).toLocaleUpperCase("es-PE") + n.slice(1).toLocaleLowerCase("es-PE") : ""; };
// Cuándo llega, en texto: el día y bloque reservados o, si no hay reserva, la fecha estimada (las mismas reglas que ve el cliente)
function cuandoMsg(p) {
  if (p.reserva) return reservaTxt(p.reserva).replace(" · hoy coordinado", "").replace(/^el /, "");
  const f = typeof window.fechaEntrega === "function" && p.procesado ? window.fechaEntrega(p.procesado, p.origen_stock === "almacen" ? "almacen" : "proveedor", p.entrega.tipo || "domicilio", p.reglas_entrega || null) : null;
  return !f ? "" : f.limite ? `a más tardar el ${fDiaLargo(f.dia)}` : `${fDiaLargo(f.dia)}${f.franja ? `, ${f.franja}` : ""}`;
}
const linkCuenta = p => (p.cliente.registrado ? `${location.origin}/cuenta.html` : "");
const waUrl = (p, txt) => `https://wa.me/${waCel(p.cliente.celular) || ""}?text=${encodeURIComponent(txt.replace(/ +\./g, ".").replace(/\.\./g, "."))}`;
/* El reto, al final del mensaje de «Entregado» */
const retoMsg = p => [LINEA_WA, `*RETO ${C.store}: +${RETO.puntos} puntos*`, LINEA_WA,
  "1. Sube una historia en cualquier red social (Instagram, TikTok, Facebook, WhatsApp…) mostrando tu prenda.",
  `2. Etiquétanos: ${RETO.usuario}`,
  "3. Etiqueta a 2 amigos que comprarían la misma prenda.",
  "4. Respóndenos aquí con una captura de tu historia.",
  "",
  `Cuando la revisemos, te sumamos +${RETO.puntos} Puntos ${C.store}${p.cliente.registrado ? "." : `. Para recibirlos, crea tu cuenta gratis con tu Google en ${location.origin}/cuenta.html`}`,
  `Tienes ${RETO.horas} horas desde la entrega.`].join("\n");
function waEstado(p, paso, extra = {}) {
  const n = nombreCli(p), quien = n || "Hola", prov = p.entrega.tipo === "provincia", cuando = cuandoMsg(p), link = linkCuenta(p);
  const entrega = cuando ? `*${prov ? `Llega a tu agencia ${C.courier}` : "Entrega"}:* ${cuando}` : "";
  const sigue = link ? `Míralo paso a paso en tu cuenta: ${link}` : "";
  const nueva = extra.reserva || p.reserva;
  const t = {
    confirmado: ["*¡Tu pedido está confirmado!* ✅", `Hola${n ? ` ${n}` : ""}, gracias por elegir ${C.store}. Tu pago llegó bien y ya empezamos a trabajar en tu pedido.`,
      `*Pedido:* ${p.codigo}${entrega ? `\n${entrega}` : ""}`, `Te avisaremos en cada paso.${sigue ? ` ${sigue}` : ""}`],
    abastecimiento: ["*Estamos reuniendo tu pedido*", `${quien}, tu pedido ${p.codigo} ya está en manos de nuestro equipo en el almacén de ${C.store} en Lima.`,
      cuando ? `Todo va según lo previsto para tu entrega: ${cuando}.` : "Todo va según lo previsto.", sigue],
    recibido: ["*¡Tu pedido ya está en Nuevo Chimbote!*", `${quien}, tu pedido ${p.codigo} llegó a nuestro almacén. Lo revisamos y seguimos con el empaque.`, entrega, sigue],
    preparacion: ["*Empacando tu pedido*", `${quien}, estamos dejando tu pedido ${p.codigo} listo y bien presentado. Muy pronto sale ${prov ? `hacia tu agencia ${C.courier}` : "hacia tu dirección"}.`, sigue],
    ruta: prov
      ? ["*¡Tu pedido ya viaja!*", `${quien}, tu pedido ${p.codigo} salió por ${C.courier} hacia tu agencia${p.entrega.agencia ? ` (${p.entrega.agencia})` : ""}. Te avisamos cuando llegue.`, sigue]
      : ["*¡Tu pedido va en camino!*", `${quien}, tu pedido ${p.codigo} llega en unos 30 minutos${p.entrega.direccion ? ` a:\n${p.entrega.direccion}${p.entrega.distrito ? `, ${p.entrega.distrito}` : ""}` : "."}`,
        "Por favor, ten a alguien listo para recibirlo."],
    entregado: ["*¡Tu pedido ya está contigo!* ✨", `${quien}, gracias por confiar en ${C.store}. Pedido ${p.codigo} entregado.`, retoMsg(p),
      "¿Algo no salió como esperabas? Escríbenos y lo resolvemos."],
    reprogramado: ["*Cambio en tu entrega*", `${quien}, tuvimos que reprogramar la entrega de tu pedido ${p.codigo}${extra.motivo ? ` (${extra.motivo.trim().replace(/\.+$/, "")})` : ""}.`,
      nueva ? `*Nueva fecha:* ${reservaTxt(nueva).replace(" · hoy coordinado", "").replace(/^el /, "")}` : "", "¿Te parece bien? Gracias por tu paciencia."],
  }[paso];
  return waUrl(p, t ? t.filter(Boolean).join("\n\n") : `Hola${n ? ` ${n}` : ""}, te escribimos por tu pedido ${p.codigo}.`);
}
/* Mensajes de apoyo del reto: puntos sumados o qué le falta */
function waReto(p, tipo, x = {}) {
  const n = nombreCli(p);
  return waUrl(p, (tipo === "cumplido"
    ? ["*¡Reto cumplido!* ✨", `Gracias${n ? `, ${n}` : ""}. Revisamos tu historia y te sumamos +${x.puntos} Puntos ${C.store}.`,
      `*Total ahora:* ${Number(x.saldo || 0).toLocaleString("es-PE")} puntos. Úsalos en tu próxima compra desde el carrito.`]
    : [`Hola${n ? ` ${n}` : ""}, para sumarte los puntos del Reto ${C.store} nos falta: ${x.falta}.`, `(Recuerda: etiquetarnos ${RETO.usuario} y mencionar a 2 amigos.)`, "¡Envíanos la captura y listo!"]).join("\n\n"));
}
/* Después de guardar un cambio: ventana con el mensaje listo para avisar al cliente (extra.url: otro mensaje ya armado) */
async function avisarCliente(p, paso, extra = {}) {
  const url = extra.url || waEstado(p, paso, extra), texto = decodeURIComponent(url.split("text=")[1] || "");
  await ventana({
    titulo: extra.titulo || `Guardado: ${pasoTxt(paso, p.entrega.tipo)}`, html: `<div class="frm">
      <p class="frm__lead">${extra.lead || `¿Le avisas a ${esc(p.cliente.nombre || "tu cliente")}? Este mensaje ya está escrito:`}</p>
      <blockquote class="wa-prev">${esc(texto)}</blockquote>
      <a class="btn btn--pri" href="${url}" target="_blank" rel="noopener" data-x-cerrar>${I.wa}Enviar por WhatsApp</a></div>`,
    acciones: [{ t: "Ahora no", v: false }],
    alAbrir: d => $("[data-x-cerrar]", d).addEventListener("click", () => setTimeout(() => $(".dlg__x", d).click(), 300)),
  });
}
/* Reto MAISON: revisar la captura y sumar los puntos (una vez por pedido) · o preparar el mensaje de «te falta…» */
async function retoCumplido(p) {
  const ok = await ventana({
    titulo: `Reto ${C.store} · pedido ${p.codigo}`, html: `<div class="frm">
      <p class="frm__lead">Antes de sumar, revisa la captura que te mandó:</p>
      <ul class="lista-dem"><li>Nos etiquetó (${esc(RETO.usuario)})</li><li>Etiquetó a 2 amigos (cuentas reales y distintas)</li><li>Se ve la prenda en la historia</li><li>Te escribió dentro de las ${RETO.horas} horas desde la entrega</li></ul>
      <p class="frm__lead">Se suman <b>+${RETO.puntos} puntos</b> a la cuenta de ${esc(p.cliente.nombre || "tu cliente")}. Solo se puede una vez por pedido.</p></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Cumplió: sumar +${RETO.puntos}`, clase: "btn--pri", v: true }],
  });
  if (!ok) return false;
  const x = await api(`pedidos/${p.codigo}/reto`, { method: "POST" });
  await avisarCliente(p, "entregado", { url: waReto(p, "cumplido", x), titulo: x.ya ? "Este pedido ya tenía sus puntos del reto" : `+${x.puntos} puntos sumados`,
    lead: `Ahora tiene <b>${Number(x.saldo).toLocaleString("es-PE")} puntos</b>. ¿Le avisas? Este mensaje ya está escrito:` });
  return true;
}
async function retoFalta(p) {
  let falta = "";
  await ventana({
    titulo: "Reto: ¿qué le falta?", html: `<div class="frm">
      <p class="frm__lead">Marca lo que falta y se arma el mensaje:</p>
      ${["etiquetarnos", "etiquetar a 2 amigos", "que se vea la prenda", "la captura de la historia"].map(x => `<label class="chk chk--txt"><input type="checkbox" value="${x}"><span>${x.charAt(0).toUpperCase() + x.slice(1)}</span></label>`).join("")}
      <div class="alert alert--bad" id="rfErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.wa}Preparar mensaje`, clase: "btn--pri", antes: async d => {
      const v = $$("input:checked", d).map(i => i.value);
      if (!v.length) { $("#rfErr", d).textContent = "Marca al menos una."; $("#rfErr", d).hidden = false; return false; }
      falta = v.length > 1 ? `${v.slice(0, -1).join(", ")} y ${v[v.length - 1]}` : v[0]; return true;
    } }],
  });
  if (falta) await avisarCliente(p, "entregado", { url: waReto(p, "falta", { falta }), titulo: "Reto incompleto", lead: "Este mensaje ya está escrito:" });
  return false;
}
/* «Entregado»: quién recibió (el titular u otra persona, con parentesco) */
async function quienRecibio(p) {
  let res = null;
  await ventana({
    titulo: `¿Quién recibió el pedido ${p.codigo}?`, html: `<div class="frm">
      <div class="f"><label for="qrN">Nombre de quien recibe (y parentesco si no es el titular)</label><input class="inp" id="qrN" maxlength="120" autocomplete="off" placeholder="Ej. María Pérez (mamá)"></div>
      ${p.cliente.nombre ? `<button class="lnk-btn" type="button" id="qrTit">Lo recibió el titular: ${esc(p.cliente.nombre)}</button>` : ""}
      <p class="frm__lead">Solo se guarda en el panel.</p>
      <div class="alert alert--bad" id="qrErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Entregado`, clase: "btn--pri", antes: async d => {
      const v = $("#qrN", d).value.trim();
      if (!v && p.entrega.tipo !== "provincia") { $("#qrErr", d).textContent = "Escribe quién recibió el pedido."; $("#qrErr", d).hidden = false; return false; }
      res = v; return true;
    } }],
    alAbrir: d => { $("#qrTit", d)?.addEventListener("click", () => { $("#qrN", d).value = `${p.cliente.nombre} (titular)`; }); setTimeout(() => $("#qrN", d).focus(), 80); },
  });
  return res;
}
/* Acciones de los pasos (las usan Pedidos y Reparto). Devuelve true si algo cambió */
async function accionSeguimiento(p, accion) {
  const flujo = window.flujoDe(p.origen_stock, p.entrega.tipo), i = Math.max(0, flujo.indexOf(p.seguimiento || "confirmado"));
  try {
    if (accion === "siguiente" || accion === "ruta") {
      const nuevo = accion === "ruta" ? "ruta" : flujo[i + 1];
      let recibio;
      if (nuevo === "entregado") { recibio = await quienRecibio(p); if (recibio === null) return false; }
      const x = await api(`pedidos/${p.codigo}/estado`, { method: "POST", body: { a: accion === "ruta" ? "ruta" : "siguiente", ...(recibio ? { recibio } : {}) } });
      await avisarCliente(x.pedido, nuevo);
      return true;
    }
    if (accion === "atras") {
      await api(`pedidos/${p.codigo}/estado`, { method: "POST", body: { a: "atras" } });
      toast(`Pedido ${p.codigo}: volvió a «${pasoTxt(flujo[i - 1], p.entrega.tipo)}».`); return true;
    }
    if (accion === "reprogramar") {
      const r = await elegirReserva(p, p.origen_stock, "reprogramar");
      if (!r) return false;
      const x = await api(`pedidos/${p.codigo}/reprogramar`, { method: "POST", body: r });
      await avisarCliente(x.pedido, "reprogramado", { motivo: r.motivo, titulo: "Entrega reprogramada · por confirmar", lead: "Pídele al cliente que acepte la nueva fecha. Cuando responda que sí, pulsa «El cliente aceptó» en el pedido." });
      return true;
    }
    if (accion === "reto") return await retoCumplido(p);
    if (accion === "retofalta") return await retoFalta(p);
    if (accion === "aceptado") {
      await api(`pedidos/${p.codigo}/aceptado`, { method: "POST" });
      toast(`Pedido ${p.codigo}: el cliente aceptó la nueva fecha.`); return true;
    }
  } catch (x) {
    if (x.codigo === "estado_cambio") await avisar("Otra persona cambió este pedido", "<p>Alguien marcó otro paso al mismo tiempo. Se volvió a cargar la lista: revisa el paso actual.</p>");
    else if (x.codigo === "sin_cupo") await avisar("Ese bloque se llenó", "<p>Otro pedido tomó el último cupo. Vuelve a intentarlo y elige otro bloque.</p>");
    else toast(msg(x));
    return true;
  }
  return false;
}

/* =========================================================
   REPARTO DEL DÍA: entregas a domicilio reservadas para una fecha, por bloque, en el orden de la ruta.
   «En ruta» (con el aviso de 30 minutos), «Entregado» (con quién recibió) y «Demora de Shalom» para reprogramar en grupo.
   ========================================================= */
let repartoFecha = "";
async function vReparto(m) {
  const hoy = new Date(Date.now() - 5 * 36e5).toISOString().slice(0, 10);
  if (!repartoFecha) repartoFecha = hoy;
  const d = await api(`reparto?fecha=${repartoFecha}`);
  C.reglas = { ...C.reglas, ...d.reglas };
  const lista = d.pedidos, R = d.reglas;
  const tarjeta = (p, k, n) => {
    const flujo = window.flujoDe(p.origen_stock, p.entrega.tipo), paso = p.seguimiento || "confirmado", i = flujo.indexOf(paso);
    const u = p.items.reduce((s, x) => s + x.cantidad, 0), cel = waCel(p.cliente.celular);
    return `<article class="rep" data-cod="${p.codigo}">
      <div class="rep__orden"><button class="arrow-btn" type="button" data-mover="-1" aria-label="Subir"${k ? "" : " disabled"}>↑</button><b>${k + 1}</b><button class="arrow-btn" type="button" data-mover="1" aria-label="Bajar"${k < n - 1 ? "" : " disabled"}>↓</button></div>
      <div class="rep__info">
        <p><b>${p.codigo}</b> · ${esc(p.cliente.nombre || "Sin nombre")} · ${u} ${u === 1 ? "prenda" : "prendas"} <span class="chip${paso === "entregado" ? " chip--teal" : ""}">${esc(pasoTxt(paso, p.entrega.tipo))}</span>${p.reprogramado === "pendiente" ? ` <span class="chip chip--warn">Por confirmar</span>` : ""}</p>
        <p>${esc([p.entrega.direccion, p.entrega.distrito].filter(Boolean).join(", ") || "Sin dirección (coordinar por WhatsApp)")}${p.entrega.referencia ? ` · <small>${esc(p.entrega.referencia)}</small>` : ""}</p>
        ${p.cliente.celular ? `<p><a class="lnk" href="tel:+${cel}">${esc(p.cliente.celular)}</a></p>` : ""}
      </div>
      <div class="rep__acts">
        ${i < flujo.indexOf("ruta") ? `<button class="btn btn--sm" type="button" data-accion="ruta">${I.caja}En ruta</button>` : ""}
        ${paso === "ruta" ? `<button class="btn btn--pri btn--sm" type="button" data-accion="siguiente">${I.check}Entregado</button>` : ""}
        <a class="btn btn--sm" href="${waEstado(p, paso === "entregado" ? "entregado" : "ruta")}" target="_blank" rel="noopener">${I.wa}WhatsApp</a>
      </div>
    </article>`;
  };
  const porBloque = d.bloques.map(b => {
    const l = lista.filter(p => p.reserva.bloque === b);
    return `<section class="card rep__bloque"><h2 class="ent__h">${esc(bloqueTxt(b, R))} <small>${l.length} / ${R.cuposBloque}</small></h2>
      ${l.length ? l.map((p, k) => tarjeta(p, k, l.length)).join("") : `<p class="bar__nota">Sin entregas en este bloque.</p>`}</section>`;
  }).join("");
  const afectados = lista.filter(p => p.origen_stock !== "almacen" && ["confirmado", "abastecimiento"].includes(p.seguimiento || "confirmado"));
  m.innerHTML = `<header class="top"><h1>Reparto</h1><div class="top__acts">
      <label class="search"><input class="inp" type="date" id="rFecha" value="${repartoFecha}" aria-label="Día del reparto"></label>
      <button class="btn" type="button" id="rDemora"${afectados.length ? "" : " disabled"}>${I.hist}Demora de Shalom</button></div></header>
    <p class="top__sub">${esc(fDiaLargo(new Date(repartoFecha + "T17:00:00Z")))}${repartoFecha === hoy ? " (hoy)" : ""}: ${lista.length} ${lista.length === 1 ? "entrega" : "entregas"} a domicilio. Ordénalas con las flechas; «En ruta» te deja el aviso de 30 minutos listo para enviar.</p>
    <div id="repLista">${lista.length ? porBloque : `<div class="empty"><b>No hay entregas reservadas para este día</b>Elige otra fecha arriba.</div>`}</div>`;
  const recargar = () => vReparto(m).catch(x => toast(msg(x)));
  $("#rFecha").addEventListener("change", e => { if (e.target.value) { repartoFecha = e.target.value; recargar(); } });
  $("#rDemora").addEventListener("click", async () => { if (await demoraShalom(afectados, repartoFecha)) recargar(); });
  // Escucha en #repLista, que se vuelve a crear en cada carga: así no se acumulan escuchas
  $("#repLista").addEventListener("click", async e => {
    const mv = e.target.closest("[data-mover]");
    if (mv) {
      const art = mv.closest(".rep"), hermano = +mv.dataset.mover < 0 ? art.previousElementSibling : art.nextElementSibling;
      if (!hermano || !hermano.classList.contains("rep")) return;
      if (+mv.dataset.mover < 0) hermano.before(art); else hermano.after(art);
      try { await api("ruta", { method: "POST", body: { fecha: repartoFecha, orden: $$("#repLista .rep").map(x => x.dataset.cod) } }); } catch (x) { toast(msg(x)); }
      recargar(); return;
    }
    const b = e.target.closest("[data-accion]"); if (!b) return;
    const p = lista.find(x => x.codigo === b.closest(".rep").dataset.cod); if (!p) return;
    if (await accionSeguimiento(p, b.dataset.accion)) { recargar(); badges(); }
  });
}
/* Demora de Shalom: reprograma en grupo los pedidos por pedido del día que aún no se recogen, con la primera fecha libre de cada uno */
async function demoraShalom(afectados, fecha) {
  let O, ok = false;
  try { O = (await api("cupos?dias=30")).ocupacion; } catch (x) { toast(msg(x)); return false; }
  // Propuestas: desde el día siguiente, el primer bloque libre para cada pedido (contando los que se van asignando)
  const usado = JSON.parse(JSON.stringify(O || {})), manana = Date.parse(fecha + "T05:00:00Z") + 864e5;
  const props = afectados.map(p => {
    const op = window.opcionesEntrega(manana, "proveedor", C.reglas, usado, { desdeAhora: true, max: 1 })[0];
    if (op) { const x = (usado[op.clave] ||= {}); (x.r ||= {})[op.bloque] = (x.r[op.bloque] || 0) + 1; x.total = (x.total || 0) + 1; }
    return { p, op };
  });
  const filas = props.map(({ p, op }) => `<li><b>${p.codigo}</b> · ${esc(p.cliente.nombre || "")}: ${op ? `<b>${esc(fDiaLargo(op.dia))}, ${esc(bloqueTxt(op.bloque))}</b>` : `<span class="neg">sin cupo en las próximas semanas</span>`}</li>`).join("");
  let res = null;
  await ventana({
    titulo: `Demora de Shalom · ${fDiaLargo(new Date(fecha + "T17:00:00Z"))}`, ancho: true, html: `<div class="frm">
      <p class="frm__lead">Estos pedidos vienen por Shalom y aún no se recogen. Se moverán al primer bloque libre desde el día siguiente y quedarán «por confirmar» hasta que cada cliente acepte:</p>
      <ul class="lista-dem">${filas}</ul>
      <div class="f"><label for="dmM">Motivo (se guarda y va en el mensaje)</label><input class="inp" id="dmM" maxlength="200" value="Shalom se retrasó"></div>
      <div class="alert alert--bad" id="dmErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Reprogramar todos`, clase: "btn--pri", antes: async d => {
      const motivo = $("#dmM", d).value.trim(), cambios = props.filter(x => x.op).map(x => ({ codigo: x.p.codigo, fecha: x.op.clave, bloque: x.op.bloque }));
      if (motivo.length < 3) { $("#dmErr", d).textContent = "Escribe el motivo."; $("#dmErr", d).hidden = false; return false; }
      if (!cambios.length) { $("#dmErr", d).textContent = "No hay cupos libres para reprogramar."; $("#dmErr", d).hidden = false; return false; }
      try { res = { motivo, r: (await api("demora", { method: "POST", body: { motivo, cambios } })).resultados }; ok = true; return true; }
      catch (x) { $("#dmErr", d).textContent = msg(x); $("#dmErr", d).hidden = false; return false; }
    } }],
  });
  if (!res) return false;
  // Mensajes para pedir la aceptación de cada cliente
  const links = props.map(({ p, op }) => {
    const r = res.r.find(x => x.codigo === p.codigo);
    if (!r || !r.ok) return `<li><b>${p.codigo}</b>: <span class="neg">no se pudo (${esc(msg({ codigo: r ? r.error : "error" }))})</span></li>`;
    return `<li><b>${p.codigo}</b> · ${esc(p.cliente.nombre || "")}: <a class="lnk" href="${waEstado(p, "reprogramado", { motivo: res.motivo, reserva: { fecha: op.clave, bloque: op.bloque } })}" target="_blank" rel="noopener">${I.wa}Pedir su aceptación</a></li>`;
  }).join("");
  await ventana({ titulo: "Pedidos reprogramados", ancho: true, html: `<div class="frm"><p class="frm__lead">Envía a cada cliente su mensaje. Cuando acepte, pulsa «El cliente aceptó» en su pedido.</p><ul class="lista-dem">${links}</ul></div>`, acciones: [{ t: "Listo", v: true }] });
  return ok;
}
/* =========================================================
   RESERVAS (fase 2): día y bloque de entrega a domicilio. Al aprobar, el panel propone el primer bloque libre (con su
   preparación mínima) y se puede cambiar; la base no deja pasar los cupos. Si la fecha queda después de la que vio el cliente,
   avisa y deja un mensaje de WhatsApp listo para pedirle su aceptación.
   ========================================================= */
const bloqueTxt = (bl, R = C.reglas) => franjaTexto(bl, (() => { const m = minutosHora(bl) + (+R.bloqueMin || 60); return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; })());
const diaReserva = f => fDiaLargo(new Date(f + "T17:00:00Z"));
const reservaTxt = r => `el ${diaReserva(r.fecha)}, ${bloqueTxt(r.bloque)}${r.excepcion ? " · hoy coordinado" : ""}`;
/* Horario que eligió el cliente al pedir: "ya" (Lo quiero ya) o "AAAA-MM-DD HH:MM" (día e inicio de la franja) */
const franjaPanel = h => (window.franjasEntrega ? window.franjasEntrega(C.reglas).find(x => x.desde === h) : null) || { desde: h, hasta: null };
function horarioPanel(v) {
  if (v === "ya") return "lo quiere ya (hoy, lo antes posible)";
  const [f, h] = String(v).split(" "), fr = franjaPanel(h);
  return `${diaReserva(f)}, ${fr.hasta ? franjaTexto(fr.desde, fr.hasta) : `desde las ${horaTexto(h)}`}`;
}
// ¿Ese día y bloque caen en el horario que eligió? (sin horario, o «ya»: sí)
function enHorario(v, o) {
  if (!v || v === "ya" || !o) return true;
  const [f, h] = v.split(" "), fr = franjaPanel(h), m = minutosHora(o.bloque);
  return o.clave === f && m >= minutosHora(h) && (!fr.hasta || m < minutosHora(fr.hasta));
}
/* Mensaje para pedir al cliente que acepte la nueva fecha */
const waCambioFecha = (p, r) => {
  const cel = waCel(p.cliente.celular), nombre = (p.cliente.nombre || "").split(" ")[0];
  const txt = `Hola${nombre ? ` ${nombre}` : ""} 👋, te escribimos de ${C.store} por tu pedido ${p.codigo}. Por los cupos de reparto, podemos entregártelo ${reservaTxt(r).replace(" · hoy coordinado", "")} ¿Te parece bien?`;
  return `https://wa.me/${cel || ""}?text=${encodeURIComponent(txt)}`;
};
/* Ventana para elegir día y bloque. modo "aprobar" (desde el primer momento posible según el origen) o "cambiar" (desde ahora).
   Devuelve { fecha, bloque, excepcion } · null si no es a domicilio (o se quita la reserva al cambiar: { quitar: true }) · false si se vuelve */
async function elegirReserva(p, origen, modo = "aprobar") {
  let d;
  try { d = await api("cupos?dias=30"); } catch (x) { toast(msg(x)); return false; }
  C.reglas = { ...C.reglas, ...d.reglas };
  const R = C.reglas, O = d.ocupacion, tipo = origen === "almacen" ? "almacen" : "proveedor";
  const sinForma = modo === "aprobar" && !p.entrega.tipo;
  const m = (() => { const x = new Date(Date.now() - 5 * 36e5); return x.getUTCHours() * 60 + x.getUTCMinutes(); })();
  const opts = exc => window.opcionesEntrega(Date.now(), tipo, R, O, modo !== "aprobar" ? { desdeAhora: true, max: 60 } : { excepcion: exc, max: 60 });
  // «Entrega hoy coordinada»: stock en tienda, entre la hora de compra local y el cierre, si hoy queda un bloque con cupo
  const hoyClave = new Date(Date.now() - 5 * 36e5).toISOString().slice(0, 10);
  const deHoy = l => l.filter(o => o.clave === hoyClave).length;
  const puedeHoy = modo === "aprobar" && tipo === "almacen" && R.hoyCoordinado !== false && m < minutosHora(R.cierre) && deHoy(opts(true)) > deHoy(opts(false));
  const hor = p.entrega.horario || "";
  let res = false;
  const lista = exc => opts(exc).map((o, i) => `<option value="${i}">${esc(fDiaLargo(o.dia))} · ${esc(bloqueTxt(o.bloque))} · ${o.libres === Infinity ? "" : `quedan ${o.libres}`}</option>`).join("");
  await ventana({
    titulo: modo === "reprogramar" ? `Reprogramar entrega · ${p.codigo}` : modo === "cambiar" ? `Día y bloque de entrega · ${p.codigo}` : `Entrega del pedido ${p.codigo}`, html: `<div class="frm">
      ${sinForma ? `<div class="f"><span class="f__t">¿Es envío a domicilio (Chimbote o Nuevo Chimbote)?</span>
        <label class="chk"><input type="radio" name="rvDom" value="si">Sí: reservar día y bloque</label>
        <label class="chk"><input type="radio" name="rvDom" value="no">No: provincia o se coordina aparte (sin reserva)</label></div>` : ""}
      <div id="rvCaja"${sinForma ? " hidden" : ""}>
        ${hor ? `<div class="alert${hor === "ya" ? " alert--warn" : ""}">${hor === "ya" ? "⚡ El cliente eligió <b>Lo quiero ya</b>: hoy, lo antes posible." : `El cliente eligió <b>${esc(horarioPanel(hor))}</b>.`}</div>` : ""}
        ${puedeHoy ? `<label class="chk chk--txt"><input type="checkbox" id="rvHoy"${hor === "ya" ? " checked" : ""}><span>Entrega hoy coordinada (el cliente la pidió y hay cupo: vale el bloque en curso)</span></label>` : ""}
        <div class="f"><label for="rvOp">Día y bloque</label><select class="sel" id="rvOp"></select>
          <small class="f__nota">${modo !== "aprobar" ? "Desde ahora, con la preparación mínima." : `Propuesto: el primer bloque libre (preparación mínima ${+R.prepMin || 0} min${tipo === "proveedor" ? ", después de recoger en Shalom" : ""}).`}</small></div>
        <div class="alert alert--warn" id="rvEta" hidden></div>
        ${modo === "reprogramar" ? `<div class="f"><label for="rvMot">Motivo (se guarda en el historial y va en el mensaje al cliente)</label><input class="inp" id="rvMot" maxlength="200" autocomplete="off" placeholder="Ej. Shalom se retrasó"></div>` : ""}
      </div>
      <div class="alert alert--bad" id="rvErr" hidden></div></div>`,
    acciones: [
      { t: "Volver", v: false },
      ...(modo === "cambiar" && p.reserva ? [{ t: `${I.x}Quitar reserva`, clase: "btn--bad", antes: async () => { res = { quitar: true }; return true; } }] : []),
      { t: `${I.check}${modo === "reprogramar" ? "Reprogramar" : modo === "cambiar" ? "Guardar" : "Confirmar pedido"}`, clase: "btn--pri", antes: async dd => {
        const err = $("#rvErr", dd);
        if (sinForma) {
          const v = ($('input[name="rvDom"]:checked', dd) || {}).value;
          if (!v) { err.textContent = "Elige si es envío a domicilio."; err.hidden = false; return false; }
          if (v === "no") { res = null; return true; }
        }
        const exc = !!($("#rvHoy", dd) || {}).checked, o = opts(exc)[+$("#rvOp", dd).value];
        if (!o) { err.textContent = "No hay días con cupo en las próximas semanas. Revisa los cupos en Entregas."; err.hidden = false; return false; }
        res = { fecha: o.clave, bloque: o.bloque, excepcion: exc && o.clave === hoyClave };
        if (modo === "reprogramar") {
          const mot = $("#rvMot", dd).value.trim();
          if (mot.length < 3) { err.textContent = "Escribe el motivo de la reprogramación."; err.hidden = false; return false; }
          res = { fecha: o.clave, bloque: o.bloque, motivo: mot };
        }
        return true;
      } },
    ],
    alAbrir: dd => {
      const pintar = () => {
        const exc = !!($("#rvHoy", dd) || {}).checked;
        $("#rvOp", dd).innerHTML = lista(exc) || `<option value="">Sin cupos en las próximas semanas</option>`;
        // Al aprobar se propone el primer bloque libre dentro del horario que eligió el cliente (si aún hay)
        const i = modo === "aprobar" && hor && hor !== "ya" ? opts(exc).findIndex(o => enHorario(hor, o)) : -1;
        if (i > 0) $("#rvOp", dd).value = String(i);
        aviso();
      };
      const aviso = () => {
        const o = opts(!!($("#rvHoy", dd) || {}).checked)[+$("#rvOp", dd).value], a = $("#rvEta", dd);
        const tarde = o && p.eta_vista && o.clave > p.eta_vista, fuera = o && hor && !enHorario(hor, o);
        a.hidden = !(tarde || fuera);
        if (fuera) a.innerHTML = `El cliente eligió <b>${esc(horarioPanel(hor))}</b>; con este bloque queda <b>${esc(reservaTxt({ fecha: o.clave, bloque: o.bloque }))}</b> Pídele su aceptación: <a class="lnk" href="${waCambioFecha(p, { fecha: o.clave, bloque: o.bloque })}" target="_blank" rel="noopener">${I.wa}Escribirle por WhatsApp</a>`;
        else if (tarde) a.innerHTML = `El cliente vio la entrega para el <b>${esc(diaReserva(p.eta_vista))}</b>; con este bloque queda <b>${esc(reservaTxt({ fecha: o.clave, bloque: o.bloque }))}</b> Pídele su aceptación: <a class="lnk" href="${waCambioFecha(p, { fecha: o.clave, bloque: o.bloque })}" target="_blank" rel="noopener">${I.wa}Escribirle por WhatsApp</a>`;
      };
      pintar();
      $("#rvOp", dd).addEventListener("change", aviso);
      $("#rvHoy", dd)?.addEventListener("change", pintar);
      $$('input[name="rvDom"]', dd).forEach(r => r.addEventListener("change", () => { $("#rvCaja", dd).hidden = r.value !== "si" || !r.checked; }));
    },
  });
  return res;
}
/* Resumen de las reglas de entrega arriba de Pedidos (se cambian en la sección Entregas) */
const diasTxt = d => `${+d} ${+d === 1 ? "día" : "días"}`;
function pintarReglas() {
  const el = $("#pReglas"), R = C.reglas; if (!el || !R || typeof window.horaTexto !== "function") return;
  el.innerHTML = `<div><span>Reglas de entrega</span><b>Reparto ${franjaTexto(R.repartoDesde, R.repartoHasta)}</b><em>Horarios del cliente: ${window.franjasEntrega ? window.franjasEntrega(R).map(f => franjaTexto(f.desde, f.hasta)).join(", ") : ""}. Stock en tienda: aprobado antes de las ${horaTexto(R.corteLocal)}, se entrega hoy; si no, mañana. Por pedido: corte de EZZETA a las ${horaTexto(R.corte)}, llega en ${diasTxt(R.diasTransito)} y se entrega ese día si se puede recoger. Provincia: ${diasTxt(R.diasProvincia)} hasta la agencia.</em></div>
    <a class="btn" href="#entregas">${I.editar}Cambiar</a>`;
  el.hidden = false;
}

/* =========================================================
   ENTREGAS: reglas (especificación V2.1), feriados y cierres, historial de cambios.
   Lo que se guarda vale para la tienda desde ese momento y para los pedidos que se aprueben después;
   los ya aprobados guardan las suyas (su fecha no se mueve).
   ========================================================= */
const HORA_OK = /^([01]\d|2[0-3]):[0-5]\d$/;
const DIAS_SEM = [[1, "Lun"], [2, "Mar"], [3, "Mié"], [4, "Jue"], [5, "Vie"], [6, "Sáb"], [0, "Dom"]];
const CAMPO_REGLA = {
  repartoDesde: "Reparto desde", repartoHasta: "Reparto hasta", corteLocal: "Stock en tienda: compra para hoy hasta", cierre: "Cierre (desde aquí, mañana)",
  repartoDias: "Días de reparto", corte: "Corte de EZZETA", ezzetaDias: "Días que EZZETA despacha", remision: "EZZETA entrega a Shalom",
  shalomSale: "Shalom sale de Lima", diasTransito: "Días hasta Nuevo Chimbote", llegaDesde: "Llega desde", llegaHasta: "Llega hasta",
  shalomDias: "Días que Shalom deja recoger", diasProvincia: "Días a provincia",
  cuposDia: "Entregas por día", cuposBloque: "Entregas por bloque", bloqueMin: "Duración del bloque (min)", prepMin: "Preparación mínima (min)",
  hoyCoordinado: "«Lo quiero ya»", franjaMin: "Horarios del cliente (min)",
};
const diasSemTxt = d => DIAS_SEM.filter(([n]) => (d || []).includes(n)).map(([, t]) => t).join(", ") || "ninguno";
const valorRegla = (k, v) => (typeof v === "boolean" ? (v ? "Sí" : "No") : Array.isArray(v) ? diasSemTxt(v) : HORA_OK.test(v || "") ? horaTexto(v) : v);
/* Mismas revisiones que el servidor: devuelve el código del error o "" si está bien */
function errorReglas(r) {
  const horas = ["repartoDesde", "repartoHasta", "corteLocal", "cierre", "corte", "remision", "shalomSale", "llegaDesde", "llegaHasta"];
  if (!horas.every(k => HORA_OK.test(r[k] || ""))) return "hora_invalida";
  if (!["repartoDias", "ezzetaDias", "shalomDias"].every(k => Array.isArray(r[k]) && r[k].length)) return "semana_invalida";
  if (!["diasTransito", "diasProvincia"].every(k => Number.isInteger(r[k]) && r[k] >= 1 && r[k] <= 10)) return "dias_invalidos";
  if (r.repartoDesde >= r.repartoHasta) return "reparto_invalido";
  if (r.corteLocal >= r.cierre) return "cierre_invalido";
  if (!(r.corte < r.remision && r.remision <= r.shalomSale)) return "ezzeta_invalido";
  if (r.llegaDesde >= r.llegaHasta) return "llegada_invalida";
  if (!(Number.isInteger(r.cuposDia) && r.cuposDia >= 0 && r.cuposDia <= 200 && r.cuposBloque >= 1 && r.cuposBloque <= 100 && r.bloqueMin >= 15 && r.bloqueMin <= 240 && r.prepMin >= 0 && r.prepMin <= 480)) return "cupos_invalidos";
  const jor = minutosHora(r.repartoHasta) - minutosHora(r.repartoDesde);
  if (jor % r.bloqueMin) return "bloques_invalidos";
  if (!(Number.isInteger(r.franjaMin) && r.franjaMin >= r.bloqueMin && r.franjaMin <= jor && jor % r.franjaMin === 0 && r.franjaMin % r.bloqueMin === 0)) return "franjas_invalidas";
  return "";
}
async function vEntregas(m) {
  const [d, oc] = await Promise.all([api("entregas"), api("cupos?dias=14")]);
  const R0 = { ...C.reglas, ...d.reglas };
  const hora = (k, t, nota = "") => `<div class="f"><label for="e_${k}">${t}</label><input class="inp" id="e_${k}" data-k="${k}" type="time" step="60" value="${esc(R0[k])}">${nota ? `<small class="f__nota">${nota}</small>` : ""}</div>`;
  const num = (k, t) => `<div class="f"><label for="e_${k}">${t}</label><input class="inp" id="e_${k}" data-k="${k}" inputmode="numeric" autocomplete="off" value="${esc(String(R0[k]))}"></div>`;
  const dias = (k, t) => `<div class="f"><span class="f__t">${t}</span><div class="dias" data-dias="${k}">${DIAS_SEM.map(([n, s]) => `<label class="chk"><input type="checkbox" value="${n}"${R0[k].includes(n) ? " checked" : ""}>${s}</label>`).join("")}</div></div>`;
  m.innerHTML = `<header class="top"><h1>Entregas</h1></header>
    <p class="top__sub">Con estas reglas la tienda calcula el día de entrega que ve el cliente (hora de Perú), contando desde que apruebas el pago. Al guardar, valen para la tienda desde ese momento y para los pedidos que apruebes después: los pedidos ya aprobados mantienen su fecha.</p>
    <form class="card ent" id="eForm" novalidate>
      <h2 class="ent__h">Reparto a domicilio <small>Chimbote y Nuevo Chimbote</small></h2>
      <div class="frm__2">${hora("repartoDesde", "Reparto desde")}${hora("repartoHasta", "Hasta")}</div>
      <div class="frm__2">${hora("corteLocal", "Stock en tienda: aprobado antes de esta hora, se entrega hoy")}${hora("cierre", "Cierre: hasta esta hora se puede pedir «Lo quiero ya»")}</div>
      ${dias("repartoDias", "Días que MAISON reparte")}
      <div class="frm__2">${num("cuposDia", "Entregas por día (cupo)")}${num("cuposBloque", "Entregas por bloque")}</div>
      <div class="frm__2">${num("bloqueMin", "Duración de cada bloque (minutos)")}${num("prepMin", "Preparación mínima antes del bloque (minutos)")}</div>
      <div class="frm__2">${num("franjaMin", "Horarios que elige el cliente (minutos cada uno)")}<p class="f__nota">Ejemplo: de 8 a. m. a 8 p. m. en horarios de 240 minutos = de 8 a 12, de 12 a 4 y de 4 a 8.</p></div>
      <label class="chk chk--txt"><input type="checkbox" data-kb="hoyCoordinado"${R0.hoyCoordinado !== false ? " checked" : ""}><span>Ofrecer «Lo quiero ya» (stock en tienda): hasta el cierre, si hoy queda cupo, el cliente pide la entrega de hoy y se coordina por WhatsApp</span></label>
      <h2 class="ent__h">Por pedido <small>EZZETA, Lima</small></h2>
      <div class="frm__2">${hora("corte", "Hora de corte: aprobado antes, se prepara ese día")}${hora("remision", "EZZETA entrega a Shalom")}</div>
      ${dias("ezzetaDias", "Días que EZZETA prepara y despacha")}
      <h2 class="ent__h">Shalom</h2>
      <div class="frm__2">${hora("shalomSale", "Sale de Lima")}${num("diasTransito", "Días hasta Nuevo Chimbote")}</div>
      <div class="frm__2">${hora("llegaDesde", "Llega a Nuevo Chimbote desde")}${hora("llegaHasta", "Hasta")}</div>
      ${dias("shalomDias", "Días que Shalom Nuevo Chimbote deja recoger por la tarde")}
      ${num("diasProvincia", "Provincia: días hasta la agencia Shalom del cliente")}
      <div class="ent__vista" id="eVista" aria-live="polite"></div>
      <div class="f"><label for="eMotivo">Motivo del cambio</label><input class="inp" id="eMotivo" maxlength="200" autocomplete="off" placeholder="Ej. EZZETA cambió su horario de corte"></div>
      <div class="alert alert--bad" id="eErr" hidden></div>
      <div class="ent__acts"><button class="btn" type="button" id="eDeshacer" disabled>Deshacer cambios</button><button class="btn btn--pri" type="submit" id="eGuardar" disabled>${I.check}Guardar reglas</button></div>
    </form>
    ${ocupacionHTML(oc)}
    <section class="card ent">
      <div class="ent__fila"><h2 class="ent__h">Feriados y cierres</h2><button class="btn btn--sm" type="button" id="fNuevo">${I.mas}Agregar</button></div>
      <p class="bar__nota">Cada fecha manda sobre su día de la semana. EZZETA: si despacha desde Lima · Shalom: si se puede recoger por la tarde (en feriado cierra a mediodía) · Reparto: si MAISON entrega ese día.</p>
      <div class="wrap-tbl">${d.feriados.length ? `<table class="tbl"><thead><tr><th>Fecha</th><th>Nombre</th><th>EZZETA despacha</th><th>Shalom recoge</th><th>MAISON reparte</th><th></th></tr></thead><tbody>
        ${d.feriados.map(f => `<tr data-f="${f.fecha}"><td data-l="Fecha"><b>${fDiaLargo(new Date(f.fecha + "T17:00:00Z"))}</b><br><small>${f.fecha.slice(0, 4)}</small></td><td data-l="Nombre">${esc(f.nombre)}</td>
          ${["ezzeta", "shalom", "reparto"].map(c => `<td data-l="${{ ezzeta: "EZZETA despacha", shalom: "Shalom recoge", reparto: "MAISON reparte" }[c]}"><label class="sw"><input type="checkbox" data-fc="${c}"${f[c] ? " checked" : ""} aria-label="${c} el ${f.fecha}"><b aria-hidden="true"></b></label></td>`).join("")}
          <td><button class="btn btn--sm" type="button" data-fedit>${I.editar}Editar</button> <button class="btn btn--sm btn--bad" type="button" data-fdel>${I.x}Quitar</button></td></tr>`).join("")}
      </tbody></table>` : `<div class="empty"><b>No hay feriados cargados</b>Agrega los feriados y cierres excepcionales con «Agregar».</div>`}</div>
    </section>
    <section class="card ent">
      <h2 class="ent__h">Historial de cambios</h2>
      ${d.historial.length ? `<ul class="ent__his">${d.historial.map(h => `<li><b>${fFecha(h.fecha)} · ${esc(h.admin || "—")}</b><span>${esc(h.motivo)}</span>${h.antes && h.despues && !h.despues.feriado && !(h.antes || {}).feriado
        ? `<small>${Object.keys(CAMPO_REGLA).filter(k => JSON.stringify(h.antes[k]) !== JSON.stringify(h.despues[k])).map(k => `${CAMPO_REGLA[k]}: ${esc(String(valorRegla(k, h.antes[k])))} → ${esc(String(valorRegla(k, h.despues[k])))}`).join(" · ") || "Sin cambios en los valores"}</small>` : ""}</li>`).join("")}</ul>`
        : `<p class="bar__nota">Todavía no hay cambios. Cada vez que se guarden las reglas o se cambie un feriado, queda aquí quién, cuándo, el motivo y los valores de antes y después.</p>`}
    </section>`;
  const form = $("#eForm");
  const leer = () => {
    const r = { v: 2 };
    $$("[data-k]", form).forEach(i => { r[i.dataset.k] = i.type === "time" ? i.value : +(i.value.replace(/\D/g, "") || 0); });
    $$("[data-dias]", form).forEach(g => { r[g.dataset.dias] = $$("input:checked", g).map(i => +i.value).sort((a, b) => a - b); });
    $$("[data-kb]", form).forEach(i => { r[i.dataset.kb] = i.checked; });
    return r;
  };
  const base = JSON.stringify(leer());
  const cambio = () => JSON.stringify(leer()) !== base;
  sucio = cambio;
  // Vista previa: qué día vería el cliente con estas reglas
  const vista = () => {
    const r = leer(), e = errorReglas(r), v = $("#eVista");
    $("#eGuardar").disabled = !cambio() || !!e; $("#eDeshacer").disabled = !cambio(); $("#eErr").hidden = true;
    if (e) { v.innerHTML = `<p class="neg">${esc(MSG[e])}</p>`; return; }
    const R = { ...r, feriados: C.reglas.feriados || [] };
    const pe = new Date(Date.now() - 5 * 36e5), hoy = Date.UTC(pe.getUTCFullYear(), pe.getUTCMonth(), pe.getUTCDate()) + 5 * 36e5;
    const a = (h, tipo, envio = "domicilio") => { const f = window.fechaEntrega(hoy + minutosHora(h) * 6e4, tipo, envio, R); return `el ${fDiaLargo(f.dia)}${f.franja ? `, ${f.franja}` : ""}${f.bloque ? ` (primer bloque: ${bloqueTxt(f.bloque, r)})` : ""}`; };
    // Un minuto antes de una hora: "16:00" → "15:59"
    const ant = h => { const x = Math.max(0, minutosHora(h) - 1); return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
    v.innerHTML = `<b>Vista previa con estas reglas (pagos aprobados hoy)</b><ul>
      <li>Stock en tienda, aprobado a las ${horaTexto(ant(r.corteLocal))}: ${a(ant(r.corteLocal), "almacen")}</li>
      <li>Stock en tienda, aprobado a las ${horaTexto(r.corteLocal)}: ${a(r.corteLocal, "almacen")} (hoy solo coordinando por WhatsApp hasta las ${horaTexto(r.cierre)})</li>
      <li>Por pedido, aprobado a las ${horaTexto(ant(r.corte))}: ${a(ant(r.corte), "proveedor")}</li>
      <li>Por pedido, aprobado a las ${horaTexto(r.corte)}: ${a(r.corte, "proveedor")}</li>
      <li>Provincia, aprobado a las ${horaTexto(ant(r.corte))}: llega a la agencia ${a(ant(r.corte), "proveedor", "provincia")}</li>
      <li>Bloques: ${window.bloquesEntrega(r).map(b => bloqueTxt(b, r)).join(" · ")} (hasta ${r.cuposBloque} por bloque y ${r.cuposDia} al día)</li>
      <li>Horarios que elige el cliente: ${window.franjasEntrega(r).map(f => franjaTexto(f.desde, f.hasta)).join(" · ")}</li></ul>`;
  };
  form.addEventListener("input", vista); form.addEventListener("change", vista); vista();
  $("#eDeshacer").addEventListener("click", () => vEntregas(m).catch(x => toast(msg(x))));
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const r = leer(), err = $("#eErr"), mal = t => { err.textContent = t; err.hidden = false; err.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
    const code = errorReglas(r); if (code) return mal(MSG[code]);
    const motivo = $("#eMotivo").value.trim();
    if (motivo.length < 3) { $("#eMotivo").focus(); return mal("Escribe el motivo del cambio (queda en el historial)."); }
    $("#eGuardar").disabled = true;
    try {
      const x = await api("entrega", { method: "POST", body: { reglas: r, motivo } });
      C.reglas = { ...C.reglas, ...x.reglas }; sucio = null;
      toast("Reglas de entrega guardadas. Ya las usa la tienda.");
      vEntregas(m).catch(y => toast(msg(y)));
    } catch (x) { mal(msg(x)); $("#eGuardar").disabled = false; }
  });
  // Feriados: interruptores (se guardan al tocarlos), editar, quitar y agregar
  const fila = el => d.feriados.find(f => f.fecha === el.closest("tr").dataset.f);
  const recargar = () => vEntregas(m).catch(x => toast(msg(x)));
  m.querySelector(".tbl")?.addEventListener("change", async e => {
    const sw = e.target.closest("[data-fc]"); if (!sw) return;
    const f = fila(sw); sw.disabled = true;
    try { await api("feriados", { method: "POST", body: { ...f, [sw.dataset.fc]: sw.checked } }); toast(`${f.nombre}: cambio guardado.`); }
    catch (x) { toast(msg(x)); }
    recargar();
  });
  m.querySelector(".tbl")?.addEventListener("click", async e => {
    const b = e.target.closest("[data-fedit], [data-fdel]"); if (!b) return;
    const f = fila(b);
    if (b.matches("[data-fedit]")) { if (await editarFeriado(f)) recargar(); return; }
    if (!(await confirmar(`¿Quitar ${f.nombre}?`, `<p>El ${fDiaLargo(new Date(f.fecha + "T17:00:00Z"))} volverá a contar como un día normal.</p>`, "Sí, quitar", "btn--bad"))) return;
    try { await api(`feriados/${f.fecha}/borrar`, { method: "POST" }); toast("Feriado quitado."); } catch (x) { toast(msg(x)); }
    recargar();
  });
  $("#fNuevo").addEventListener("click", async () => { if (await editarFeriado(null)) recargar(); });
  $("#oTabla")?.addEventListener("click", async e => { const b = e.target.closest("[data-odia]"); if (b && (await editarDia(b.dataset.odia, oc))) recargar(); });
}
/* Ocupación: los próximos 14 días con sus bloques (reservas / cupo), cupo especial, bloques cerrados y nota */
function reparteDia(k) {
  const f = (C.reglas.feriados || []).find(x => x.f === k);
  return f ? !!+f.reparto : (C.reglas.repartoDias || []).includes(new Date(k + "T12:00:00Z").getUTCDay());
}
function ocupacionHTML(oc) {
  const R = oc.reglas, filas = [];
  for (let i = 0; i < oc.dias; i++) {
    const k = new Date(Date.parse(oc.hoy + "T12:00:00Z") + i * 864e5).toISOString().slice(0, 10), x = oc.dia[k] || { cupos: null, bloqueados: [], nota: null, reservas: [] };
    const capDia = x.cupos != null ? x.cupos : R.cuposDia, total = x.reservas.length, reparte = reparteDia(k);
    const chips = oc.bloques.map(b => {
      const n = x.reservas.filter(r => r.bloque === b).length, cerrado = x.bloqueados.includes(b);
      return `<span class="chip${cerrado ? " chip--bad" : n >= R.cuposBloque ? " chip--warn" : n ? " chip--teal" : ""}" title="${esc(x.reservas.filter(r => r.bloque === b).map(r => r.codigo).join(", "))}">${esc(bloqueTxt(b, R))} · ${cerrado ? "cerrado" : `${n}/${R.cuposBloque}`}</span>`;
    }).join(" ");
    filas.push(`<tr><td data-l="Día"><b>${fDiaLargo(new Date(k + "T17:00:00Z"))}</b>${x.nota ? `<br><small>${esc(x.nota)}</small>` : ""}${reparte ? "" : `<br><span class="chip chip--bad">Sin reparto</span>`}</td>
      <td data-l="Bloques"><div class="ocu">${chips}</div></td><td class="num" data-l="Reservas"><b>${total}</b> / ${capDia}${x.cupos != null ? "<br><small>cupo especial</small>" : ""}</td>
      <td><button class="btn btn--sm" type="button" data-odia="${k}">${I.editar}Editar día</button></td></tr>`);
  }
  return `<section class="card ent">
      <h2 class="ent__h">Ocupación de los próximos días</h2>
      <p class="bar__nota">Entregas a domicilio reservadas por día y bloque (reservas / cupo). Puedes darle a un día otro cupo o cerrar bloques, por ejemplo por un evento.</p>
      <div class="wrap-tbl"><table class="tbl" id="oTabla"><thead><tr><th>Día</th><th>Bloques</th><th class="num">Reservas</th><th></th></tr></thead><tbody>${filas.join("")}</tbody></table></div>
    </section>`;
}
async function editarDia(k, oc) {
  const R = oc.reglas, x = oc.dia[k] || { cupos: null, bloqueados: [], nota: null, reservas: [] };
  let ok = false;
  await ventana({
    titulo: `Cupos del ${fDiaLargo(new Date(k + "T17:00:00Z"))}`, html: `<div class="frm">
      <div class="f"><label for="odC">Cupo del día</label><input class="inp" id="odC" inputmode="numeric" autocomplete="off" value="${x.cupos != null ? x.cupos : ""}" placeholder="Habitual: ${R.cuposDia}"><small class="f__nota">Vacío = el habitual (${R.cuposDia}). 0 = ese día no se reparte a domicilio.</small></div>
      <div class="f"><span class="f__t">Bloques cerrados</span><div class="dias">${oc.bloques.map(b => `<label class="chk"><input type="checkbox" value="${b}"${x.bloqueados.includes(b) ? " checked" : ""}>${esc(bloqueTxt(b, R))}</label>`).join("")}</div></div>
      <div class="f"><label for="odN">Nota (opcional)</label><input class="inp" id="odN" maxlength="120" autocomplete="off" value="${esc(x.nota || "")}" placeholder="Ej. Feria, inventario"></div>
      ${x.reservas.length ? `<p class="frm__lead">Reservas de ese día: ${x.reservas.map(r => `${esc(r.codigo)} (${esc(bloqueTxt(r.bloque, R))}${r.entregado ? ", entregado" : ""})`).join(" · ")}</p>` : `<p class="frm__lead">Ese día todavía no tiene reservas.</p>`}
      <div class="alert alert--bad" id="odErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Guardar`, clase: "btn--pri", antes: async dd => {
      const err = $("#odErr", dd), c = $("#odC", dd).value.replace(/\D/g, "");
      const body = { fecha: k, cupos: c === "" ? null : +c, bloqueados: $$(".dias input:checked", dd).map(i => i.value), nota: $("#odN", dd).value.trim() };
      try { await api("cupos", { method: "POST", body }); ok = true; toast("Cupos del día guardados."); return true; }
      catch (y) { err.textContent = msg(y); err.hidden = false; return false; }
    } }],
  });
  return ok;
}
async function editarFeriado(f) {
  let ok = false;
  const v = f || { fecha: "", nombre: "", ezzeta: 0, shalom: 0, reparto: 1 };
  await ventana({
    titulo: f ? "Editar feriado o cierre" : "Agregar feriado o cierre", html: `<div class="frm">
      <div class="frm__2"><div class="f"><label for="feF">Fecha</label><input class="inp" id="feF" type="date" value="${esc(v.fecha)}"${f ? " disabled" : ""}></div>
      <div class="f"><label for="feN">Nombre</label><input class="inp" id="feN" maxlength="80" autocomplete="off" value="${esc(v.nombre)}" placeholder="Ej. Aniversario de Chimbote"></div></div>
      <label class="chk chk--txt"><input type="checkbox" id="feE"${v.ezzeta ? " checked" : ""}><span>EZZETA despacha desde Lima ese día</span></label>
      <label class="chk chk--txt"><input type="checkbox" id="feS"${v.shalom ? " checked" : ""}><span>Shalom Nuevo Chimbote deja recoger por la tarde</span></label>
      <label class="chk chk--txt"><input type="checkbox" id="feR"${v.reparto ? " checked" : ""}><span>MAISON reparte a domicilio ese día</span></label>
      <div class="alert alert--bad" id="feErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Guardar`, clase: "btn--pri", antes: async dd => {
      const err = $("#feErr", dd), body = { fecha: $("#feF", dd).value, nombre: $("#feN", dd).value.trim(), ezzeta: $("#feE", dd).checked, shalom: $("#feS", dd).checked, reparto: $("#feR", dd).checked };
      if (!body.fecha) { err.textContent = MSG.fecha_invalida; err.hidden = false; return false; }
      if (!body.nombre) { err.textContent = MSG.falta_nombre; err.hidden = false; return false; }
      if (!f && d0Existe(body.fecha)) { err.textContent = "Esa fecha ya está en la lista: edítala desde la tabla."; err.hidden = false; return false; }
      try { await api("feriados", { method: "POST", body }); ok = true; toast("Feriado guardado."); return true; }
      catch (x) { err.textContent = msg(x); err.hidden = false; return false; }
    } }],
  });
  return ok;
}
const d0Existe = fecha => !!$(`#main tr[data-f="${fecha}"]`);
/* Cuenta regresiva de los cancelados (se borran solos a los 90 segundos de cancelarse) */
const mmss = seg => `${Math.floor(Math.max(0, seg) / 60)}:${String(Math.max(0, seg) % 60).padStart(2, "0")}`;
const listaFaltan = faltan => ((faltan || []).length ? `<ul>${faltan.map(f => `<li><span>${esc(f.nombre)} · ${esc(f.color)} · Talla ${esc(f.talla)}</span><b>Se necesitan ${f.pedido} · hay ${f.stock}</b></li>`).join("")}</ul>` : "");
async function vPedidos(m) {
  m.innerHTML = `<header class="top"><h1>Pedidos</h1><div class="top__acts"><button class="btn" type="button" id="pExcel">${I.bajar}Descargar Excel</button><button class="btn" type="button" id="pRef">${I.ref}Actualizar</button></div></header>
    <div class="card tope" id="pReglas" hidden></div>
    <div class="bar"><div class="tabs" id="pTabs"></div><label class="search">${I.buscar}<input class="inp" id="pQ" type="search" placeholder="Buscar código, nombre o celular" value="${esc(ped.q)}"></label></div>
    <div class="peds" id="pLista"><div class="loading">Cargando…</div></div>`;
  let lista = [], t;
  const cargar = async () => {
    const r = await api(`pedidos?estado=${ped.estado}&q=${encodeURIComponent(ped.q)}`);
    lista = r.pedidos;
    if (r.entrega) { C.reglas = { ...C.reglas, ...r.entrega }; pintarReglas(); } // reglas de entrega vigentes (se cambian en Entregas)
    const n = { ...r.cuenta, todos: Object.values(r.cuenta).reduce((a, b) => a + b, 0) };
    $("#pTabs").innerHTML = [["pendiente", "Por confirmar"], ["procede", "Confirmados"], ["cancelado", "Cancelados"], ["todos", "Todos"]]
      .map(([k, l]) => `<button type="button" data-e="${k}" class="${ped.estado === k ? "on" : ""}">${l} <b>${n[k] || 0}</b></button>`).join("");
    $("#pLista").innerHTML = lista.length ? lista.map(pedidoHTML).join("")
      : `<div class="empty"><b>${ped.q ? "Sin resultados" : ped.estado === "pendiente" ? "No hay pedidos por confirmar" : "No hay pedidos aquí"}</b>${ped.q ? "Prueba con otro código, nombre o celular." : ""}</div>`;
    $("#pExcel").disabled = !lista.length;
    const ahora = Date.now();
    $$("[data-elimina]").forEach(el => (el.dataset.hasta = ahora + +el.dataset.elimina * 1000));
  };
  await cargar();
  // Cada segundo: baja la cuenta regresiva; cuando un cancelado llega a 0, se vuelve a pedir la lista (el servidor lo borra en ese momento)
  let recargando = false;
  const reloj = setInterval(() => {
    if (!$("#pLista")) return clearInterval(reloj);
    let vencido = false;
    $$("[data-hasta]").forEach(el => {
      const seg = Math.ceil((+el.dataset.hasta - Date.now()) / 1000), t = el.querySelector("span");
      if (seg <= 0) { vencido = true; t.textContent = "Eliminando…"; } else t.textContent = `Se elimina en ${mmss(seg)}`;
    });
    if (vencido && !recargando) { recargando = true; setTimeout(() => cargar().then(badges).catch(() => {}).finally(() => (recargando = false)), 1500); }
  }, 1000);
  $("#pRef").addEventListener("click", () => cargar().then(badges).catch(e => toast(msg(e))));
  $("#pExcel").addEventListener("click", () => excelPedidos(lista));
  $("#pTabs").addEventListener("click", e => { const b = e.target.closest("[data-e]"); if (b) { ped.estado = b.dataset.e; cargar().catch(x => toast(msg(x))); } });
  $("#pQ").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => { ped.q = e.target.value.trim(); cargar().catch(x => toast(msg(x))); }, 300); });
  $("#pLista").addEventListener("click", async e => {
    const b = e.target.closest("[data-accion]"); if (!b) return;
    const p = lista.find(x => x.codigo === b.closest(".ped").dataset.cod); if (!p) return;
    if (b.dataset.accion === "editar") { if (await editarPedido(p)) { await cargar().catch(() => {}); badges(); } return; }
    if (["siguiente", "atras", "reprogramar", "aceptado", "reto", "retofalta"].includes(b.dataset.accion)) {
      if (await accionSeguimiento(p, b.dataset.accion)) { await cargar().catch(() => {}); badges(); }
      return;
    }
    if (b.dataset.accion === "reserva") {
      const r = await elegirReserva(p, p.origen_stock, "cambiar");
      if (!r) return;
      try {
        const x = await api(`pedidos/${p.codigo}/reserva`, { method: "POST", body: r });
        toast(r.quitar ? `Pedido ${p.codigo}: se liberó su cupo.` : `Pedido ${p.codigo}: entrega ${reservaTxt(x.pedido.reserva)}.`);
      } catch (x) {
        if (x.codigo === "sin_cupo") await avisar("Ese bloque se llenó", "<p>Otro pedido tomó el último cupo. Vuelve a intentarlo y elige otro bloque.</p>");
        else toast(msg(x));
      }
      await cargar().catch(() => {}); return;
    }
    if (b.dataset.accion === "entregado" || b.dataset.accion === "no-entregado") {
      const si = b.dataset.accion === "entregado";
      b.disabled = true;
      try { await api(`pedidos/${p.codigo}/entregado`, { method: "POST", body: { entregado: si } }); toast(si ? `Pedido ${p.codigo} marcado como entregado. El cliente ya lo ve en Mis pedidos.` : `Pedido ${p.codigo}: se quitó «Entregado».`); }
      catch (x) { toast(msg(x)); }
      await cargar().catch(() => {}); return;
    }
    if (b.dataset.accion === "eliminar") {
      if (!(await confirmar(`¿Eliminar el pedido ${p.codigo}?`, "<p>Se borra para siempre, con sus prendas. No se puede deshacer.</p>", "Sí, eliminar", "btn--bad"))) return;
      try { await api(`pedidos/${p.codigo}/eliminar`, { method: "POST" }); toast(`Pedido ${p.codigo} eliminado.`); }
      catch (x) { toast(msg(x)); }
      await cargar().catch(() => {}); badges(); return;
    }
    let origen = null, entrega = null;
    if (b.dataset.accion === "procede") {
      // ¿De dónde sale? Almacén: baja el virtual y el físico · Proveedor: solo el virtual
      const linea = i => `<li><span>${esc(i.nombre)} · ${esc(i.color)} · Talla ${esc(i.talla)} × ${i.cantidad}</span><b>Virtual ${i.stock == null ? "sin cargar" : i.stock < i.cantidad ? `solo hay ${i.stock}` : `${i.stock} → ${i.stock - i.cantidad}`} · Físico ${i.fisico == null ? "sin cargar" : i.fisico}</b></li>`;
      origen = await ventana({
        titulo: `¿De dónde sale el pedido ${p.codigo}?`, ancho: true,
        html: `<ul>${p.items.map(linea).join("")}</ul><p><b>Sale de mi almacén:</b> baja el stock virtual y el físico.<br><b>Lo envía el proveedor:</b> solo baja el stock virtual.</p>`,
        acciones: [{ t: "Volver", v: null }, { t: `${I.caja}Lo envía el proveedor`, clase: "btn--dark", v: "proveedor" }, { t: `${I.stock}Sale de mi almacén`, clase: "btn--pri", v: "almacen" }],
      });
      if (!origen) return;
      if (p.entrega.tipo !== "provincia" && p.entrega.tipo !== "recojo") {
        entrega = await elegirReserva(p, origen, "aprobar");
        if (entrega === false) return;
      }
    } else if (!(await confirmar(`¿Cancelar el pedido ${p.codigo}?`, `<p>El stock no cambia. El pedido se eliminará para siempre en 1 minuto y medio.</p>${p.cupon && p.cupon.aplicado ? "<p>Usó un cupón: el cliente recupera sus puntos.</p>" : ""}`, "Sí, cancelar", "btn--bad"))) return;
    try {
      await api(`pedidos/${p.codigo}`, { method: "POST", body: { accion: b.dataset.accion, origen, ...(entrega ? { entrega } : {}) } });
      toast(b.dataset.accion === "procede" ? `Pedido ${p.codigo} confirmado ${DESDE[origen]}.${entrega ? ` Entrega ${reservaTxt(entrega)}.` : ""} El stock ya se actualizó.` : `Pedido ${p.codigo} cancelado. Se eliminará en 1 minuto y medio.`);
    } catch (x) {
      if (x.codigo === "sin_cupo") await avisar("Ese bloque se llenó", "<p>Otro pedido tomó el último cupo de ese bloque. El pedido sigue por confirmar y no se descontó nada: vuelve a pulsar «Procede» y elige otro bloque.</p>");
      else if (x.codigo === "bloque_pasado") await avisar("Ese bloque ya no da tiempo", "<p>Ya pasó la hora (con la preparación mínima). El pedido sigue por confirmar: vuelve a pulsar «Procede» y elige otro bloque.</p>");
      else if (x.codigo === "sin_stock") await avisar("No hay stock virtual suficiente", `<p>El pedido sigue por confirmar y no se descontó nada.</p>${listaFaltan(x.data.faltan)}`);
      else if (x.codigo === "sin_stock_fisico") await avisar("No hay stock físico suficiente", `<p>El pedido sigue por confirmar y no se descontó nada. Registra una entrada en Stock › Físico o elige «Lo envía el proveedor».</p>${listaFaltan(x.data.faltan)}`);
      else toast(msg(x));
    }
    await cargar().catch(() => {}); badges();
  });
}
/* ---------- Editar un pedido por confirmar: prendas, talla, color, cantidad, precio, descuento y envío ---------- */
async function editarPedido(p) {
  try { await cargarInv(); } catch (x) { toast(msg(x)); return false; }
  const lineas = p.items.map(i => ({ slug: i.slug, nombre: i.nombre, color: i.color, talla: i.talla, cantidad: i.cantidad, precio: i.precio }));
  const tipo = p.entrega.tipo, num = v => (v === "" || v == null ? null : +v);
  // Mismas reglas que el carrito: domicilio S/10 (gratis llevando 2 prendas o más), recojo gratis, provincia o sin datos: a coordinar
  const cup = p.cupon && p.cupon.aplicado ? p.cupon : null;
  const unidades = () => lineas.reduce((s, l) => s + (+l.cantidad || 0), 0);
  const envioAuto = () => (tipo === "domicilio" ? (unidades() >= C.envioGratisPrendas || (cup && cup.tipo === "envio") ? 0 : C.envio) : tipo === "recojo" ? 0 : null);
  // Mismo cálculo que el servidor: el cupón se vuelve a calcular con las prendas nuevas (monto o % sobre prendas menos el descuento aparte)
  const cuponDesc = (sub, desc) => { if (!cup || cup.tipo === "envio") return 0; const base = Math.max(0, r2(sub - desc)); return cup.tipo === "monto" ? Math.min(cup.valor, base) : r2((base * cup.valor) / 100); };
  const sinEnvio = tipo === "provincia" ? `Tarifa ${C.courier}` : "A coordinar";
  let manual = (p.envio ?? null) !== envioAuto(); // si alguien ya lo escribió a mano, se respeta
  const subtotal = () => r2(lineas.reduce((s, l) => s + (l.precio || 0) * l.cantidad, 0));
  const nombreDe = l => (PROD[l.slug] ? PROD[l.slug].name : l.nombre);
  const coloresDe = slug => (PROD[slug] ? PROD[slug].colors.map(c => c[0]).filter(c => PROD[slug].sizes.some(t => varDe(slug, c, t))) : []);
  const tallasDe = (slug, color) => (PROD[slug] ? PROD[slug].sizes.filter(t => varDe(slug, color, t)) : []);
  const opts = (lista, valor) => (lista.length ? lista : [valor]).map(x => `<option value="${esc(x)}"${x === valor ? " selected" : ""}>${esc(x)}</option>`).join("");
  const stockTxt = l => {
    const v = varDe(l.slug, l.color, l.talla);
    if (!v) return `<span class="neg">Esta talla ya no está en la tienda</span>`;
    const falta = v.stock != null && l.cantidad > v.stock;
    return `${falta ? `<span class="neg">No alcanza el stock virtual · </span>` : ""}Virtual ${v.stock ?? "sin cargar"} · Físico ${v.fisico ?? "sin cargar"}`;
  };
  const filaHTML = (l, i) => `<div class="edl" data-i="${i}">
      <div class="edl__prd prd"><img src="${imgDe(l.slug, l.color)}" alt="" loading="lazy"><b>${esc(nombreDe(l))}</b></div>
      <div class="edl__color" data-l="Color"><select class="sel" data-f="color" aria-label="Color de ${esc(nombreDe(l))}">${opts(coloresDe(l.slug), l.color)}</select></div>
      <div class="edl__talla" data-l="Talla"><select class="sel" data-f="talla" aria-label="Talla de ${esc(nombreDe(l))}">${opts(tallasDe(l.slug, l.color), l.talla)}</select></div>
      <div class="edl__cant" data-l="Cantidad"><input class="inp" data-f="cantidad" inputmode="numeric" autocomplete="off" value="${l.cantidad}" aria-label="Cantidad de ${esc(nombreDe(l))}"></div>
      <div class="edl__precio" data-l="Precio"><label class="money"><span>S/</span><input class="inp" data-f="precio" inputmode="decimal" autocomplete="off" value="${l.precio ?? ""}" placeholder="0.00" aria-label="Precio de ${esc(nombreDe(l))}"></label></div>
      <div class="edl__imp" data-imp>${money((l.precio || 0) * l.cantidad)}</div>
      <button class="edl__x lin__x" type="button" data-quitar aria-label="Quitar ${esc(nombreDe(l))}">${I.x}</button>
      <p class="edl__stk" data-stk>${stockTxt(l)}</p>
    </div>`;
  const html = `<div class="frm">
    <p class="frm__lead">El stock no cambia ahora: se descuenta recién cuando confirmas el pedido.</p>
    <div class="edl edl--head"><span class="edl__prd">Prenda</span><span class="edl__color">Color</span><span class="edl__talla">Talla</span><span class="edl__cant">Cant.</span><span class="edl__precio">Precio</span><span class="edl__imp">Importe</span></div>
    <div id="edLineas"></div>
    <div class="add add--2">${selPrendas("edP")}<button class="btn" type="button" id="edAdd">${I.mas}Agregar prenda</button></div>
    <div class="ed-tot">
      <div class="ed-tot__f"><span>Subtotal</span><b id="edSub"></b></div>
      <div class="ed-tot__f"><label for="edDesc">${cup ? "Otro descuento" : "Descuento"}</label><label class="money"><span>S/</span><input class="inp" id="edDesc" inputmode="decimal" autocomplete="off" value="${descAparte(p) || ""}" placeholder="0.00"></label></div>
      ${cup ? `<div class="ed-tot__f"><span>Cupón ${esc(cup.nombre)}</span><b id="edCup"></b></div>` : ""}
      <div class="ed-tot__f"><label for="edEnv">Envío</label><label class="money"><span>S/</span><input class="inp" id="edEnv" inputmode="decimal" autocomplete="off" value="${p.envio ?? ""}" placeholder="${esc(sinEnvio)}"></label></div>
      <p class="ed-tot__nota" id="edEnvNota"></p>
      <div class="ed-tot__f ed-tot__f--total"><span>Total</span><b id="edTot"></b></div>
    </div>
    <div class="alert alert--bad" id="edErr" hidden></div></div>`;
  const decimal = inp => { const s = inp.value.replace(",", ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"); if (s !== inp.value) inp.value = s; return s; };
  const totales = d => {
    const sub = subtotal();
    if (!manual) { const e = envioAuto(); $("#edEnv", d).value = e == null ? "" : e; }
    const env = num($("#edEnv", d).value) || 0;
    $("#edSub", d).textContent = money(sub);
    $("#edEnvNota", d).innerHTML = manual
      ? `Envío escrito a mano. <button type="button" class="lnk-btn" id="edEnvAuto">Calcularlo solo</button>`
      : tipo === "domicilio" ? `Se calcula solo: S/${C.envio}, gratis llevando ${C.envioGratisPrendas} prendas o más. Puedes escribir otro monto.`
      : tipo === "recojo" ? "Recojo en tienda: sin costo de envío." : `${esc(sinEnvio)}: escríbelo aquí si ya lo sabes.`;
    const desc = num($("#edDesc", d).value) || 0, cd = cuponDesc(sub, desc);
    if (cup) $("#edCup", d).textContent = cup.tipo === "envio" ? (tipo === "domicilio" && !manual ? "Envío gratis" : "Envío gratis (no aplica con envío a mano)") : "−" + money(cd);
    $("#edTot", d).textContent = money(sub - desc - cd + env);
  };
  const pintar = d => { $("#edLineas", d).innerHTML = lineas.length ? lineas.map(filaHTML).join("") : `<p class="vacio">El pedido no tiene prendas. Agrega al menos una.</p>`; totales(d); };
  const r = await ventana({
    titulo: `Editar pedido ${p.codigo}`, ancho: true, fijo: true, html,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Guardar cambios`, clase: "btn--pri", v: true, antes: async d => {
      const err = $("#edErr", d), mal = h => { err.innerHTML = h; err.hidden = false; err.scrollIntoView({ block: "nearest", behavior: "smooth" }); return false; };
      if (!lineas.length) return mal("El pedido tiene que tener al menos una prenda. Si el cliente ya no quiere nada, mejor cancela el pedido.");
      const malCant = lineas.find(l => !(l.cantidad >= 1 && l.cantidad <= 20));
      if (malCant) return mal(`Revisa la cantidad de ${esc(nombreDe(malCant))}: de 1 a 20.`);
      const sinPrecio = lineas.find(l => l.precio == null);
      if (sinPrecio) return mal(`Pon el precio de ${esc(nombreDe(sinPrecio))}.`);
      // La misma prenda, color, talla y precio en dos líneas se junta en una
      const items = [];
      for (const l of lineas) {
        const y = items.find(x => x.slug === l.slug && x.color === l.color && x.talla === l.talla && x.precio === l.precio);
        if (y) y.cantidad += l.cantidad; else items.push({ slug: l.slug, color: l.color, talla: l.talla, cantidad: l.cantidad, precio: l.precio });
      }
      if (items.some(i => i.cantidad > 20)) return mal("Máximo 20 unidades de la misma prenda, color y talla.");
      const desc = num($("#edDesc", d).value) || 0;
      if (desc > subtotal()) return mal(MSG.descuento_invalido);
      const env = $("#edEnv", d).value;
      try {
        const res = await api(`pedidos/${p.codigo}/editar`, { method: "POST", body: { items, descuento: desc, envio: env === "" ? null : +env, envio_manual: manual } });
        toast(`Pedido ${p.codigo} actualizado. Nuevo total: ${money(res.pedido.total)}.`);
        return true;
      } catch (x) {
        if (x.codigo === "ya_procesado") return mal("Este pedido ya fue confirmado o cancelado, así que ya no se puede editar.");
        return mal(esc(msg(x)));
      }
    } }],
    alAbrir: d => {
      pintar(d);
      const L = $("#edLineas", d), linea = el => { const f = el.closest(".edl"); return f ? [f, lineas[+f.dataset.i]] : [null, null]; };
      L.addEventListener("change", e => {
        const [f, l] = linea(e.target); if (!l) return;
        if (e.target.dataset.f === "color") {
          l.color = e.target.value; const ts = tallasDe(l.slug, l.color); if (!ts.includes(l.talla)) l.talla = ts[0];
          f.outerHTML = filaHTML(l, +f.dataset.i);
        }
        if (e.target.dataset.f === "talla") { l.talla = e.target.value; $("[data-stk]", f).innerHTML = stockTxt(l); }
      });
      L.addEventListener("input", e => {
        const [f, l] = linea(e.target); if (!l) return;
        if (e.target.dataset.f === "cantidad") { const s = e.target.value.replace(/\D/g, "").slice(0, 2); if (s !== e.target.value) e.target.value = s; l.cantidad = +s || 0; $("[data-stk]", f).innerHTML = stockTxt(l); }
        if (e.target.dataset.f === "precio") { const s = decimal(e.target); l.precio = s === "" ? null : +s; }
        $("[data-imp]", f).textContent = money((l.precio || 0) * l.cantidad); totales(d);
      });
      L.addEventListener("click", e => { const b = e.target.closest("[data-quitar]"); if (!b) return; lineas.splice(+b.closest(".edl").dataset.i, 1); pintar(d); });
      $("#edAdd", d).addEventListener("click", () => {
        const slug = $("#edP", d).value; if (!slug) return toast("Elige la prenda que quieres agregar.");
        const color = coloresDe(slug)[0], talla = color && tallasDe(slug, color)[0];
        if (!talla) return toast("Esta prenda todavía no tiene tallas en el panel.");
        lineas.push({ slug, nombre: PROD[slug].name, color, talla, cantidad: 1, precio: INV[slug].precio });
        pintar(d); $("#edP", d).value = "";
        const nueva = $(`.edl[data-i="${lineas.length - 1}"]`, d);
        if (nueva) { nueva.scrollIntoView({ block: "nearest", behavior: "smooth" }); $("select", nueva).focus(); }
      });
      $("#edDesc", d).addEventListener("input", e => { decimal(e.target); totales(d); });
      $("#edEnv", d).addEventListener("input", e => { decimal(e.target); manual = true; totales(d); });
      d.addEventListener("click", e => { if (e.target.id === "edEnvAuto") { manual = false; totales(d); } });
    },
  });
  return r === true;
}
/* Excel de los pedidos de la pestaña abierta: un pedido por fila y, aparte, cada prenda */
function excelPedidos(lista) {
  const pedidos = lista.map(p => {
    const g = ganPedido(p), u = p.items.reduce((s, i) => s + i.cantidad, 0);
    return [p.codigo, p.fecha, ESTADO[p.estado], p.cliente.nombre || "", p.cliente.celular || "", p.cliente.email || "", ENTREGA[p.entrega.tipo] || "A coordinar",
      p.origen_stock ? (p.origen_stock === "almacen" ? "Almacén" : "Proveedor") : "", u, p.subtotal, p.descuento || 0, p.envio, p.total,
      g ? r2(g.costo) : null, g ? r2(g.g) : null, g && g.venta ? g.g / g.venta : null];
  });
  const prendas = lista.flatMap(p => p.items.map(i => [p.codigo, p.fecha, ESTADO[p.estado], i.nombre, i.color, i.talla, i.cantidad, i.precio, r2(i.precio * i.cantidad), i.costo, i.costo == null ? null : r2(i.costo * i.cantidad)]));
  const suma = (filas, col) => r2(filas.reduce((s, f) => s + (f[col] || 0), 0));
  excel(`pedidos-${ped.estado}`, [
    { nombre: "Pedidos", columnas: [{ t: "Código", ancho: 11 }, { t: "Fecha", ancho: 17, f: "d" }, { t: "Estado", ancho: 12 }, { t: "Cliente", ancho: 26 }, { t: "Celular", ancho: 13 }, { t: "Correo", ancho: 28 }, { t: "Entrega", ancho: 18 },
      { t: "Sale de", ancho: 11 }, { t: "Unidades", ancho: 10, f: "n" }, { t: "Subtotal (S/)", ancho: 13, f: "s" }, { t: "Descuento (S/)", ancho: 14, f: "s" }, { t: "Envío (S/)", ancho: 11, f: "s" }, { t: "Total (S/)", ancho: 12, f: "s" },
      { t: "Costo de prendas (S/)", ancho: 19, f: "s" }, { t: "Ganancia (S/)", ancho: 14, f: "s" }, { t: "Margen", ancho: 9, f: "p" }],
      filas: pedidos, total: ["Total", null, null, null, null, null, null, null, suma(pedidos, 8), suma(pedidos, 9), suma(pedidos, 10), suma(pedidos, 11), suma(pedidos, 12), suma(pedidos, 13), suma(pedidos, 14), null] },
    { nombre: "Prendas", columnas: [{ t: "Código", ancho: 11 }, { t: "Fecha", ancho: 17, f: "d" }, { t: "Estado", ancho: 12 }, { t: "Prenda", ancho: 34 }, { t: "Color", ancho: 16 }, { t: "Talla", ancho: 8 },
      { t: "Cantidad", ancho: 10, f: "n" }, { t: "Precio (S/)", ancho: 12, f: "s" }, { t: "Venta (S/)", ancho: 12, f: "s" }, { t: "Costo unitario (S/)", ancho: 17, f: "s" }, { t: "Costo total (S/)", ancho: 15, f: "s" }],
      filas: prendas, total: ["Total", null, null, null, null, null, suma(prendas, 6), null, suma(prendas, 8), null, suma(prendas, 10)] },
  ]);
}

/* =========================================================
   INVENTARIO (stock y productos): base de datos + datos de la tienda
   ========================================================= */
let INV = {};
async function cargarInv() {
  const r = await api("inventario");
  INV = Object.fromEntries(r.productos.map(p => [p.slug, { ...p, vars: Object.fromEntries(p.variantes.map(v => [v.color + "|" + v.talla, v])) }]));
}
/* Prendas o tallas de la tienda que todavía no están en la base (se agregan al publicar) */
function desfase() {
  let n = 0;
  PRODUCTS.forEach(p => { const d = INV[p.slug]; p.colors.forEach(([c]) => p.sizes.forEach(t => { if (!d || !d.vars[c + "|" + t]) n++; })); });
  return n ? `<p class="alert alert--warn">Hay ${plural(n, "talla nueva", "tallas nuevas")} de la tienda que todavía no está en el panel. Aparecen solas al publicar.</p>` : "";
}
const filtroLinea = (sel, valor) => `<select class="sel" id="${sel}"><option value="">Todas las líneas</option>${Object.values(LINES).map(l => `<option value="${l.slug}"${valor === l.slug ? " selected" : ""}>${esc(l.collab || l.name)}</option>`).join("")}</select>`;
/* Tipos de prenda de la línea elegida, como botones de un toque (aparecen al elegir una línea) */
function chipsCat(linea, valor) {
  const cats = linea ? CATS.filter(c => c.linea === linea && PRODUCTS.some(p => p.cat === c.slug)) : [];
  const chip = (slug, t) => `<button type="button" data-cat="${slug}" class="${valor === slug ? "on" : ""}" aria-pressed="${valor === slug}">${esc(t)}</button>`;
  return cats.length > 1 ? chip("", "Todas") + cats.map(c => chip(c.slug, c.name)).join("") : "";
}
/* Filtro por tipo de prenda: f = { linea, cat } (stkF o prF) · al tocar un botón se marca y se vuelve a pintar la lista */
function usarChips(caja, f, pintar) {
  caja.addEventListener("click", e => {
    const b = e.target.closest("[data-cat]"); if (!b || b.dataset.cat === f.cat) return;
    f.cat = b.dataset.cat; caja.innerHTML = chipsCat(f.linea, f.cat); pintar();
  });
}
const buscaTexto = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/* =========================================================
   EXCEL (.xlsx de verdad, sin librerías)
   hojas: [{ nombre, columnas: [{ t, ancho, f }], filas: [[...]], total: [...] }]
   f: "s" soles (2 decimales) · "n" entero · "p" porcentaje (0.25 = 25%) · "d" fecha y hora de Perú
   ========================================================= */
const r2 = n => Math.round(n * 100) / 100;
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
/* Zip sin comprimir (así es un .xlsx por dentro) */
function zipBlob(archivos, tipo) {
  const enc = new TextEncoder(), loc = [], cen = []; let off = 0;
  const poner = (dv, campos) => campos.forEach(([o, v, z]) => (z === 4 ? dv.setUint32(o, v, true) : dv.setUint16(o, v, true)));
  for (const [nombre, texto] of archivos) {
    const n = enc.encode(nombre), d = enc.encode(texto), crc = crc32(d);
    const h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    poner(h, [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x800, 2], [12, 0x21, 2], [14, crc, 4], [18, d.length, 4], [22, d.length, 4], [26, n.length, 2]]);
    poner(c, [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x800, 2], [14, 0x21, 2], [16, crc, 4], [20, d.length, 4], [24, d.length, 4], [28, n.length, 2], [42, off, 4]]);
    loc.push(h, n, d); cen.push(c, n); off += 30 + n.length + d.length;
  }
  const tam = cen.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  poner(e, [[0, 0x06054b50, 4], [8, archivos.length, 2], [10, archivos.length, 2], [12, tam, 4], [16, off, 4]]);
  return new Blob([...loc, ...cen, e], { type: tipo });
}
const xe = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
const colX = i => { let s = ""; for (i++; i; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; };
const ESTILO = { s: 2, n: 3, p: 4, d: 9 }; // posiciones en cellXfs (+4 = la misma en negrita, para totales)
function hojaXML({ columnas, filas, total }) {
  const celda = (v, ci, ri, neg) => {
    if (v == null || v === "") return "";
    const r = colX(ci) + ri, f = columnas[ci].f;
    if (f === "d" && typeof v === "string") { const t = Date.parse(v); if (!isNaN(t)) return `<c r="${r}" s="9"><v>${(t - 5 * 3600e3) / 864e5 + 25569}</v></c>`; }
    if (f && f !== "d" && typeof v === "number" && isFinite(v)) return `<c r="${r}" s="${ESTILO[f] + (neg ? 4 : 0)}"><v>${v}</v></c>`;
    return `<c r="${r}" t="inlineStr"${neg ? ` s="5"` : ""}><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
  };
  const fila = (vals, ri, neg) => `<row r="${ri}">${vals.map((v, ci) => celda(v, ci, ri, neg)).join("")}</row>`;
  const cab = `<row r="1">${columnas.map((c, ci) => `<c r="${colX(ci)}1" t="inlineStr" s="1"><is><t>${xe(c.t)}</t></is></c>`).join("")}</row>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">`
    + `<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    + `<cols>${columnas.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.ancho || 14}" customWidth="1"/>`).join("")}</cols>`
    + `<sheetData>${cab}${filas.map((f, i) => fila(f, i + 2)).join("")}${total ? fila(total, filas.length + 2, true) : ""}</sheetData></worksheet>`;
}
function excel(archivo, hojas) {
  const X = "http://schemas.openxmlformats.org/spreadsheetml/2006/main", R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", P = "http://schemas.openxmlformats.org/package/2006/relationships";
  const cab = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;
  // 0 normal · 1 encabezado · 2 soles · 3 entero · 4 % · 5 texto negrita · 6 soles negrita · 7 entero negrita · 8 % negrita · 9 fecha
  const xfs = [[0, 0, 0], [0, 1, 2], [4, 0, 0], [3, 0, 0], [164, 0, 0], [0, 1, 0], [4, 1, 0], [3, 1, 0], [164, 1, 0], [165, 0, 0]];
  const estilos = `${cab}<styleSheet xmlns="${X}"><numFmts count="2"><numFmt numFmtId="164" formatCode="0.0%"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy hh:mm"/></numFmts>`
    + `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>`
    + `<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDDE8E7"/><bgColor indexed="64"/></patternFill></fill></fills>`
    + `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
    + `<cellXfs count="${xfs.length}">${xfs.map(([nf, fo, fi]) => `<xf numFmtId="${nf}" fontId="${fo}" fillId="${fi}" borderId="0" xfId="0"${nf ? ` applyNumberFormat="1"` : ""}${fo ? ` applyFont="1"` : ""}${fi ? ` applyFill="1"` : ""}/>`).join("")}</cellXfs>`
    + `<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  const archivos = [
    ["[Content_Types].xml", `${cab}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>`
      + `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>`
      + `${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", `${cab}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `${cab}<workbook xmlns="${X}" xmlns:r="${R}"><sheets>${hojas.map((h, i) => `<sheet name="${xe(h.nombre.replace(/[\\/?*[\]:]/g, " ").slice(0, 31))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", `${cab}<Relationships xmlns="${P}">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${hojas.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", estilos],
    ...hojas.map((h, i) => [`xl/worksheets/sheet${i + 1}.xml`, hojaXML(h)]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(zipBlob(archivos, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
  a.download = `${archivo}-${diaLima(new Date())}.xlsx`; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast("Excel descargado.");
}

/* =========================================================
   STOCK: virtual (lo que ve la tienda) y físico (tu almacén, solo panel)
   ========================================================= */
const stkF = { linea: "", cat: "", q: "", modo: "virtual" };
const CAMPO = { virtual: "stock", fisico: "fisico" };
const varDe = (slug, color, talla) => (INV[slug] && INV[slug].vars[color + "|" + talla]) || null;
async function vStock(m) {
  await cargarInv();
  const cambios = new Map(); // "slug|color|talla" → nuevo valor del stock abierto (número o null = sin cargar)
  sucio = () => cambios.size > 0;
  m.innerHTML = `<header class="top"><h1>Stock</h1><div class="top__acts" id="sActs"></div></header>
    ${desfase()}
    <div class="bar"><div class="tabs" id="sModo"></div><p class="bar__nota" id="sNota"></p></div>
    <section class="kpis" id="sKpis"></section>
    <div class="bar">${filtroLinea("sLinea", stkF.linea)}<label class="search">${I.buscar}<input class="inp" id="sQ" type="search" placeholder="Buscar prenda o color" value="${esc(stkF.q)}"></label></div>
    <div class="chips" id="sCats" role="group" aria-label="Tipo de prenda">${chipsCat(stkF.linea, stkF.cat)}</div>
    <div id="sLista"></div>
    <div class="savebar" id="saveBar"><b id="sN"></b><div style="display:flex;gap:10px"><button class="btn btn--ghost" type="button" id="sDesc">Descartar</button><button class="btn btn--pri" type="button" id="sGuardar">${I.check}Guardar cambios</button></div></div>`;
  const fis = () => stkF.modo === "fisico";
  const orig = k => { const [s, c, t] = k.split("|"); const v = varDe(s, c, t); return v ? v[CAMPO[stkF.modo]] : null; };
  const valor = k => (cambios.has(k) ? cambios.get(k) : orig(k));
  const total = p => p.colors.reduce((n, [c]) => n + p.sizes.reduce((x, t) => x + (valor(`${p.slug}|${c}|${t}`) || 0), 0), 0);
  const kpis = () => {
    let u = 0, val = 0, agot = 0, sinCargar = 0; const sinCosto = new Set();
    PRODUCTS.forEach(p => { const d = INV[p.slug]; if (!d) return; p.colors.forEach(([c]) => p.sizes.forEach(t => {
      const v = d.vars[c + "|" + t]; if (!v) return; const x = v[CAMPO[stkF.modo]];
      if (x == null) { sinCargar++; return; }
      u += x; if (x === 0) agot++;
      if (fis() && x > 0) { if (d.costo == null) sinCosto.add(p.slug); else val += x * d.costo; }
    })); });
    $("#sKpis").innerHTML = fis()
      ? `<div class="kpi"><span>Unidades en tu almacén</span><b>${u}</b></div>
         <div class="kpi"><span>Valor del inventario</span><b>${money(val)}</b><em>A precio de costo</em></div>
         <a class="kpi${sinCosto.size ? " kpi--warn" : ""}" href="#productos"><span>Prendas sin costo</span><b>${sinCosto.size}</b><em>${sinCosto.size ? "Ponles costo en Productos" : "Todas tienen costo"}</em></a>`
      : `<div class="kpi"><span>Unidades en la tienda</span><b>${u}</b></div>
         <div class="kpi${agot ? " kpi--warn" : ""}"><span>Tallas agotadas</span><b>${agot}</b></div>
         <div class="kpi"><span>Tallas sin cargar</span><b>${sinCargar}</b><em>Se venden sin límite</em></div>`;
  };
  const cabeza = () => {
    $("#sModo").innerHTML = [["virtual", "Stock virtual"], ["fisico", "Stock físico"]].map(([k, l]) => `<button type="button" data-m="${k}" class="${stkF.modo === k ? "on" : ""}">${l}</button>`).join("");
    $("#sNota").textContent = fis() ? "Tu almacén. Solo lo ves tú. Baja cuando un pedido o una venta por mayor sale de tu almacén." : "Lo que la tienda muestra disponible. Baja cuando confirmas un pedido.";
    $("#sActs").innerHTML = `<button class="btn" type="button" data-a="hist">${I.hist}Historial</button>` + (fis()
      ? `<button class="btn" type="button" data-a="excel">${I.bajar}Descargar Excel</button><button class="btn" type="button" data-a="salida">${I.salida}Registrar salida</button><button class="btn btn--pri" type="button" data-a="entrada">${I.entrada}Registrar entrada</button>`
      : "");
    kpis();
  };
  const valorProd = p => (INV[p.slug].costo == null ? "" : `Costo ${money(INV[p.slug].costo)} · Valor <b>${money(total(p) * INV[p.slug].costo)}</b>`);
  // Colores apagados: no se ven en la tienda. El interruptor está en Stock virtual (lo que ve la tienda); en físico solo se avisa.
  const ocultos = p => new Set(INV[p.slug].ocultos || []);
  const avisoOcultos = (p, fuera) => (!fuera.size ? "" : `<span class="chip chip--off">${fuera.size >= p.colors.length ? "No se ve en la tienda" : plural(fuera.size, "color oculto", "colores ocultos")}</span>`);
  const colorCelda = (p, c, hex, off) => `<div class="stk__c${off ? " off" : ""}"><i style="background:${hex}"></i><span class="stk__cn">${esc(c)}${off ? "<small>Oculto en la tienda</small>" : ""}</span>${fis() ? ""
    : `<label class="sw" title="${off ? "Apagado: no se ve en la tienda. Toca para mostrarlo." : "Encendido: se ve en la tienda. Toca para ocultarlo."}"><input type="checkbox" data-color="${esc(c)}"${off ? "" : " checked"} aria-label="Mostrar ${esc(c)} de ${esc(p.name)} en la tienda"><b aria-hidden="true"></b></label>`}</div>`;
  const seccion = p => { const fuera = ocultos(p); return `<section class="stk" data-slug="${p.slug}">
        <div class="stk__head"><img src="${imgDe(p.slug)}" alt="" loading="lazy"><div class="stk__name"><h3>${esc(p.name)}</h3><p>${esc(lineName(p.linea))} · ${esc(catName(p.cat))}</p></div>
          ${avisoOcultos(p, fuera)}
          ${fis() ? (INV[p.slug].costo == null ? `<a class="chip chip--warn" href="#productos">Sin costo</a>` : `<span class="stk__val" data-val>${valorProd(p)}</span>`) : ""}
          <div class="stk__tot"><b data-tot>${total(p)}</b><span>unidades</span></div><button class="btn btn--sm" type="button" data-hist="${p.slug}">${I.hist}Historial</button></div>
        <div class="stk__grid${fis() ? "" : " stk__grid--sw"}" style="--n:${p.sizes.length}">
          <div class="stk__h">Color</div>${p.sizes.map(t => `<div class="stk__h">${esc(t)}</div>`).join("")}
          ${p.colors.map(([c, hex]) => colorCelda(p, c, hex, fuera.has(c)) + p.sizes.map(t => {
            const k = `${p.slug}|${c}|${t}`, v = valor(k), off = fuera.has(c) ? " off" : "";
            return varDe(p.slug, c, t)
              ? `<input data-k="${esc(k)}" inputmode="numeric" autocomplete="off" value="${v ?? ""}" placeholder="—" class="${cambios.has(k) ? "chg" : v === 0 ? "cero" : ""}${off}" aria-label="${esc(p.name)}, ${esc(c)}, talla ${esc(t)}">`
              : `<input disabled placeholder="—" aria-label="Talla aún no disponible">`;
          }).join("")).join("")}
        </div></section>`; };
  const pintar = () => {
    const q = buscaTexto(stkF.q);
    const lista = PRODUCTS.filter(p => INV[p.slug] && (!stkF.linea || p.linea === stkF.linea) && (!stkF.cat || p.cat === stkF.cat) &&
      (!q || buscaTexto(p.name + " " + p.colors.map(c => c[0]).join(" ")).includes(q)));
    $("#sLista").innerHTML = lista.length ? lista.map(seccion).join("")
      : `<div class="empty"><b>Sin resultados</b>Prueba con otro filtro.</div>`;
  };
  const barra = () => { $("#saveBar").classList.toggle("show", cambios.size > 0); $("#sN").textContent = `${plural(cambios.size, "cambio", "cambios")} sin guardar`; };
  const recargar = async () => { cambios.clear(); await cargarInv(); cabeza(); pintar(); barra(); };
  const descartar = async t => !cambios.size || confirmar("Tienes cambios sin guardar", `<p>Si ${t} ahora, se pierden los cambios que no guardaste.</p>`, "Seguir sin guardar", "btn--bad");
  cabeza(); pintar(); barra();

  $("#sModo").addEventListener("click", async e => {
    const b = e.target.closest("[data-m]"); if (!b || b.dataset.m === stkF.modo) return;
    if (!(await descartar("cambias de stock"))) return;
    cambios.clear(); stkF.modo = b.dataset.m; cabeza(); pintar(); barra();
  });
  $("#sActs").addEventListener("click", async e => {
    const a = e.target.closest("[data-a]"); if (!a) return;
    if (a.dataset.a === "hist") return historial("", stkF.modo);
    if (a.dataset.a === "excel") return excelInventario();
    if (!(await descartar("registras una " + a.dataset.a))) return;
    if (await movFisico(a.dataset.a)) await recargar().catch(x => toast(msg(x)));
  });
  $("#sLinea").addEventListener("change", e => { stkF.linea = e.target.value; stkF.cat = ""; $("#sCats").innerHTML = chipsCat(stkF.linea, ""); pintar(); });
  usarChips($("#sCats"), stkF, pintar);
  let t; $("#sQ").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => { stkF.q = e.target.value.trim(); pintar(); }, 200); });
  $("#sLista").addEventListener("input", e => {
    const inp = e.target, k = inp.dataset.k; if (!k) return;
    const limpio = inp.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 5);
    if (limpio !== inp.value) inp.value = limpio;
    const nuevo = limpio === "" ? null : +limpio;
    if (nuevo === orig(k)) cambios.delete(k); else cambios.set(k, nuevo);
    inp.classList.toggle("chg", cambios.has(k)); inp.classList.toggle("cero", !cambios.has(k) && nuevo === 0);
    const sec = inp.closest(".stk"), p = PROD[sec.dataset.slug];
    $("[data-tot]", sec).textContent = total(p);
    const vl = $("[data-val]", sec); if (vl) vl.innerHTML = valorProd(p);
    barra();
  });
  // Enter pasa a la siguiente casilla
  $("#sLista").addEventListener("keydown", e => {
    if (e.key !== "Enter" || !e.target.dataset.k) return;
    e.preventDefault(); const all = $$("#sLista input[data-k]:not(:disabled)"), i = all.indexOf(e.target);
    if (all[i + 1]) { all[i + 1].focus(); all[i + 1].select(); }
  });
  $("#sLista").addEventListener("focusin", e => { if (e.target.dataset.k) e.target.select(); });
  $("#sLista").addEventListener("click", e => { const b = e.target.closest("[data-hist]"); if (b) historial(b.dataset.hist, stkF.modo); });
  // Interruptor de un color: se guarda al instante (no usa "Guardar cambios" y no toca el stock)
  $("#sLista").addEventListener("change", async e => {
    const sw = e.target.closest("[data-color]"); if (!sw) return;
    const sec = sw.closest(".stk"), p = PROD[sec.dataset.slug], color = sw.dataset.color, visible = sw.checked;
    sw.disabled = true;
    try {
      const r = await api("colores", { method: "POST", body: { slug: p.slug, color, visible } });
      INV[p.slug].ocultos = r.ocultos;
      const actual = $("#sLista") && $(`.stk[data-slug="${p.slug}"]`, $("#sLista"));
      if (actual) actual.outerHTML = seccion(p);
      toast(visible ? `${p.name} · ${color}: ya se ve en la tienda.`
        : r.ocultos.length >= p.colors.length ? `${p.name}: apagaste todos sus colores, la prenda ya no se ve en la tienda.`
        : `${p.name} · ${color}: ya no se ve en la tienda. Su stock queda guardado.`);
    } catch (x) { sw.checked = !visible; sw.disabled = false; toast(msg(x)); }
  });
  $("#sDesc").addEventListener("click", () => { cambios.clear(); pintar(); barra(); });
  $("#sGuardar").addEventListener("click", async () => {
    const campo = CAMPO[stkF.modo];
    const lista = [...cambios].map(([k, v]) => { const [slug, color, talla] = k.split("|"); return { slug, color, talla, [campo]: v }; });
    $("#sGuardar").disabled = true;
    try {
      await api("stock", { method: "POST", body: { cambios: lista } });
      await recargar();
      toast(fis() ? `Stock físico guardado (${plural(lista.length, "talla", "tallas")}). Queda en el historial como conteo.` : `Stock virtual guardado (${plural(lista.length, "talla", "tallas")}). Ya se ve en la tienda.`);
    } catch (x) { toast(msg(x)); }
    $("#sGuardar").disabled = false;
  });
}

/* ---------- Entradas y salidas del almacén ---------- */
const SALIDA = { merma: "Merma", danado: "Prenda dañada", devolucion: "Devolución al proveedor", otro: "Otro" };
function selPrendas(id) {
  const g = {}; PRODUCTS.filter(p => INV[p.slug]).forEach(p => (g[lineName(p.linea) || "Otras"] ||= []).push(p));
  return `<select class="sel" id="${id}"><option value="">Elige la prenda</option>${Object.entries(g).map(([l, ps]) => `<optgroup label="${esc(l)}">${ps.map(p => `<option value="${p.slug}">${esc(p.name)}</option>`).join("")}</optgroup>`).join("")}</select>`;
}
/* Guarda solo el costo de una prenda (el resto queda igual) */
async function guardarCosto(slug, costo) {
  const d = INV[slug];
  await api(`productos/${slug}`, { method: "POST", body: { precio: d.precio, precio_antes: d.precio_antes, costo, precio_mayor: d.precio_mayor, estado: d.estado, todos: false } });
}
async function movFisico(tipo) {
  const entrada = tipo === "entrada";
  let provs = [], slug = "";
  if (entrada) { try { provs = [...new Set((await api("movimientos?tipo=fisico")).movimientos.map(x => x.proveedor).filter(Boolean))]; } catch (_) {} }
  const grilla = () => {
    const p = PROD[slug];
    if (!p) return `<p class="vacio">Elige una prenda para poner las cantidades por color y talla.</p>`;
    return `<div class="stk__grid" style="--n:${p.sizes.length}"><div class="stk__h">Color</div>${p.sizes.map(t => `<div class="stk__h">${esc(t)}</div>`).join("")}
      ${p.colors.map(([c, hex]) => `<div class="stk__c"><i style="background:${hex}"></i>${esc(c)}</div>${p.sizes.map(t => {
        const v = varDe(slug, c, t);
        return v ? `<label class="cel"><input data-c="${esc(c)}" data-t="${esc(t)}" inputmode="numeric" autocomplete="off" placeholder="0" aria-label="${esc(c)}, talla ${esc(t)}"><em>Hay ${v.fisico ?? 0}</em></label>`
          : `<input disabled placeholder="—" aria-label="Talla aún no disponible">`;
      }).join("")}`).join("")}</div>`;
  };
  const html = `<div class="frm">
    <p class="frm__lead">${entrada ? "Prendas que llegan a tu almacén (compra al proveedor)." : "Prendas que salen de tu almacén sin venderse."}</p>
    <div class="f"><label for="mvP">Prenda</label>${selPrendas("mvP")}</div>
    <div class="f"><label>Cantidades</label><div id="mvG">${grilla()}</div></div>
    ${entrada ? `<div class="frm__2">
        <div class="f"><label for="mvCosto">Costo por prenda</label><label class="money"><span>S/</span><input class="inp" id="mvCosto" inputmode="decimal" autocomplete="off" placeholder="0.00"></label></div>
        <div class="f"><label for="mvProv">Proveedor</label><input class="inp" id="mvProv" maxlength="120" list="mvProvs" autocomplete="off" placeholder="Opcional"><datalist id="mvProvs">${provs.map(x => `<option value="${esc(x)}">`).join("")}</datalist></div>
      </div>
      <label class="chk" id="mvUsarW" hidden><input type="checkbox" id="mvUsar"><span id="mvUsarT"></span></label>`
    : `<div class="f"><label for="mvMot">Motivo</label><select class="sel" id="mvMot">${Object.entries(SALIDA).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div>`}
    <div class="f"><label for="mvNota">Nota</label><input class="inp" id="mvNota" maxlength="300" autocomplete="off" placeholder="Opcional"></div>
    <div class="alert alert--bad" id="mvErr" hidden></div></div>`;
  const costoActual = () => (INV[slug] ? INV[slug].costo : null);
  const revisarCosto = d => {
    const v = $("#mvCosto", d).value, c = costoActual(), w = $("#mvUsarW", d);
    w.hidden = !slug || v === "" || +v === c;
    if (!w.hidden) { $("#mvUsarT", d).textContent = c == null ? `Guardar S/${(+v).toFixed(2)} como costo de esta prenda` : `Cambiar el costo de esta prenda de ${money(c)} a S/${(+v).toFixed(2)}`; }
  };
  const r = await ventana({
    titulo: entrada ? "Registrar entrada" : "Registrar salida", ancho: true, fijo: true, html,
    acciones: [{ t: "Volver", v: false }, { t: entrada ? `${I.entrada}Registrar entrada` : `${I.salida}Registrar salida`, clase: entrada ? "btn--pri" : "btn--dark", v: true, antes: async d => {
      const err = $("#mvErr", d), mal = h => { err.innerHTML = h; err.hidden = false; err.scrollIntoView({ block: "nearest", behavior: "smooth" }); return false; };
      if (!slug) return mal("Elige la prenda.");
      const items = $$("#mvG input[data-t]", d).filter(i => +i.value > 0).map(i => ({ slug, color: i.dataset.c, talla: i.dataset.t, cantidad: +i.value }));
      if (!items.length) return mal("Pon la cantidad en al menos una talla.");
      const body = { tipo, items, nota: $("#mvNota", d).value.trim() };
      if (entrada) { const c = $("#mvCosto", d).value; body.costo_unitario = c === "" ? null : +c; body.proveedor = $("#mvProv", d).value.trim(); }
      else body.motivo = $("#mvMot", d).value;
      try {
        const res = await api("fisico", { method: "POST", body });
        let extra = "";
        if (entrada && !$("#mvUsarW", d).hidden && $("#mvUsar", d).checked) {
          try { await guardarCosto(slug, body.costo_unitario); extra = " y el costo de la prenda"; } catch (_) { extra = ", pero no se pudo cambiar el costo de la prenda"; }
        }
        toast(entrada ? `Entrada registrada: ${plural(res.unidades, "unidad", "unidades")} más en tu almacén${extra}.` : `Salida registrada: ${plural(res.unidades, "unidad", "unidades")} menos en tu almacén.`);
        return true;
      } catch (x) {
        if (x.codigo === "sin_stock_fisico") return mal(`No hay tantas en tu almacén.${listaFaltan(x.data.faltan)}`);
        return mal(esc(msg(x)));
      }
    } }],
    alAbrir: d => {
      $("#mvP", d).addEventListener("change", e => {
        slug = e.target.value; $("#mvG", d).innerHTML = grilla();
        if (entrada) { const c = costoActual(); $("#mvCosto", d).value = c == null ? "" : c; $("#mvUsar", d).checked = c == null; revisarCosto(d); }
        const i = $("#mvG input:not(:disabled)", d); if (i) i.focus();
      });
      $("#mvG", d).addEventListener("input", e => { const i = e.target; if (!i.dataset.t) return; const s = i.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 4); if (s !== i.value) i.value = s; });
      if (entrada) $("#mvCosto", d).addEventListener("input", e => {
        const s = e.target.value.replace(",", ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"); if (s !== e.target.value) e.target.value = s;
        revisarCosto(d);
      });
      setTimeout(() => $("#mvP", d).focus(), 80);
    },
  });
  return r === true;
}

/* ---------- Historial (kardex) del stock virtual y físico ---------- */
const MOTIVO = { ajuste: "Ajuste a mano", conteo: "Conteo", venta: "Pedido", venta_mayor: "Venta por mayor", entrada: "Entrada", merma: "Merma", danado: "Prenda dañada", devolucion: "Devolución al proveedor", otro: "Otro", directo: "Cambio directo" };
const TIPO_STK = { virtual: "Virtual", fisico: "Físico" };
async function historial(slug, tipo = "") {
  let filtro = tipo;
  const cargar = async () => (await api(`movimientos?tipo=${filtro}${slug ? `&slug=${encodeURIComponent(slug)}` : ""}`)).movimientos;
  let movs = await cargar().catch(e => (toast(msg(e)), null));
  if (!movs) return;
  const detalle = x => [x.pedido ? `${x.pedido}${x.origen_stock ? ` (${x.origen_stock === "almacen" ? "almacén" : "proveedor"})` : ""}` : "",
    x.costo_unitario != null ? `Costo ${money(x.costo_unitario)}` : "", x.proveedor, x.nota].filter(Boolean).map(esc).join(" · ");
  const tabla = () => (movs.length
    ? `<div class="wrap-tbl"><table class="tbl"><thead><tr><th>Fecha</th>${slug ? "" : "<th>Prenda</th>"}<th>Color</th><th>Talla</th><th>Stock</th><th class="num">Cantidad</th><th>Motivo</th><th>Quién</th></tr></thead><tbody>${movs.map(x => {
        const dif = (x.despues ?? 0) - (x.antes ?? 0);
        return `<tr><td>${fFecha(x.fecha)}</td>${slug ? "" : `<td>${esc(x.nombre || x.slug)}</td>`}<td>${esc(x.color)}</td><td>${esc(x.talla)}</td>
          <td><span class="chip${x.tipo === "fisico" ? " chip--teal" : ""}">${TIPO_STK[x.tipo] || x.tipo}</span></td>
          <td class="num">${x.antes ?? "—"} → <b>${x.despues ?? "—"}</b>${x.despues != null && dif ? ` <span class="dif ${dif > 0 ? "mas" : "menos"}">${dif > 0 ? "+" : "−"}${Math.abs(dif)}</span>` : ""}</td>
          <td>${MOTIVO[x.motivo] || esc(x.motivo)}${detalle(x) ? `<small class="sub">${detalle(x)}</small>` : ""}</td><td>${esc(x.admin || "—")}</td></tr>`;
      }).join("")}</tbody></table></div>`
    : `<p class="vacio">Todavía no hay movimientos</p>`);
  await ventana({
    titulo: slug ? `Historial · ${PROD[slug] ? PROD[slug].name : slug}` : "Historial de stock", ancho: true,
    html: `<div class="bar"><div class="tabs tabs--sm" id="hTipo">${[["", "Todo"], ["virtual", "Virtual"], ["fisico", "Físico"]].map(([k, l]) => `<button type="button" data-t="${k}" class="${filtro === k ? "on" : ""}">${l}</button>`).join("")}</div></div><div id="hTabla">${tabla()}</div>`,
    acciones: [{ t: `${I.bajar}Descargar Excel`, antes: async () => { if (movs.length) excelMovs(movs, slug); else toast("No hay movimientos para descargar."); return false; } }, { t: "Cerrar", clase: "btn--pri", v: null }],
    alAbrir: d => $("#hTipo", d).addEventListener("click", async e => {
      const b = e.target.closest("[data-t]"); if (!b || b.dataset.t === filtro) return;
      filtro = b.dataset.t; $$("#hTipo button", d).forEach(x => x.classList.toggle("on", x.dataset.t === filtro));
      try { movs = await cargar(); $("#hTabla", d).innerHTML = tabla(); } catch (x) { toast(msg(x)); }
    }),
  });
}
function excelMovs(movs, slug) {
  excel(slug ? `historial-${slug}` : "historial-stock", [{
    nombre: "Movimientos",
    columnas: [{ t: "Fecha", ancho: 17, f: "d" }, { t: "Stock", ancho: 9 }, { t: "Prenda", ancho: 34 }, { t: "Color", ancho: 16 }, { t: "Talla", ancho: 8 },
      { t: "Antes", ancho: 8, f: "n" }, { t: "Después", ancho: 9, f: "n" }, { t: "Cantidad", ancho: 10, f: "n" }, { t: "Motivo", ancho: 22 }, { t: "Pedido", ancho: 11 },
      { t: "Costo unitario (S/)", ancho: 17, f: "s" }, { t: "Valor (S/)", ancho: 12, f: "s" }, { t: "Proveedor", ancho: 22 }, { t: "Nota", ancho: 30 }, { t: "Quién", ancho: 16 }],
    filas: movs.map(x => {
      const dif = x.antes == null && x.despues == null ? null : (x.despues ?? 0) - (x.antes ?? 0);
      return [x.fecha, TIPO_STK[x.tipo] || x.tipo, x.nombre || x.slug, x.color, x.talla, x.antes, x.despues, dif, MOTIVO[x.motivo] || x.motivo, x.pedido || "",
        x.costo_unitario, x.costo_unitario != null && dif != null ? r2(x.costo_unitario * dif) : null, x.proveedor || "", x.nota || "", x.admin || ""];
    }),
  }]);
}
/* Excel del inventario: cada talla con su físico, virtual y valor; y un resumen por prenda con sus márgenes */
function excelInventario() {
  const tallas = [], prendas = [];
  PRODUCTS.forEach(p => {
    const d = INV[p.slug]; if (!d) return;
    let uf = 0, uv = 0;
    p.colors.forEach(([c]) => p.sizes.forEach(t => {
      const v = d.vars[c + "|" + t]; if (!v) return;
      uf += v.fisico || 0; uv += v.stock || 0;
      tallas.push([p.name, lineName(p.linea), catName(p.cat), c, t, v.fisico, v.stock, d.costo, v.fisico != null && d.costo != null ? r2(v.fisico * d.costo) : null, v.fisico_actualizado]);
    }));
    const mMin = margen(d.precio, d.costo), mMay = margen(d.precio_mayor, d.costo);
    prendas.push([p.name, lineName(p.linea), uf, uv, d.costo, d.costo != null ? r2(uf * d.costo) : null, d.precio, mMin ? r2(mMin.s) : null, mMin ? mMin.s / d.precio : null,
      d.precio_mayor, mMay ? r2(mMay.s) : null, mMay ? mMay.s / d.precio_mayor : null]);
  });
  const suma = (filas, col) => r2(filas.reduce((s, f) => s + (f[col] || 0), 0));
  excel("inventario-maison", [
    { nombre: "Inventario por talla", columnas: [{ t: "Prenda", ancho: 34 }, { t: "Línea", ancho: 18 }, { t: "Categoría", ancho: 16 }, { t: "Color", ancho: 16 }, { t: "Talla", ancho: 8 },
      { t: "Stock físico", ancho: 12, f: "n" }, { t: "Stock virtual", ancho: 13, f: "n" }, { t: "Costo unitario (S/)", ancho: 17, f: "s" }, { t: "Valor a costo (S/)", ancho: 17, f: "s" }, { t: "Último cambio del físico", ancho: 21, f: "d" }],
      filas: tallas, total: ["Total", null, null, null, null, suma(tallas, 5), suma(tallas, 6), null, suma(tallas, 8), null] },
    { nombre: "Por prenda", columnas: [{ t: "Prenda", ancho: 34 }, { t: "Línea", ancho: 18 }, { t: "Stock físico", ancho: 12, f: "n" }, { t: "Stock virtual", ancho: 13, f: "n" },
      { t: "Costo unitario (S/)", ancho: 17, f: "s" }, { t: "Valor a costo (S/)", ancho: 17, f: "s" }, { t: "Precio tienda (S/)", ancho: 16, f: "s" }, { t: "Ganancia tienda (S/)", ancho: 18, f: "s" }, { t: "Margen tienda", ancho: 13, f: "p" },
      { t: "Precio mayorista (S/)", ancho: 19, f: "s" }, { t: "Ganancia mayorista (S/)", ancho: 21, f: "s" }, { t: "Margen mayorista", ancho: 16, f: "p" }],
      filas: prendas, total: ["Total", null, suma(prendas, 2), suma(prendas, 3), null, suma(prendas, 5), null, null, null, null, null, null] },
  ]);
}

/* =========================================================
   PRODUCTOS: precio normal, descuento, precio final, costo, precio mayorista y estado
   ========================================================= */
const prF = { linea: "", cat: "", q: "" };
/* Ganancia sobre el precio de venta, en soles y en % */
const margen = (precio, costo) => (precio == null || costo == null || !(precio > 0) ? null : { s: precio - costo, p: Math.round(((precio - costo) / precio) * 100) });
function margenHTML(precio, costo) {
  const g = margen(precio, costo);
  if (!g) return `<em class="mg mg--nada">${costo == null ? "Sin costo" : "—"}</em>`;
  return g.s < 0 ? `<em class="mg mg--bad">Pierdes ${money(-g.s)} · ${g.p}%</em>` : `<em class="mg">Ganas ${money(g.s)} · ${g.p}%</em>`;
}
async function vProductos(m) {
  await cargarInv();
  const pend = new Set();
  sucio = () => pend.size > 0;
  m.innerHTML = `<header class="top"><h1>Productos</h1></header>
    ${desfase()}
    <div class="bar">${filtroLinea("prLinea", prF.linea)}<label class="search">${I.buscar}<input class="inp" id="prQ" type="search" placeholder="Buscar prenda" value="${esc(prF.q)}"></label><p class="bar__nota">El costo y el precio mayorista solo los ves tú.</p></div>
    <div class="chips" id="prCats" role="group" aria-label="Tipo de prenda">${chipsCat(prF.linea, prF.cat)}</div>
    <div class="prods" id="prLista"></div>`;
  const datosDe = slug => { const d = INV[slug]; const normal = d.precio_antes ?? d.precio; return { normal, final: d.precio, pct: d.precio_antes ? Math.round((1 - d.precio / d.precio_antes) * 100) : 0, estado: d.estado, costo: d.costo, mayor: d.precio_mayor }; };
  const num = v => (v === "" || v == null ? null : +v);
  const dinero = (f, valor, etiqueta, p) => `<label class="money"><span>S/</span><input class="inp" data-f="${f}" inputmode="decimal" autocomplete="off" value="${valor ?? ""}" aria-label="${etiqueta} de ${esc(p.name)}"></label>`;
  const fila = p => {
    const d = datosDe(p.slug);
    return `<div class="prow${d.estado === "oculto" ? " prow--oculto" : ""}" data-slug="${p.slug}">
      <div class="prd"><img src="${imgDe(p.slug)}" alt="" loading="lazy"><div><b>${esc(p.name)}</b><small>${esc(lineName(p.linea))} · ${esc(catName(p.cat))}</small></div></div>
      <div data-l="Precio normal">${dinero("normal", d.normal, "Precio normal", p)}</div>
      <div data-l="Descuento"><label class="pct"><input class="inp" data-f="pct" inputmode="numeric" autocomplete="off" value="${d.pct}" aria-label="Descuento de ${esc(p.name)}"><span>%</span></label></div>
      <div data-l="Precio final">${dinero("final", d.final, "Precio final", p)}<span data-mg="min">${margenHTML(d.final, d.costo)}</span></div>
      <div data-l="Costo">${dinero("costo", d.costo, "Costo", p)}</div>
      <div data-l="Precio mayorista">${dinero("mayor", d.mayor, "Precio mayorista", p)}<span data-mg="may">${d.mayor == null ? `<em class="mg mg--nada">Sin precio</em>` : margenHTML(d.mayor, d.costo)}</span></div>
      <div class="prow__estado" data-l="Estado"><select class="sel" data-f="estado" aria-label="Estado de ${esc(p.name)}">
        ${[["activo", "A la venta"], ["agotado", "Agotado"], ["oculto", "Oculto"]].map(([v, t]) => `<option value="${v}"${d.estado === v ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      <div class="prow__acts">${p.base ? `<label class="chk"><input type="checkbox" data-f="todos">Todos los colores</label>` : ""}<button class="btn btn--pri btn--sm" type="button" data-guardar disabled>Guardar</button></div>
    </div>`;
  };
  const pintar = () => {
    const q = buscaTexto(prF.q);
    const lista = PRODUCTS.filter(p => INV[p.slug] && (!prF.linea || p.linea === prF.linea) && (!prF.cat || p.cat === prF.cat) && (!q || buscaTexto(p.name).includes(q)));
    pend.clear();
    $("#prLista").innerHTML = lista.length
      ? `<div class="prow prow--head"><span>Producto</span><span>Precio normal</span><span>Descuento</span><span>Precio final</span><span>Costo</span><span>Precio mayorista</span><span>Estado</span><span></span></div>${lista.map(fila).join("")}`
      : `<div class="empty"><b>Sin resultados</b>Prueba con otro filtro.</div>`;
  };
  const leer = row => { const g = f => $(`[data-f="${f}"]`, row); return { normal: num(g("normal").value), pct: num(g("pct").value) || 0, final: num(g("final").value), costo: num(g("costo").value), mayor: num(g("mayor").value), estado: g("estado").value, todos: !!(g("todos") && g("todos").checked) }; };
  const marcar = row => {
    const v = leer(row), d = datosDe(row.dataset.slug);
    $('[data-mg="min"]', row).innerHTML = margenHTML(v.final, v.costo);
    $('[data-mg="may"]', row).innerHTML = v.mayor == null ? `<em class="mg mg--nada">Sin precio</em>` : margenHTML(v.mayor, v.costo);
    const cambio = v.normal !== d.normal || v.final !== d.final || v.estado !== d.estado || v.costo !== d.costo || v.mayor !== d.mayor;
    row.classList.toggle("chg", cambio); $("[data-guardar]", row).disabled = !cambio;
    if (cambio) pend.add(row.dataset.slug); else pend.delete(row.dataset.slug);
  };
  pintar();
  $("#prLinea").addEventListener("change", e => { prF.linea = e.target.value; prF.cat = ""; $("#prCats").innerHTML = chipsCat(prF.linea, ""); pintar(); });
  usarChips($("#prCats"), prF, pintar);
  let t; $("#prQ").addEventListener("input", e => { clearTimeout(t); t = setTimeout(() => { prF.q = e.target.value.trim(); pintar(); }, 200); });
  // El precio final se calcula con el % (y el % con el precio final), siempre a soles enteros
  $("#prLista").addEventListener("input", e => {
    const inp = e.target, f = inp.dataset.f, row = inp.closest(".prow"); if (!f || !row) return;
    if (["normal", "final", "costo", "mayor"].includes(f)) { const s = inp.value.replace(",", ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"); if (s !== inp.value) inp.value = s; }
    if (f === "pct") { const s = inp.value.replace(/\D/g, "").slice(0, 2); if (s !== inp.value) inp.value = s; }
    const v = leer(row), g = x => $(`[data-f="${x}"]`, row);
    if ((f === "normal" || f === "pct") && v.normal != null) g("final").value = Math.round(v.normal * (1 - v.pct / 100));
    if (f === "final" && v.normal && v.final != null) g("pct").value = v.final < v.normal ? Math.round((1 - v.final / v.normal) * 100) : 0;
    marcar(row);
  });
  $("#prLista").addEventListener("change", e => { const row = e.target.closest(".prow"); if (row && e.target.dataset.f) marcar(row); });
  $("#prLista").addEventListener("click", async e => {
    const b = e.target.closest("[data-guardar]"); if (!b) return;
    const row = b.closest(".prow"), slug = row.dataset.slug, v = leer(row), d = datosDe(slug);
    if (v.final == null || !(v.final > 0)) return toast("Escribe el precio final.");
    if (v.normal != null && v.normal < v.final) return toast("El precio normal no puede ser menor que el precio final.");
    if (v.mayor != null && !(v.mayor > 0)) return toast("Revisa el precio mayorista.");
    const enTienda = v.normal !== d.normal || v.final !== d.final || v.estado !== d.estado;
    b.disabled = true;
    try {
      const r = await api(`productos/${slug}`, { method: "POST", body: { precio: v.final, precio_antes: v.normal != null && v.normal > v.final ? v.normal : null, costo: v.costo, precio_mayor: v.mayor, estado: v.estado, todos: v.todos } });
      await cargarInv();
      if (v.todos) pintar(); else { pend.delete(slug); row.outerHTML = fila(PROD[slug]); }
      toast(`${PROD[slug].name}: guardado${v.todos ? ` en ${r.cambiados} colores` : ""}.${enTienda ? " Ya se ve en la tienda." : ""}`);
    } catch (x) { toast(msg(x)); b.disabled = false; }
  });
}

/* =========================================================
   MAYORISTA: ventas por mayor registradas a mano, con su ganancia
   ========================================================= */
const ORIGEN_STK = { almacen: "Tu almacén", proveedor: "Proveedor" };
function cuentaVenta(v) {
  const venta = v.items.reduce((s, i) => s + i.precio * i.cantidad, 0), u = v.items.reduce((s, i) => s + i.cantidad, 0);
  if (v.items.some(i => i.costo == null)) return { venta, u, costo: null, g: null };
  const costo = v.items.reduce((s, i) => s + i.costo * i.cantidad, 0);
  return { venta, u, costo, g: venta - costo };
}
const ganHTML = (g, venta) => (g == null ? `<span class="chip">Sin costo</span>` : `<b class="${g < 0 ? "neg" : "pos"}">${money(g)}</b> <span class="muted">· ${pctDe(g, venta)}%</span>`);
async function vMayorista(m) {
  const [r] = await Promise.all([api("mayor"), cargarInv()]);
  const mes = diaLima(new Date()).slice(0, 7), delMes = r.ventas.filter(v => diaLima(new Date(v.fecha)).slice(0, 7) === mes);
  const t = delMes.reduce((a, v) => { const c = cuentaVenta(v); a.venta += c.venta; a.u += c.u; if (c.g == null) a.sc++; else { a.g += c.g; a.vc += c.venta; } return a; }, { venta: 0, u: 0, g: 0, vc: 0, sc: 0 });
  m.innerHTML = `<header class="top"><div><h1>Mayorista</h1><p class="top__sub">Ventas por mayor que registras aquí. Bajan el stock igual que un pedido confirmado.</p></div>
      <div class="top__acts"><button class="btn" type="button" id="mxExcel"${r.ventas.length ? "" : " disabled"}>${I.bajar}Descargar Excel</button><button class="btn btn--pri" type="button" id="mxNueva">${I.mas}Nueva venta</button></div></header>
    <section class="kpis">
      <div class="kpi"><span>Vendido este mes</span><b>${money(t.venta)}</b><em>${plural(delMes.length, "venta", "ventas")} · ${plural(t.u, "unidad", "unidades")}</em></div>
      <div class="kpi${t.g < 0 ? " kpi--bad" : ""}"><span>Ganancia del mes</span><b>${money(t.g)}</b><em>Margen ${t.vc ? pctDe(t.g, t.vc) + "%" : "—"}${t.sc ? ` · ${t.sc} sin costo` : ""}</em></div>
    </section>
    <div class="card wrap-tbl" id="mxLista"></div>`;
  $("#mxLista").innerHTML = r.ventas.length
    ? `<table class="tbl tbl--click"><thead><tr><th>Código</th><th>Fecha</th><th>Cliente</th><th>Sale de</th><th class="num">Unidades</th><th class="num">Total</th><th class="num">Ganancia</th></tr></thead><tbody>${r.ventas.map(v => {
        const c = cuentaVenta(v);
        return `<tr data-cod="${v.codigo}" tabindex="0"><td><b>${v.codigo}</b></td><td>${fFecha(v.fecha)}</td><td>${esc(v.cliente || "—")}</td><td>${ORIGEN_STK[v.origen_stock] || "—"}</td><td class="num">${c.u}</td><td class="num"><b>${money(v.total)}</b></td><td class="num">${ganHTML(c.g, c.venta)}</td></tr>`;
      }).join("")}</tbody></table>`
    : `<div class="empty"><b>Todavía no hay ventas por mayor</b>Registra la primera con «Nueva venta».</div>`;
  $("#mxNueva").addEventListener("click", async () => { if (await nuevaVentaMayor()) vMayorista(m).catch(x => toast(msg(x))); });
  $("#mxExcel").addEventListener("click", () => excelMayor(r.ventas));
  const abrir = e => { const tr = e.target.closest("[data-cod]"); if (tr) verVentaMayor(r.ventas.find(v => v.codigo === tr.dataset.cod)); };
  $("#mxLista").addEventListener("click", abrir);
  $("#mxLista").addEventListener("keydown", e => { if (e.key === "Enter") abrir(e); });
}
function verVentaMayor(v) {
  const c = cuentaVenta(v), fila = (t, x) => (x == null || x === "" ? "" : `<dt>${t}</dt><dd>${x}</dd>`);
  ventana({
    titulo: `Venta ${v.codigo}`, ancho: true,
    html: `<div class="hoja"><dl>${fila("Fecha", fFecha(v.fecha))}${fila("Cliente", esc(v.cliente))}${fila("Celular", v.celular ? `<a class="lnk" href="https://wa.me/${waCel(v.celular)}" target="_blank" rel="noopener">${I.wa}${esc(v.celular)}</a>` : "")}
      ${fila("DNI o RUC", esc(v.documento || ""))}${fila("Sale de", ORIGEN_STK[v.origen_stock])}${fila("Registró", esc(v.admin || "—"))}${fila("Nota", esc(v.nota || ""))}</dl></div>
      <div class="wrap-tbl" style="margin-top:18px"><table class="tbl"><thead><tr><th>Prenda</th><th>Color</th><th>Talla</th><th class="num">Cant.</th><th class="num">Precio</th><th class="num">Costo</th><th class="num">Ganancia</th></tr></thead>
      <tbody>${v.items.map(i => `<tr><td><div class="prd"><img src="${imgDe(i.slug, i.color)}" alt="" loading="lazy"><b>${esc(i.nombre)}</b></div></td><td>${esc(i.color)}</td><td>${esc(i.talla)}</td><td class="num">${i.cantidad}</td><td class="num">${money(i.precio)}</td><td class="num">${i.costo == null ? "—" : money(i.costo)}</td>
        <td class="num">${i.costo == null ? "—" : ganHTML((i.precio - i.costo) * i.cantidad, i.precio * i.cantidad)}</td></tr>`).join("")}</tbody></table></div>
      <div class="vm-tot"><span>Unidades <b>${c.u}</b></span><span>Total <b>${money(v.total)}</b></span>${c.g == null ? `<span>Ganancia <b>sin costo</b></span>` : `<span>Costo <b>${money(c.costo)}</b></span><span>Ganancia ${ganHTML(c.g, c.venta)}</span>`}</div>`,
    acciones: [{ t: "Cerrar", clase: "btn--pri", v: null }],
  });
}
async function nuevaVentaMayor() {
  const lineas = []; // { slug, color, precio, cant: { talla: n } }
  const unid = l => Object.values(l.cant).reduce((a, b) => a + b, 0);
  const lineaHTML = (l, i) => {
    const p = PROD[l.slug];
    return `<div class="lin" data-i="${i}">
      <div class="lin__head"><img src="${imgDe(l.slug, l.color)}" alt=""><div class="lin__name"><b>${esc(p.name)}</b><span><i style="background:${colorHex(l.slug, l.color)}"></i>${esc(l.color)}</span></div>
        <div class="lin__precio"><span>Precio por prenda</span><label class="money"><span>S/</span><input class="inp" data-precio inputmode="decimal" autocomplete="off" value="${l.precio ?? ""}" placeholder="0.00" aria-label="Precio por prenda"></label></div>
        <button class="lin__x" type="button" data-quitar aria-label="Quitar ${esc(p.name)}">${I.x}</button></div>
      <div class="stk__grid stk__grid--sin" style="--n:${p.sizes.length}">${p.sizes.map(t => `<div class="stk__h">${esc(t)}</div>`).join("")}${p.sizes.map(t => {
        const v = varDe(l.slug, l.color, t);
        return v ? `<label class="cel"><input data-t="${esc(t)}" inputmode="numeric" autocomplete="off" placeholder="0" value="${l.cant[t] || ""}" aria-label="Talla ${esc(t)}"><em>Virtual ${v.stock ?? "—"}<br>Físico ${v.fisico ?? 0}</em></label>`
          : `<input disabled placeholder="—" aria-label="Talla aún no disponible">`;
      }).join("")}</div>
      <p class="lin__sub" data-sub>${subLinea(l)}</p></div>`;
  };
  const subLinea = l => {
    const n = unid(l), c = INV[l.slug].costo; if (!n) return "Pon las cantidades por talla.";
    const venta = n * (l.precio || 0), base = `${plural(n, "unidad", "unidades")} · <b>${money(venta)}</b>`;
    if (!(l.precio > 0)) return `${base} · Falta el precio`;
    return c == null ? `${base} · Sin costo` : `${base} · Ganancia ${ganHTML((l.precio - c) * n, venta)}`;
  };
  const totales = d => {
    let u = 0, venta = 0, costo = 0, sinC = false;
    lineas.forEach(l => { const n = unid(l), c = INV[l.slug].costo; u += n; venta += n * (l.precio || 0); if (c == null) { if (n) sinC = true; } else costo += n * c; });
    $("#vmTot", d).innerHTML = `<span>Unidades <b>${u}</b></span><span>Total <b>${money(venta)}</b></span>${sinC ? `<span>Ganancia <b>falta el costo de alguna prenda</b></span>` : `<span>Costo <b>${money(costo)}</b></span><span>Ganancia ${ganHTML(venta - costo, venta)}</span>`}`;
  };
  const pintarLineas = d => { $("#vmLineas", d).innerHTML = lineas.map(lineaHTML).join(""); totales(d); };
  const html = `<div class="frm">
    <div class="frm__3">
      <div class="f"><label for="vmCli">Cliente</label><input class="inp" id="vmCli" maxlength="120" autocomplete="off" placeholder="Nombre o razón social"></div>
      <div class="f"><label for="vmCel">Celular</label><input class="inp" id="vmCel" maxlength="30" inputmode="tel" autocomplete="off" placeholder="Opcional"></div>
      <div class="f"><label for="vmDoc">DNI o RUC</label><input class="inp" id="vmDoc" maxlength="20" inputmode="numeric" autocomplete="off" placeholder="Opcional"></div>
    </div>
    <div class="f"><span class="f__t">¿De dónde sale la mercadería?</span><div class="opcs">
      <label class="opc"><input type="radio" name="vmO" value="almacen"><span><b>Sale de mi almacén</b><em>Baja el stock virtual y el físico</em></span></label>
      <label class="opc"><input type="radio" name="vmO" value="proveedor"><span><b>Lo envía el proveedor</b><em>Solo baja el stock virtual</em></span></label>
    </div></div>
    <div class="f"><span class="f__t">Prendas</span><div class="add">${selPrendas("vmP")}<select class="sel" id="vmC" disabled><option value="">Color</option></select><button class="btn" type="button" id="vmAdd">${I.mas}Agregar</button></div>
      <div id="vmLineas"></div></div>
    <div class="f"><label for="vmNota">Nota</label><input class="inp" id="vmNota" maxlength="300" autocomplete="off" placeholder="Opcional"></div>
    <div class="vm-tot" id="vmTot"></div>
    <div class="alert alert--bad" id="vmErr" hidden></div></div>`;
  const r = await ventana({
    titulo: "Nueva venta por mayor", ancho: true, fijo: true, html,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Registrar venta`, clase: "btn--pri", v: true, antes: async d => {
      const err = $("#vmErr", d), mal = h => { err.innerHTML = h; err.hidden = false; err.scrollIntoView({ block: "nearest", behavior: "smooth" }); return false; };
      const cliente = $("#vmCli", d).value.trim(), origen = ($('input[name="vmO"]:checked', d) || {}).value;
      if (!cliente) return mal("Escribe el nombre del cliente.");
      if (!origen) return mal("Elige de dónde sale la mercadería.");
      const conCant = lineas.filter(l => unid(l) > 0);
      if (!conCant.length) return mal("Agrega al menos una prenda con su cantidad.");
      const sinPrecio = conCant.find(l => !(l.precio > 0));
      if (sinPrecio) return mal(`Pon el precio de ${esc(PROD[sinPrecio.slug].name)} · ${esc(sinPrecio.color)}.`);
      const items = conCant.flatMap(l => Object.entries(l.cant).filter(([, n]) => n > 0).map(([talla, cantidad]) => ({ slug: l.slug, color: l.color, talla, cantidad, precio: l.precio })));
      try {
        const res = await api("mayor", { method: "POST", body: { cliente, celular: $("#vmCel", d).value.trim(), documento: $("#vmDoc", d).value.trim(), nota: $("#vmNota", d).value.trim(), origen, items } });
        toast(`Venta ${res.codigo} registrada por ${money(res.total)}. El stock ya se actualizó.`);
        return true;
      } catch (x) {
        if (x.codigo === "sin_stock") return mal(`No hay stock virtual suficiente. No se registró nada.${listaFaltan(x.data.faltan)}`);
        if (x.codigo === "sin_stock_fisico") return mal(`No hay suficiente en tu almacén. No se registró nada. Elige «Lo envía el proveedor» o registra una entrada.${listaFaltan(x.data.faltan)}`);
        return mal(esc(msg(x)));
      }
    } }],
    alAbrir: d => {
      totales(d);
      $("#vmP", d).addEventListener("change", e => {
        const p = PROD[e.target.value], sel = $("#vmC", d);
        sel.innerHTML = p ? p.colors.map(([c]) => `<option value="${esc(c)}">${esc(c)}</option>`).join("") : `<option value="">Color</option>`;
        sel.disabled = !p || p.colors.length < 2;
      });
      $("#vmAdd", d).addEventListener("click", () => {
        const slug = $("#vmP", d).value, color = $("#vmC", d).value;
        if (!slug || !color) return toast("Elige la prenda y el color.");
        const ya = lineas.findIndex(l => l.slug === slug && l.color === color);
        if (ya < 0) { lineas.push({ slug, color, precio: INV[slug].precio_mayor ?? null, cant: {} }); pintarLineas(d); }
        const lin = $(`.lin[data-i="${ya < 0 ? lineas.length - 1 : ya}"]`, d), i = lin && $("input[data-t]", lin);
        if (i) { lin.scrollIntoView({ block: "nearest", behavior: "smooth" }); i.focus(); }
      });
      $("#vmLineas", d).addEventListener("input", e => {
        const inp = e.target, lin = inp.closest(".lin"); if (!lin) return;
        const l = lineas[+lin.dataset.i];
        if (inp.dataset.t) { const s = inp.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "").slice(0, 4); if (s !== inp.value) inp.value = s; if (+s) l.cant[inp.dataset.t] = +s; else delete l.cant[inp.dataset.t]; }
        if ("precio" in inp.dataset) { const s = inp.value.replace(",", ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1"); if (s !== inp.value) inp.value = s; l.precio = s === "" ? null : +s; }
        $("[data-sub]", lin).innerHTML = subLinea(l); totales(d);
      });
      $("#vmLineas", d).addEventListener("click", e => { const b = e.target.closest("[data-quitar]"); if (!b) return; lineas.splice(+b.closest(".lin").dataset.i, 1); pintarLineas(d); });
      setTimeout(() => $("#vmCli", d).focus(), 80);
    },
  });
  return r === true;
}
/* Excel de ventas por mayor: cada prenda con su precio, costo y ganancia; y un resumen por venta */
function excelMayor(ventas) {
  const lineas = ventas.flatMap(v => v.items.map(i => {
    const venta = r2(i.precio * i.cantidad), costo = i.costo == null ? null : r2(i.costo * i.cantidad);
    return [v.codigo, v.fecha, v.cliente || "", v.documento || "", ORIGEN_STK[v.origen_stock] || "", i.nombre, i.color, i.talla, i.cantidad, i.precio, venta, i.costo, costo,
      costo == null ? null : r2(venta - costo), costo == null || !venta ? null : (venta - costo) / venta];
  }));
  const resumen = ventas.map(v => { const c = cuentaVenta(v); return [v.codigo, v.fecha, v.cliente || "", v.celular || "", v.documento || "", ORIGEN_STK[v.origen_stock] || "", c.u, v.total, c.costo == null ? null : r2(c.costo), c.g == null ? null : r2(c.g), c.g == null || !c.venta ? null : c.g / c.venta, v.admin || "", v.nota || ""]; });
  const suma = (filas, col) => r2(filas.reduce((s, f) => s + (f[col] || 0), 0));
  excel("ventas-por-mayor", [
    { nombre: "Ventas por mayor", columnas: [{ t: "Código", ancho: 11 }, { t: "Fecha", ancho: 17, f: "d" }, { t: "Cliente", ancho: 26 }, { t: "Celular", ancho: 13 }, { t: "DNI o RUC", ancho: 13 }, { t: "Sale de", ancho: 12 },
      { t: "Unidades", ancho: 10, f: "n" }, { t: "Total (S/)", ancho: 12, f: "s" }, { t: "Costo (S/)", ancho: 12, f: "s" }, { t: "Ganancia (S/)", ancho: 14, f: "s" }, { t: "Margen", ancho: 9, f: "p" }, { t: "Registró", ancho: 16 }, { t: "Nota", ancho: 30 }],
      filas: resumen, total: ["Total", null, null, null, null, null, suma(resumen, 6), suma(resumen, 7), suma(resumen, 8), suma(resumen, 9), null, null, null] },
    { nombre: "Prendas", columnas: [{ t: "Código", ancho: 11 }, { t: "Fecha", ancho: 17, f: "d" }, { t: "Cliente", ancho: 26 }, { t: "DNI o RUC", ancho: 13 }, { t: "Sale de", ancho: 12 }, { t: "Prenda", ancho: 34 }, { t: "Color", ancho: 16 }, { t: "Talla", ancho: 8 },
      { t: "Cantidad", ancho: 10, f: "n" }, { t: "Precio (S/)", ancho: 12, f: "s" }, { t: "Venta (S/)", ancho: 12, f: "s" }, { t: "Costo unitario (S/)", ancho: 17, f: "s" }, { t: "Costo total (S/)", ancho: 15, f: "s" }, { t: "Ganancia (S/)", ancho: 14, f: "s" }, { t: "Margen", ancho: 9, f: "p" }],
      filas: lineas, total: ["Total", null, null, null, null, null, null, null, suma(lineas, 8), null, suma(lineas, 10), null, suma(lineas, 12), suma(lineas, 13), null] },
  ]);
}

/* =========================================================
   CLIENTES
   ========================================================= */
async function vClientes(m) {
  const r = await api("clientes");
  let q = "";
  m.innerHTML = `<header class="top"><h1>Clientes</h1><div class="top__acts"><button class="btn" type="button" id="cBajar"${r.clientes.length ? "" : " disabled"}>${I.bajar}Descargar lista</button></div></header>
    <section class="kpis">
      <div class="kpi"><span>Clientes con cuenta</span><b>${r.clientes.length}</b></div>
      <div class="kpi"><span>Aceptan promociones</span><b>${r.clientes.filter(c => c.promos).length}</b></div>
      <div class="kpi"><span>Compraron alguna vez</span><b>${r.clientes.filter(c => c.pedidos).length}</b></div>
      <div class="kpi"><span>Cumplen años este mes</span><b>${r.clientes.filter(c => c.cumple && c.cumple.slice(0, 2) === diaLima(new Date()).slice(5, 7)).length}</b></div>
    </section>
    <div class="bar"><label class="search">${I.buscar}<input class="inp" id="cQ" type="search" placeholder="Buscar nombre o correo"></label></div>
    <div class="card wrap-tbl" id="cLista"></div>`;
  const pintar = () => {
    const s = buscaTexto(q), lista = r.clientes.filter(c => !s || buscaTexto((c.nombre || "") + " " + c.email).includes(s));
    $("#cLista").innerHTML = lista.length ? `<table class="tbl tbl--click"><thead><tr><th>Cliente</th><th class="num">Pedidos</th><th class="num">Total comprado</th><th class="num">Puntos</th><th>Promociones</th><th>Cumpleaños</th><th>Desde</th><th>Última compra</th></tr></thead>
      <tbody>${lista.map(c => `<tr data-id="${c.id}" tabindex="0" title="Ver puntos, cupones e historial"><td><b>${esc(c.nombre || "Sin nombre")}</b><br><span style="color:var(--muted)">${esc(c.email)}</span></td><td class="num">${c.pedidos}</td><td class="num"><b>${money(c.total)}</b></td><td class="num"><b>${Number(c.puntos || 0).toLocaleString("es-PE")}</b></td>
        <td><span class="pill ${c.promos ? "pill--procede" : "pill--cancelado"}">${c.promos ? "Sí" : "No"}</span></td><td>${c.cumple ? fCumple(c.cumple) : "—"}</td><td>${fDia(c.creado)}</td><td>${c.ultima_compra ? fDia(c.ultima_compra) : "—"}</td></tr>`).join("")}</tbody></table>`
      : `<div class="empty"><b>${q ? "Sin resultados" : "Todavía no hay clientes con cuenta"}</b></div>`;
  };
  pintar();
  $("#cQ").addEventListener("input", e => { q = e.target.value.trim(); pintar(); });
  const abrir = e => { const tr = e.target.closest("tr[data-id]"); if (tr && (e.type === "click" || e.key === "Enter")) verCliente(+tr.dataset.id, () => vClientes(m).catch(x => toast(msg(x)))); };
  $("#cLista").addEventListener("click", abrir);
  $("#cLista").addEventListener("keydown", abrir);
  $("#cBajar").addEventListener("click", () => {
    const filas = [["Nombre", "Correo", "Pedidos confirmados", "Total comprado (S/)", "Puntos", "Acepta promociones", "Cumpleaños", "Cliente desde", "Última compra"],
      ...r.clientes.map(c => [c.nombre || "", c.email, c.pedidos, Number(c.total).toFixed(2), c.puntos || 0, c.promos ? "Sí" : "No", fCumple(c.cumple), fDia(c.creado), c.ultima_compra ? fDia(c.ultima_compra) : ""])];
    const csv = filas.map(f => f.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `clientes-maison-${diaLima(new Date())}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
}

/* =========================================================
   PUNTOS MAISON: detalle de cada cliente (saldo, historial, cupones, ajustes y cumpleaños)
   ========================================================= */
const MOTIVO_PTS = { pedido: "Pedido confirmado", canje: "Canje", devolucion: "Devolución", ajuste: "Ajuste a mano" };
const ESTADO_CUPON = { activo: "Sin usar", en_pedido: "En un pedido", usado: "Usado", devuelto: "Devuelto (pedido cancelado)", anulado: "Anulado" };
const PILL_CUPON = { activo: "procede", en_pedido: "pendiente", usado: "cancelado", devuelto: "cancelado", anulado: "bad" };
const pts = n => Number(n || 0).toLocaleString("es-PE") + " pts";
async function verCliente(id, alCambiar) {
  let r;
  try { r = await api(`clientes/${id}`); } catch (x) { toast(msg(x)); return; }
  const c = r.cliente, html = () => `<div class="cli">
    <p class="cli__dato">${esc(c.email)}<br>Cliente desde ${fDia(c.creado)} · ${c.promos ? "Acepta promociones" : "No acepta promociones"}</p>
    <section class="kpis">
      <div class="kpi"><span>Puntos disponibles</span><b>${pts(r.puntos.saldo)}</b></div>
      <div class="kpi"><span>Ganados con pedidos</span><b>${pts(r.puntos.ganados)}</b></div>
      <div class="kpi"><span>Canjeados</span><b>${pts(r.puntos.canjeados)}</b></div>
      <div class="kpi"><span>Compras confirmadas</span><b>${money(r.compras.total)}</b><em>${plural(r.compras.n, "pedido", "pedidos")}</em></div>
    </section>
    <div class="cli__acts">
      <button class="btn" type="button" data-cli="puntos">${I.mas}Sumar o restar puntos</button>
      <button class="btn" type="button" data-cli="cumple">${I.editar}Cumpleaños: ${c.cumple ? fCumple(c.cumple) : "sin dato"}</button>
    </div>
    <h3>Cupones</h3>
    ${r.cupones.length ? `<div class="wrap-tbl"><table class="tbl"><thead><tr><th>Cupón</th><th>Recompensa</th><th class="num">Puntos</th><th>Estado</th><th>Canjeado</th><th></th></tr></thead><tbody>
      ${r.cupones.map(x => `<tr><td><b>${esc(x.codigo)}</b></td><td>${esc(x.nombre)}</td><td class="num">${pts(x.puntos)}</td>
        <td><span class="pill pill--${PILL_CUPON[x.estado]}">${ESTADO_CUPON[x.estado] || x.estado}</span>${x.pedido ? `<br><small>Pedido ${esc(x.pedido)}</small>` : ""}</td><td>${fDia(x.creado)}</td>
        <td>${x.estado === "activo" ? `<button class="btn btn--sm" type="button" data-anular="${esc(x.codigo)}" data-pts="${x.puntos}">${I.x}Anular</button>` : ""}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="vacio">Todavía no canjeó ningún cupón.</p>`}
    <h3>Historial de puntos</h3>
    ${r.movimientos.length ? `<div class="wrap-tbl"><table class="tbl"><thead><tr><th>Fecha</th><th>Movimiento</th><th class="num">Puntos</th><th>Detalle</th></tr></thead><tbody>
      ${r.movimientos.map(m => `<tr><td>${fFecha(m.creado)}</td><td>${MOTIVO_PTS[m.motivo] || m.motivo}</td><td class="num"><b class="${m.cantidad < 0 ? "neg" : "pos"}">${m.cantidad > 0 ? "+" : ""}${m.cantidad.toLocaleString("es-PE")}</b></td>
        <td>${[m.pedido && `Pedido ${esc(m.pedido)}`, m.cupon && `Cupón ${esc(m.cupon)} (${esc(m.cupon_nombre || "")})`, m.nota && esc(m.nota), m.admin && `por ${esc(m.admin)}`].filter(Boolean).join(" · ") || "—"}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="vacio">Todavía no tiene puntos. Los gana cuando confirmas sus pedidos (1 sol = 1 punto, sin envío).</p>`}
  </div>`;
  let cambio = false;
  const recargar = async d => {
    try { r = await api(`clientes/${id}`); Object.assign(c, r.cliente); $(".dlg__body", d).innerHTML = html(); cambio = true; } catch (x) { toast(msg(x)); }
  };
  await ventana({
    titulo: c.nombre || c.email, ancho: true, html: html(),
    alAbrir: d => d.addEventListener("click", async e => {
      const b = e.target.closest("[data-cli], [data-anular]"); if (!b) return;
      if (b.dataset.cli === "puntos") { if (await ajustarPuntos(c, r.puntos.saldo)) await recargar(d); }
      else if (b.dataset.cli === "cumple") { if (await corregirCumple(c)) await recargar(d); }
      else if (b.dataset.anular) { if (await anularCupon(b.dataset.anular, +b.dataset.pts)) await recargar(d); }
    }),
  });
  if (cambio && alCambiar) alCambiar();
}
async function ajustarPuntos(c, saldo) {
  let ok = false;
  await ventana({
    titulo: "Sumar o restar puntos", html: `<div class="frm">
      <p class="frm__lead">${esc(c.nombre || c.email)} tiene <b>${pts(saldo)}</b>. El ajuste queda en su historial con el motivo.</p>
      <div class="opcs opcs--mb" role="radiogroup" aria-label="Sumar o restar"><label class="opc"><input type="radio" name="ajS" value="1" checked><span><b>Sumar</b><em>Le das puntos</em></span></label><label class="opc"><input type="radio" name="ajS" value="-1"><span><b>Restar</b><em>Le quitas puntos</em></span></label></div>
      <div class="f"><label for="ajN">Puntos</label><input class="inp" id="ajN" inputmode="numeric" autocomplete="off" placeholder="Ej. 50"></div>
      <div class="f"><label for="ajM">Motivo</label><input class="inp" id="ajM" maxlength="200" placeholder="Ej. Regalo por su cumpleaños, corrección…"></div>
      <div class="alert alert--bad" id="ajErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Guardar`, clase: "btn--pri", antes: async d => {
      const n = +$("#ajN", d).value.replace(/\D/g, ""), nota = $("#ajM", d).value.trim(), signo = +$('input[name="ajS"]:checked', d).value, err = $("#ajErr", d);
      const mal = t => { err.textContent = t; err.hidden = false; return false; };
      if (!(n >= 1 && n <= 100000)) return mal("Escribe cuántos puntos (de 1 a 100 000).");
      if (!nota) return mal("Escribe el motivo: queda en el historial del cliente.");
      if (signo < 0 && n > saldo) return mal(`No puede quedar en negativo: tiene ${pts(saldo)}.`);
      try { await api(`clientes/${c.id}/puntos`, { method: "POST", body: { cantidad: signo * n, nota } }); ok = true; toast(`${signo > 0 ? "Sumaste" : "Restaste"} ${pts(n)} a ${c.nombre || c.email}.`); return true; }
      catch (x) { return mal(msg(x)); }
    } }],
    alAbrir: d => $("#ajN", d).focus(),
  });
  return ok;
}
async function corregirCumple(c) {
  let ok = false;
  const dias = Array.from({ length: 31 }, (_, i) => i + 1), [m0, d0] = c.cumple ? [+c.cumple.slice(0, 2), +c.cumple.slice(3)] : [0, 0];
  await ventana({
    titulo: "Cumpleaños del cliente", html: `<div class="frm">
      <p class="frm__lead">El cliente lo guarda una sola vez desde su cuenta. Aquí puedes corregirlo si se equivocó, o borrarlo.</p>
      <div class="frm__2"><div class="f"><label for="cuD">Día</label><select class="sel" id="cuD"><option value="">—</option>${dias.map(x => `<option${x === d0 ? " selected" : ""}>${x}</option>`).join("")}</select></div>
      <div class="f"><label for="cuM">Mes</label><select class="sel" id="cuM"><option value="">—</option>${MESES_LARGO.map((x, i) => `<option value="${i + 1}"${i + 1 === m0 ? " selected" : ""}>${x[0].toUpperCase() + x.slice(1)}</option>`).join("")}</select></div></div>
      <div class="alert alert--bad" id="cuErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, ...(c.cumple ? [{ t: "Borrar", clase: "btn--bad", antes: async () => {
      try { await api(`clientes/${c.id}/cumple`, { method: "POST", body: { cumple: null } }); ok = true; toast("Cumpleaños borrado."); return true; } catch (x) { toast(msg(x)); return false; }
    } }] : []), { t: `${I.check}Guardar`, clase: "btn--pri", antes: async d => {
      const di = +$("#cuD", d).value, me = +$("#cuM", d).value, err = $("#cuErr", d);
      if (!di || !me) { err.textContent = "Elige el día y el mes."; err.hidden = false; return false; }
      try { await api(`clientes/${c.id}/cumple`, { method: "POST", body: { cumple: `${String(me).padStart(2, "0")}-${String(di).padStart(2, "0")}` } }); ok = true; toast("Cumpleaños guardado."); return true; }
      catch (x) { err.textContent = msg(x); err.hidden = false; return false; }
    } }],
  });
  return ok;
}
async function anularCupon(codigo, puntos) {
  let ok = false;
  await ventana({
    titulo: `¿Anular el cupón ${codigo}?`, html: `<p>El cliente ya no podrá usarlo.</p>
      <label class="chk chk--txt"><input type="checkbox" id="anDev" checked><span>Devolverle los ${pts(puntos)} que pagó por él</span></label>`,
    acciones: [{ t: "Volver", v: false }, { t: "Sí, anular", clase: "btn--bad", antes: async d => {
      const devolver = $("#anDev", d).checked;
      try { await api(`cupones/${codigo}/anular`, { method: "POST", body: { devolver } }); ok = true; toast(`Cupón ${codigo} anulado${devolver ? ` y ${pts(puntos)} devueltos` : ""}.`); return true; }
      catch (x) { toast(msg(x)); return false; }
    } }],
  });
  return ok;
}

/* =========================================================
   RECOMPENSAS: qué se puede canjear con los Puntos MAISON (1 sol = 1 punto)
   ========================================================= */
const TIPO_REC = { monto: "Descuento en soles", porcentaje: "Descuento en %", envio: "Envío gratis" };
const queDa = x => (x.tipo === "monto" ? `S/${Number(x.valor).toFixed(2).replace(/\.00$/, "")} de descuento` : x.tipo === "porcentaje" ? `${x.valor}% de descuento` : "Envío gratis");
async function vRecompensas(m) {
  const r = await api("recompensas");
  m.innerHTML = `<header class="top"><h1>Recompensas</h1><div class="top__acts"><button class="btn btn--pri" type="button" id="rNueva">${I.mas}Nueva recompensa</button></div></header>
    <p class="top__sub">Puntos MAISON: cada cliente con cuenta gana 1 punto por cada sol de sus pedidos confirmados (prendas menos descuentos, sin envío). Con sus puntos canjea estas recompensas: recibe un cupón y lo usa en el carrito (uno por pedido). Si el pedido se cancela, recupera sus puntos.</p>
    <div class="card tope"><div><span>Máximo de puntos por pedido</span><b>${pts(r.tope)}</b><em>En cada pedido se usa un solo cupón, así que ninguna recompensa puede costar más. Lo que le sobre al cliente queda para su próxima compra.</em></div>
      <button class="btn" type="button" id="rTope">${I.editar}Cambiar</button></div>
    <section class="kpis">
      <div class="kpi"><span>Puntos de los clientes</span><b>${pts(r.totales.saldo)}</b><em>sin canjear todavía</em></div>
      <div class="kpi"><span>Puntos dados con pedidos</span><b>${pts(r.totales.ganados)}</b></div>
      <div class="kpi"><span>Cupones sin usar</span><b>${r.totales.cupones_activos}</b></div>
    </section>
    <div class="card wrap-tbl">${r.recompensas.length ? `<table class="tbl"><thead><tr><th>Recompensa</th><th class="num">Cuesta</th><th>Qué da</th><th class="num">Canjes</th><th>En la tienda</th><th></th></tr></thead><tbody>
      ${r.recompensas.map(x => `<tr${x.activa ? "" : ' class="apagada"'}><td><b>${esc(x.nombre)}</b>${x.activa && x.puntos > r.tope ? `<br><span class="chip chip--warn">Supera el máximo: no se ve en la tienda</span>` : ""}</td><td class="num"><b>${pts(x.puntos)}</b></td><td>${queDa(x)}</td>
        <td class="num">${x.canjes}${x.usados ? `<br><small>${x.usados} ${x.usados === 1 ? "usado" : "usados"}</small>` : ""}</td>
        <td><label class="sw" title="${x.activa ? "Se ve en la tienda" : "Apagada: no se ve ni se puede canjear"}"><input type="checkbox" data-sw="${x.id}"${x.activa ? " checked" : ""} aria-label="Mostrar ${esc(x.nombre)} en la tienda"><b></b></label></td>
        <td><button class="btn btn--sm" type="button" data-editar="${x.id}">${I.editar}Editar</button></td></tr>`).join("")}</tbody></table>`
      : `<div class="empty"><b>Todavía no hay recompensas</b>Crea la primera con «Nueva recompensa».</div>`}</div>
    <p class="bar__nota">Apagar una recompensa la quita de la tienda: nadie más la puede canjear, pero los cupones que ya se canjearon siguen sirviendo. Editarla tampoco cambia esos cupones.</p>`;
  const recargar = () => vRecompensas(m).catch(x => toast(msg(x)));
  $("#rNueva").addEventListener("click", async () => { if (await editarRecompensa(null, r.tope)) recargar(); });
  $("#rTope").addEventListener("click", async () => { if (await cambiarTope(r.tope)) recargar(); });
  m.querySelector(".tbl")?.addEventListener("click", async e => {
    const b = e.target.closest("[data-editar]"); if (!b) return;
    if (await editarRecompensa(r.recompensas.find(x => x.id === +b.dataset.editar), r.tope)) recargar();
  });
  m.querySelector(".tbl")?.addEventListener("change", async e => {
    const sw = e.target.closest("[data-sw]"); if (!sw) return;
    const x = r.recompensas.find(y => y.id === +sw.dataset.sw); sw.disabled = true;
    try { await api(`recompensas/${x.id}`, { method: "POST", body: { ...x, activa: sw.checked } }); toast(sw.checked ? `«${x.nombre}» ya se ve en la tienda.` : `«${x.nombre}» se apagó: ya no se puede canjear.`); recargar(); }
    catch (err) { sw.checked = !sw.checked; sw.disabled = false; toast(msg(err)); }
  });
}
async function cambiarTope(actual) {
  let ok = false;
  await ventana({
    titulo: "Máximo de puntos por pedido", html: `<div class="frm">
      <p class="frm__lead">Es lo máximo que un cliente puede usar en un solo pedido. Si tiene más puntos, el resto le queda para su próxima compra.</p>
      <div class="f"><label for="toN">Puntos</label><input class="inp" id="toN" inputmode="numeric" autocomplete="off" value="${actual}"></div>
      <div class="alert alert--bad" id="toErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Guardar`, clase: "btn--pri", antes: async d => {
      const n = +$("#toN", d).value.replace(/\D/g, ""), err = $("#toErr", d);
      if (!(n >= 1 && n <= 100000)) { err.textContent = "Escribe un número de puntos (de 1 a 100 000)."; err.hidden = false; return false; }
      try {
        const x = await api("puntos-tope", { method: "POST", body: { tope: n } }); ok = true;
        toast(x.fuera ? `Máximo: ${pts(n)}. ${plural(x.fuera, "recompensa cuesta", "recompensas cuestan")} más y ya no se ve en la tienda.` : `Máximo por pedido: ${pts(n)}.`);
        return true;
      } catch (e) { err.textContent = msg(e); err.hidden = false; return false; }
    } }],
    alAbrir: d => $("#toN", d).select(),
  });
  return ok;
}
async function editarRecompensa(x, tope) {
  let ok = false, nombreAMano = !!x && x.nombre !== queDa(x);
  await ventana({
    titulo: x ? "Editar recompensa" : "Nueva recompensa", html: `<div class="frm">
      <div class="frm__2">
        <div class="f"><label for="reP">Cuesta (puntos)</label><input class="inp" id="reP" inputmode="numeric" autocomplete="off" value="${x ? x.puntos : ""}" placeholder="Ej. 200"></div>
        <div class="f"><label for="reT">Qué da</label><select class="sel" id="reT">${Object.entries(TIPO_REC).map(([k, t]) => `<option value="${k}"${(x ? x.tipo : "monto") === k ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      </div>
      <div class="f" id="reVf"><label for="reV" id="reVl">Monto</label><input class="inp" id="reV" inputmode="decimal" autocomplete="off" value="${x && x.tipo !== "envio" ? x.valor : ""}"></div>
      <div class="f"><label for="reN">Nombre que ve el cliente</label><input class="inp" id="reN" maxlength="60" value="${x ? esc(x.nombre) : ""}" placeholder="Ej. S/10 de descuento"></div>
      ${x ? "" : `<label class="chk chk--txt"><input type="checkbox" id="reA" checked><span>Mostrarla en la tienda desde ya</span></label>`}
      <p class="frm__lead">Los clientes ganan 1 punto por cada sol: ${x ? "" : "por ejemplo, "}una recompensa de 200 puntos se alcanza con S/200 en compras.</p>
      <div class="alert alert--bad" id="reErr" hidden></div></div>`,
    acciones: [{ t: "Volver", v: false }, { t: `${I.check}Guardar`, clase: "btn--pri", antes: async d => {
      const tipo = $("#reT", d).value, puntos = +$("#reP", d).value.replace(/\D/g, ""), valor = +$("#reV", d).value.replace(",", "."), nombre = $("#reN", d).value.trim(), err = $("#reErr", d);
      const mal = t => { err.textContent = t; err.hidden = false; return false; };
      if (!(puntos >= 1 && puntos <= 100000)) return mal("Escribe cuántos puntos cuesta (de 1 a 100 000).");
      if ((x ? x.activa : $("#reA", d).checked) && puntos > tope) return mal(`El máximo de puntos por pedido es ${pts(tope)}: una recompensa no puede costar más. Cambia el máximo arriba si hace falta.`);
      if (tipo === "monto" && !(valor >= 1 && valor <= 10000)) return mal("Escribe el monto del descuento (desde S/1).");
      if (tipo === "porcentaje" && !(Number.isInteger(valor) && valor >= 1 && valor <= 90)) return mal("El porcentaje va de 1 a 90, sin decimales.");
      if (nombre.length < 3) return mal("Escribe el nombre que verá el cliente.");
      const body = { nombre, puntos, tipo, valor: tipo === "envio" ? 0 : valor, activa: x ? x.activa : $("#reA", d).checked };
      try { await api(x ? `recompensas/${x.id}` : "recompensas", { method: "POST", body }); ok = true; toast(x ? "Recompensa actualizada." : "Recompensa creada."); return true; }
      catch (e) { return mal(msg(e)); }
    } }],
    alAbrir: d => {
      const sugerir = () => {
        const tipo = $("#reT", d).value, v = $("#reV", d).value.replace(",", ".");
        $("#reVf", d).hidden = tipo === "envio";
        $("#reVl", d).textContent = tipo === "porcentaje" ? "Porcentaje (%)" : "Monto (S/)";
        $("#reV", d).placeholder = tipo === "porcentaje" ? "Ej. 10" : "Ej. 10";
        if (!nombreAMano) $("#reN", d).value = tipo === "envio" ? "Envío gratis" : v ? queDa({ tipo, valor: +v }) : "";
      };
      $("#reT", d).addEventListener("change", sugerir);
      $("#reV", d).addEventListener("input", sugerir);
      $("#reN", d).addEventListener("input", () => (nombreAMano = true));
      sugerir(); $("#reP", d).focus();
    },
  });
  return ok;
}

/* =========================================================
   RECLAMOS (Libro de Reclamaciones)
   ========================================================= */
const rec = { estado: "pendiente" };
const TIPO = { reclamo: "Reclamo", queja: "Queja" };
function hojaHTML(r) {
  const fila = (t, v) => (v == null || v === "" ? "" : `<dt>${t}</dt><dd>${esc(v)}</dd>`);
  return `<div class="hoja">
    <dl>${fila("Hoja N°", r.numero)}${fila("Fecha", fFecha(r.creado))}${fila("Proveedor", `${C.titular} · RUC ${C.ruc}`)}</dl>
    <h3>Consumidor</h3><dl>${fila("Nombre", r.nombre)}${fila("Documento", `${r.documento_tipo} ${r.documento}`)}${fila("Domicilio", r.domicilio)}${fila("Teléfono", r.telefono)}${fila("Correo", r.email)}${r.menor ? fila("Padre, madre o apoderado", r.apoderado) : ""}</dl>
    <h3>Bien contratado</h3><dl>${fila("Tipo", r.bien === "producto" ? "Producto" : "Servicio")}${fila("Monto reclamado", r.monto != null ? money(r.monto) : "")}${fila("Descripción", r.descripcion)}${fila("Código de pedido", r.pedido_codigo)}</dl>
    <h3>${TIPO[r.tipo]}</h3><dl>${fila("Detalle", r.detalle)}${fila("Pedido del consumidor", r.pedido_consumidor)}</dl>
  </div>`;
}
async function vReclamos(m) {
  const r = await api("reclamos");
  m.innerHTML = `<header class="top"><h1>Reclamos</h1></header><div class="bar"><div class="tabs" id="rTabs"></div></div><div id="rLista"></div>`;
  const pintar = () => {
    const n = { pendiente: r.reclamos.filter(x => x.estado === "pendiente").length, respondido: r.reclamos.filter(x => x.estado === "respondido").length, todos: r.reclamos.length };
    $("#rTabs").innerHTML = [["pendiente", "Por responder"], ["respondido", "Respondidos"], ["todos", "Todos"]]
      .map(([k, l]) => `<button type="button" data-e="${k}" class="${rec.estado === k ? "on" : ""}">${l} <b>${n[k]}</b></button>`).join("");
    const lista = r.reclamos.filter(x => rec.estado === "todos" || x.estado === rec.estado);
    $("#rLista").innerHTML = lista.length ? lista.map(x => {
      const v = venceReclamo(x.creado), tarde = x.estado === "pendiente" && diaLima(new Date()) > v.toISOString().slice(0, 10);
      return `<button type="button" class="rec" data-n="${x.numero}"><span class="rec__n">${x.numero}</span>
        <span class="rec__who"><b>${esc(x.nombre)}</b><span>${TIPO[x.tipo]} · ${fDia(x.creado)}</span></span>
        <span class="rec__vence${tarde ? " tarde" : ""}">${x.estado === "pendiente" ? `Responder hasta el ${v.toLocaleDateString("es-PE", { timeZone: "UTC", day: "numeric", month: "short" })}` : `Respondido el ${fDia(x.respondido)}`}</span>
        <span class="pill pill--${x.estado === "pendiente" ? "pendiente" : "respondido"}">${x.estado === "pendiente" ? "Por responder" : "Respondido"}</span></button>`;
    }).join("") : `<div class="empty"><b>${rec.estado === "pendiente" ? "No hay reclamos por responder" : "No hay reclamos aquí"}</b></div>`;
  };
  pintar();
  $("#rTabs").addEventListener("click", e => { const b = e.target.closest("[data-e]"); if (b) { rec.estado = b.dataset.e; pintar(); } });
  $("#rLista").addEventListener("click", async e => {
    const b = e.target.closest("[data-n]"); if (!b) return;
    const x = r.reclamos.find(y => y.numero === b.dataset.n);
    const res = await ventana({
      titulo: `${TIPO[x.tipo]} N° ${x.numero}`, ancho: true,
      html: `${hojaHTML(x)}<div class="hoja" style="margin-top:18px"><h3>Respuesta de MAISON</h3>
        ${x.respondido ? `<p style="color:var(--muted)">Guardada el ${fFecha(x.respondido)} por ${esc(x.respondido_por || "—")}</p>` : ""}
        <textarea class="txt" id="rResp" placeholder="Escribe aquí la respuesta para el cliente">${esc(x.respuesta || "")}</textarea></div>`,
      acciones: [
        { t: `${I.print}Imprimir`, v: "imprimir" },
        { t: `${I.mail}Enviar por correo`, v: "correo" },
        { t: `${I.check}Guardar respuesta`, clase: "btn--pri", v: "guardar", antes: async d => {
          const texto = $("#rResp", d).value.trim();
          if (!texto) { toast(MSG.falta_respuesta); return false; }
          try { await api(`reclamos/${x.numero}`, { method: "POST", body: { respuesta: texto } }); x.respuesta = texto; return true; }
          catch (err) { toast(msg(err)); return false; }
        } },
      ],
      alAbrir: d => { x._d = d; },
    });
    const texto = x._d ? ($("#rResp", x._d) || {}).value || x.respuesta || "" : x.respuesta || "";
    if (res === "guardar") { toast("Respuesta guardada."); vReclamos(m); badges(); }
    if (res === "imprimir") imprimir(x, texto);
    if (res === "correo") {
      const cuerpo = `Hola ${x.nombre.split(" ")[0]},\n\nTe respondemos sobre tu ${TIPO[x.tipo].toLowerCase()} N° ${x.numero}, registrado el ${fDia(x.creado)}.\n\n${texto || "(escribe aquí la respuesta)"}\n\nAtentamente,\nMAISON\n${C.titular} · RUC ${C.ruc}\n${C.email}`;
      location.href = `mailto:${encodeURIComponent(x.email)}?subject=${encodeURIComponent(`Respuesta a tu ${TIPO[x.tipo].toLowerCase()} N° ${x.numero} · MAISON`)}&body=${encodeURIComponent(cuerpo)}`;
    }
  });
}
function imprimir(x, respuesta) {
  const w = window.open("", "_blank"); if (!w) return toast("Permite las ventanas emergentes para imprimir.");
  w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Hoja de reclamación ${esc(x.numero)}</title>
    <style>body{font-family:Arial,Helvetica,sans-serif;color:#111;padding:32px;max-width:820px;margin:auto}h1{font-size:20px;margin:0 0 4px}p{margin:0 0 18px;color:#444}
    h3{font-size:14px;margin:22px 0 8px;padding-bottom:6px;border-bottom:1px solid #ccc}dl{display:grid;grid-template-columns:210px 1fr;gap:6px 16px;font-size:13px;margin:0}dt{color:#555}dd{margin:0;white-space:pre-wrap}</style></head>
    <body><h1>Libro de Reclamaciones · Hoja ${esc(x.numero)}</h1><p>MAISON · ${esc(C.titular)} · RUC ${esc(C.ruc)} · ${esc(C.domicilioLegal)}</p>
    ${hojaHTML(x).replace(/<div class="hoja">|<\/div>/g, "")}<h3>Respuesta del proveedor</h3><dl><dt>Respuesta</dt><dd>${esc(respuesta || "Pendiente")}</dd></dl>
    </body></html>`);
  w.document.close();
  // Se imprime desde aquí: la hoja nueva hereda la CSP del panel, que no deja correr <script> escritos en la página
  w.focus(); setTimeout(() => w.print(), 150);
}

/* =========================================================
   ARRANQUE
   ========================================================= */
const VISTAS = { resumen: vResumen, pedidos: vPedidos, reparto: vReparto, entregas: vEntregas, mayorista: vMayorista, stock: vStock, productos: vProductos, clientes: vClientes, recompensas: vRecompensas, reclamos: vReclamos };
(async () => {
  const act = location.hash.match(/^#activar=([\w-]+)/);
  if (act) return pantallaActivar(act[1]);
  try { YO = await api("yo"); } catch (_) { return pantallaEntrar(); }
  armar();
})();
})();
