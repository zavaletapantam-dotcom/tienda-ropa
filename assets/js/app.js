/* =========================================================
   MAISON — app
   Intro con logo animado, elección de mundo, colecciones Badass (Bassic, Bleesst) / Martir Atelier (Maison × Uomo Cattivo),
   tienda, ficha de producto, pack y contacto. Los datos están en datos.js
   ========================================================= */
(() => {
"use strict";

const C = window.CONFIG, PRODUCTS = window.PRODUCTS, CATS = window.CATEGORIES,
      STYLES = window.STYLES, LINES = window.LINES || {}, PACK = window.PACK, GUIDE = window.SIZE_GUIDE, LOGO = window.MAISON_LOGO;
const PAGE = document.body.dataset.page || "";
PRODUCTS.forEach(p => { if (p.colors[0] && p.colors[0][2]) p.imgs = p.colors[0][2]; });
const colorImgs = (p, color) => ((p.colors.find(c => c[0] === color) || [])[2]) || p.imgs;
const ESTILO = document.body.dataset.estilo || "";
const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Utilidades ---------- */
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const money = n => (n == null ? "A consultar" : "S/" + Number(n).toFixed(2));
const hasPrice = p => p.price != null;
const pct = p => (p.old && hasPrice(p) ? Math.round((1 - p.price / p.old) * 100) : 0);
const imgSrc = f => "img/" + f;

/* ---------- Fotos: WebP en varios tamaños (lista generada por tools/fotos.js) ---------- */
const FOTOS = window.FOTOS || {};
const fotoKey = f => String(f).split("/").pop().replace(/-\d+\.[a-f0-9]{8}\.webp$/, "").replace(/\.[^.]+$/, "");
const fotoColor = f => (FOTOS[fotoKey(f)] || {}).c || "";
const fotoSrcset = f => { const m = FOTOS[fotoKey(f)]; return m ? Object.entries(m.s).map(([w, n]) => `img/${n} ${w}w`).join(", ") : ""; };
const fotoUrl = (f, w = 800) => {
  const m = FOTOS[fotoKey(f)]; if (!m) return imgSrc(f);
  const ws = Object.keys(m.s).map(Number);
  return "img/" + m.s[ws.find(x => x >= w) || ws[ws.length - 1]];
};
/* Medidas aproximadas que ocupa cada tipo de foto en pantalla (el navegador elige el archivo justo) */
const SZ = {
  card: "(max-width:640px) 46vw, (max-width:1024px) 31vw, (max-width:1440px) 24vw, 19vw",
  cat: "(max-width:640px) 64vw, (max-width:1024px) 31vw, (max-width:1440px) 19vw, 16vw",
  half: "(max-width:860px) 100vw, 55vw",
  pick: "(max-width:640px) 42vw, (max-width:1440px) 22vw, 17vw",
  full: "100vw",
};
/* <img> listo: src + srcset + sizes. lazy: carga al acercarse; high: prioridad; fade: aparece suave;
   hold: no descarga hasta que se necesite (fotos de "pasar el mouse") */
function pic(f, sizes = SZ.full, { lazy = true, high = false, cls = "", alt = "", fade = false, hold = false } = {}) {
  const set = fotoSrcset(f), a = [];
  const c = [cls, fade ? "fade" : ""].filter(Boolean).join(" ");
  if (c) a.push(`class="${c}"`);
  a.push(hold ? `data-src="${fotoUrl(f)}" data-srcset="${set}"` : `src="${fotoUrl(f)}"${set ? ` srcset="${set}"` : ""}`);
  if (set) a.push(`sizes="${sizes}"`);
  a.push(`alt="${esc(alt)}"`, `decoding="async"`);
  if (lazy) a.push(`loading="lazy"`);
  if (high) a.push(`fetchpriority="high"`);
  return `<img ${a.join(" ")}>`;
}
function setPic(img, f, sizes = SZ.full) {
  const set = fotoSrcset(f);
  if (set) { img.sizes = sizes; img.srcset = set; } else img.removeAttribute("srcset");
  img.src = fotoUrl(f);
  img.dataset.foto = f;
}
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const findProduct = slug => PRODUCTS.find(p => p.slug === slug);
const catOf = slug => CATS.find(c => c.slug === slug);
/* Categoría visible en la tienda: con prendas a la vista (las apagadas en el panel ya no están en PRODUCTS) o «Próximamente» (pronto: true) */
const catVisible = c => !!c.pronto || PRODUCTS.some(p => p.cat === c.slug);
const styleOf = slug => STYLES[slug];
const lineOf = slug => LINES[slug];
/* Nombre de la línea de un producto: "Bleesst", "Bassic" o "Maison × Uomo Cattivo" */
const lineName = p => { const l = lineOf(p.linea); return l ? l.collab || l.name : styleOf(p.estilo)?.name || ""; };
/* Título de marca: logo de Badass, o MARTIR / ATELIER en letra serif */
const brandTitle = st => st.logo
  ? `<img class="brand-logo" src="${st.logo}" alt="${esc(st.name)}" width="1137" height="194">`
  : `<span class="martir-mark"><span>Martir</span><small>Atelier</small></span>`;
const productUrl = p => "producto.html?p=" + encodeURIComponent(p.slug);
const absUrl = rel => new URL(rel, location.href).href;
const waLink = msg => "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg);
const waPretty = () => "+" + C.whatsapp.replace(/^(\d{2})(\d{3})(\d{3})(\d+)$/, "$1 $2 $3 $4");
const generalMsg = () => `Hola ${C.store} 👋, quisiera más información sobre sus productos.`;
const remember = slug => { try { localStorage.setItem("maison_estilo", slug); } catch (_) {} };
const stored = () => { try { return localStorage.getItem("maison_estilo") || ""; } catch (_) { return ""; } };
const colorOpt = (p, color) => ((p.colors.find(c => c[0] === color) || [])[3]) || {};
const guideFor = (p, color) => { const g = colorOpt(p, color).guide || p.guide; return g && GUIDE[g] ? GUIDE[g] : null; };
const guideImgFor = (p, color) => colorOpt(p, color).guideImg || p.guideImg;
const guideBase = p => ( p.cat === "calzado" ? GUIDE.shoes : /^\d+$/.test(p.sizes[0]) ? GUIDE.bottoms : GUIDE.tops);

/* ---------- Datos en vivo: precios, estado y stock que se manejan en el panel admin ---------- */
/* SES: si el inicio de sesión con Google está activo y quién es el cliente (null = sin cuenta) */
let SES = { google: false, cliente: null };
/* Stock de una talla: número, o null si todavía no se cargó (sin cargar = se puede pedir) */
const stockDe = (p, color, talla) => { const s = p.stock && p.stock[color]; return s && s[talla] !== undefined ? s[talla] : null; };
/* Una talla se puede pedir si la prenda no está agotada y su stock no está en 0 (en ese color, o en alguno si no se indica) */
const tallaLibre = (p, talla, color) => !p.agotado && (color ? stockDe(p, color, talla) !== 0 : p.colors.some(([c]) => stockDe(p, c, talla) !== 0));
const colorLibre = (p, color) => p.sizes.some(t => tallaLibre(p, t, color));
/* ---------- Entrega (especificación V2.1): fecha según el stock FÍSICO que marca el panel y las reglas de CONFIG.reglas ----------
   Stock en tienda: «Recíbelo hoy, de 4 a 8 p. m.» si se aprueba antes de la hora de compra local (4 p. m.); si no, mañana.
   Por pedido (sin stock en tienda): la fecha del ciclo de abastecimiento. Un pedido con las dos se entrega todo junto,
   en la fecha más tardía. Nunca se nombra al proveedor. El cálculo es fechaEntrega (datos.js); la hora es la del servidor. */
const fisicoDe = (p, color, talla) => +((p.fisico && p.fisico[color] && p.fisico[color][talla]) || 0);
const reparto = (p, color, talla, cant = 1) => { const rap = Math.min(cant, fisicoDe(p, color, talla)); return { rap, lima: cant - rap }; };
const tipoDe = (p, color, talla, cant = 1) => (fisicoDe(p, color, talla) >= cant ? "almacen" : "proveedor"); // si falta una unidad, todo va por pedido
const prendas = n => `${n} ${n === 1 ? "prenda" : "prendas"}`;
let DESFASE = 0; // hora del servidor − hora de este equipo (la manda /api/inicio)
const ahora = () => new Date(Date.now() + DESFASE);
const fmtPE = o => new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", ...o });
const nombreDia = d => `${fmtPE({ weekday: "long" }).format(d)} ${fmtPE({ day: "numeric", month: "long" }).format(d)}`;
/* "hoy" · "mañana" · "el martes 1 de diciembre" (largo: "hoy, lunes 30 de noviembre" · "ayer, …") */
function diaTxt(d, largo = true) {
  const n = diaPeru(d) - diaPeru(ahora());
  if (!largo) return n === 0 ? "hoy" : n === 1 ? "mañana" : `el ${nombreDia(d)}`;
  return n === 0 ? `hoy, ${nombreDia(d)}` : n === 1 ? `mañana, ${nombreDia(d)}` : n === -1 ? `ayer, ${nombreDia(d)}` : `el ${nombreDia(d)}`;
}
const punto = t => (/\.$/.test(t) ? t : t + "."); // cierra la frase sin repetir el punto de "p. m."
/* Cuándo llega: "hoy, de 4 a 8 p. m." · "el martes 1 de diciembre, de 4 a 8 p. m." · provincia: "a tu agencia Shalom el …" */
const cuandoTxt = (f, envio, largo = false) => (f.limite ? `a más tardar ${diaTxt(f.dia, largo)}`
  : `${envio === "provincia" ? `a tu agencia ${C.courier} ` : ""}${diaTxt(f.dia, largo)}${f.franja ? `, ${f.franja}` : ""}`);
/* Frase para el cliente: «Recíbelo hoy, de 4 a 8 p. m.» · de 4 a 8 p. m. (se puede coordinar hoy): «Entrega estimada: mañana, …» */
const recibeTxt = (f, envio = "domicilio") => (envio === "provincia" ? `Llega ${cuandoTxt(f, envio)}` : `${f.coordinar ? "Entrega estimada:" : "Recíbelo"} ${cuandoTxt(f, envio)}`);
const fechaDe = (p, color, talla, cant = 1, envio = "domicilio") => fechaEntrega(ahora(), tipoDe(p, color, talla, cant), envio);
const etaDe = f => (f && f.dia ? claveDia(f.dia) : undefined); // "2026-12-07": el día que ve el cliente
/* Enlace para pedir la entrega hoy (stock en tienda que ya no llega hoy por las reglas, hasta el cierre y si hoy queda cupo) */
const hoyLink = nombre => `<a class="ent-hoy" href="${waLink(`Hola ${C.store} 👋, quiero recibir hoy mi pedido${nombre ? ` (${nombre})` : ""}. ¿Me confirman si es posible?`)}" target="_blank" rel="noopener">¿Lo quieres hoy? Pídelo por WhatsApp</a>`;
const tallaAria = (p, color, s) => `Talla ${s}, ${recibeTxt(fechaDe(p, color, s)).replace(/^Recíbelo/, "recíbelo").replace(/^Entrega/, "entrega")}`;
/* Etiqueta bajo las tallas (ficha y vista rápida). Antes de elegir talla solo sale si todas las tallas del color van igual. */
function entregaEtiqueta(p, color, talla, cant = 1) {
  if (p.agotado || !color || typeof fechaEntrega !== "function") return "";
  let tipo;
  if (!talla) {
    const tipos = [...new Set(p.sizes.filter(t => tallaLibre(p, t, color)).map(t => tipoDe(p, color, t)))];
    if (tipos.length !== 1) return "";
    tipo = tipos[0];
  } else tipo = tipoDe(p, color, talla, cant);
  const f = fechaEntrega(ahora(), tipo, "domicilio");
  return `<span class="ent${tipo === "almacen" ? " ent--rap" : ""}">${tipo === "almacen" ? I.rayo : I.truck}${recibeTxt(f)}</span>${f.coordinar ? hoyLink(p.name + (talla ? ` talla ${talla}` : "")) : ""}`;
}
const pintarEnt = (el, h) => { if (el) el.innerHTML = h; };
/* Línea de cada prenda en los mensajes de WhatsApp */
/* mixto = el pedido tiene prendas en tienda y por pedido: cada prenda dice su disponibilidad y la fecha va en el resumen (todo junto) */
function entregaMsg(p, color, talla, cant = 1, envio, mixto = false) {
  if (mixto) return tipoDe(p, color, talla, cant) === "almacen" ? "🏷️ Lista en tienda" : "📦 Por pedido";
  return `📅 ${recibeTxt(fechaDe(p, color, talla, cant, envio || "domicilio"), envio || "domicilio")}`;
}
const mixtoCarrito = () => { const e = entregaCarrito(); return !!(e.rap && e.lima); };
/* Al pasar la hora de corte, la hora de compra local o el cierre (o cambiar de día), los avisos se vuelven a pintar solos */
const enHora = [];
const alCambiarHora = fn => enHora.push(fn);
function relojEntregas() {
  const fase = () => {
    const t = ahora(), R = C.reglas, m = Math.floor((t.getTime() - 5 * 36e5) / 6e4) % 1440;
    return [diaPeru(t), ...[R.corte, R.corteLocal, R.cierre, R.repartoHasta].map(h => m < minutosHora(h)), Math.floor((m + (+R.prepMin || 0)) / (+R.bloqueMin || 60))].join("|");
  };
  let antes = fase();
  setInterval(() => { const f = fase(); if (f !== antes) { antes = f; enHora.forEach(fn => { try { fn(); } catch (_) {} }); } }, 20000);
}
function aplicarCatalogo(c) {
  if (!c || !c.p) return;
  for (let i = PRODUCTS.length - 1; i >= 0; i--) {
    const p = PRODUCTS[i], d = c.p[p.slug];
    if (!d) continue; // prenda nueva que aún no está en la base: se ve como en datos.js
    if (d.estado === "oculto") { PRODUCTS.splice(i, 1); continue; }
    p.price = d.precio; p.old = d.antes;
    if (!p.old) p.deal = false;
    p.stock = d.stock || {};
    p.fisico = d.fisico || {};
    // Colores apagados en el panel: no se muestran. Si se apagan todos, la prenda no se ve.
    if (d.ocultos && d.ocultos.length) {
      const fuera = new Set(d.ocultos);
      p.colors = p.colors.filter(([col]) => !fuera.has(col));
      if (!p.colors.length) { PRODUCTS.splice(i, 1); continue; }
      // Si ya estaba en un carrito o en un enlace guardado, ese color figura como agotado
      fuera.forEach(col => { p.stock[col] = Object.fromEntries(p.sizes.map(t => [t, 0])); });
      if (p.colors[0][2]) p.imgs = p.colors[0][2];
    }
    p.agotado = d.estado === "agotado" || p.colors.every(([col]) => p.sizes.every(t => stockDe(p, col, t) === 0));
  }
}
async function cargarVivo() {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
  try {
    const r = await fetch("/api/inicio", { cache: "no-store", credentials: "same-origin", signal: ctl.signal });
    if (r.ok) { const j = await r.json(); aplicarCatalogo(j.c); if (j.s) SES = j.s; if (j.e) C.reglas = { ...C.reglas, ...j.e }; if (j.o) C.ocupacion = j.o; if (j.t) DESFASE = j.t - Date.now(); } // o = cupos ocupados de los próximos días // e = reglas de entrega del panel · t = hora del servidor
  } catch (_) {} finally { clearTimeout(t); }
}
/* Código de pedido (MS + 6 letras/números sin 0, O, 1 ni I): va en el mensaje de WhatsApp y en el panel */
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const nuevoCodigo = () => "MS" + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => LETRAS[b % 32]).join("");

function productMsg(p, o = {}) {
  const l = ["Hola, estoy interesado en esta prenda:", "", `🛍️ *${p.name}*`, `✨ Colección: ${lineName(p)} · ${styleOf(p.estilo)?.name || ""}`];
  if (o.color) l.push(`🎨 Color: ${o.color}`);
  if (o.size) l.push(`📏 Talla: ${o.size}`);
  if (o.qty > 1) l.push(`🔢 Cantidad: ${o.qty}`);
  if (o.size && o.color && !p.agotado) l.push(entregaMsg(p, o.color, o.size, o.qty || 1));
  l.push(hasPrice(p) ? `💰 Precio: ${money(p.price)}${o.qty > 1 ? " c/u" : ""}` : "💰 Precio: a consultar");
  if (o.codigo) l.push(`🧾 Pedido: *${o.codigo}*`);
  l.push("", `🔗 ${absUrl(productUrl(p))}`);
  return l.join("\n");
}
function searchProducts(q, list = PRODUCTS) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  return list.filter(p => {
    const hay = norm([p.name, catOf(p.cat)?.name, styleOf(p.estilo)?.name, lineName(p), p.colors.map(c => c[0]).join(" ")].join(" "));
    return terms.every(t => hay.includes(t));
  });
}

/* ---------- Íconos ---------- */
const svg = (d, w = 1.6) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 1.7),
  menu: svg('<path d="M3 7h18M3 12h18M9 17h12"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>', 1.7),
  prev: svg('<path d="m15 18-6-6 6-6"/>', 2),
  next: svg('<path d="m9 18 6-6-6-6"/>', 2),
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><use href="#i-wa"/></svg>',
  truck: svg('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>'),
  pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  store: svg('<path d="M4 10v10h16V10M3 4h18l-1 6H4L3 4Z"/><path d="M10 20v-5h4v5"/>'),
  box: svg('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>'),
  swap: svg('<path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>'),
  card: svg('<rect x="3" y="6" width="18" height="13" rx="1"/><path d="M3 10h18M7 15h4"/>'),
  shield: svg('<path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  chat: svg('<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12Z"/>'),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 7 9 6 9-6"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  share: svg('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>'),
  filter: svg('<path d="M4 6h16M7 12h10M10 18h4"/>', 1.8),
  bag: svg('<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
  trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  home: svg('<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>'),
  shirt: svg('<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3c0 2-2 3.5-4 3.5S8 5 8 3Z"/>'),
  gift: svg('<rect x="3" y="8" width="18" height="13"/><path d="M3 12h18M12 8v13M12 8C10 4 6 4 6 6.5S9 8 12 8Zm0 0c2-4 6-4 6-1.5S15 8 12 8Z"/>'),
  insta: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
  fb: svg('<path d="M14 21v-7h3l.6-4H14V8c0-.8.4-1.2 1.2-1.2h2.3V3.2A16 16 0 0 0 15 3c-2.7 0-4.4 1.7-4.4 4.6V10H7.6v4h3v7Z"/>'),
  tiktok: svg('<path d="M21 7.9V12a10 10 0 0 1-5-2v4.5a6.5 6.5 0 1 1-8-6.3v4.3a2.5 2.5 0 1 0 4 2V3h4.1A6 6 0 0 0 21 7.9Z"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  tag: svg('<path d="M3 12V3h9l9 9-9 9-9-9Z"/><circle cx="7.5" cy="7.5" r="1.5"/>'),
  spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>'),
  rayo: svg('<path d="M13 3 5 13h6l-1 8 8-10h-6l1-8Z"/>'),
  clock2: svg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'),
  cake: svg('<path d="M3 21h18M5 21v-8h14v8M5 16.5c2.3 1.6 4.7 1.6 7 0s4.7-1.6 7 0M12 13V9.5M12 6.5c.9 0 1.5-.6 1.5-1.4C13.5 4 12 2.5 12 2.5S10.5 4 10.5 5.1c0 .8.6 1.4 1.5 1.4Z"/>'),
  cake3: svg('<path d="M3 21h18M5 21v-8h14v8M5 16.5c2.3 1.6 4.7 1.6 7 0s4.7-1.6 7 0M8 13V9.5M12 13V9.5M16 13V9.5M8 6.8c.7 0 1.1-.5 1.1-1.1C9.1 4.9 8 3.8 8 3.8s-1.1 1.1-1.1 1.9c0 .6.4 1.1 1.1 1.1ZM12 6.8c.7 0 1.1-.5 1.1-1.1 0-.8-1.1-1.9-1.1-1.9s-1.1 1.1-1.1 1.9c0 .6.4 1.1 1.1 1.1ZM16 6.8c.7 0 1.1-.5 1.1-1.1 0-.8-1.1-1.9-1.1-1.9s-1.1 1.1-1.1 1.9c0 .6.4 1.1 1.1 1.1Z"/>', 1.4),
  star: svg('<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>', 1.5),
  ticket: svg('<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V7Z"/><path d="M15 7v2M15 11v2M15 15v2"/>', 1.4),
  pencil: svg('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>'),
  camera: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4V8Z"/><circle cx="12" cy="13" r="3.5"/>'),
  mega: svg('<path d="M3 10v4h3l7 4V6l-7 4H3Z"/><path d="M17 9a4 4 0 0 1 0 6"/>'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 1.8),
  checkc: svg('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16 9.5"/>'),
  bag2: svg('<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', 1.4),
  box2: svg('<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>', 1.4),
  book: svg('<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17Z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5M9 7h7M9 11h5"/>'),
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z"/></svg>',
};
const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="i-wa" viewBox="0 0 24 24"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35Zm-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.37l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88a9.82 9.82 0 0 1 9.88 9.89c0 5.45-4.44 9.88-9.88 9.88Zm8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.42Z"/></symbol></svg>`;

/* =========================================================
   LOGO MAISON (vector)
   ========================================================= */
const [MX0, MY0, MX1, MY1] = LOGO.box.mark, [WX0, WY0, WX1, WY1] = LOGO.box.word, PAD = 24;
const VB = {
  stacked: [Math.min(MX0, WX0) - PAD, MY0 - PAD, Math.max(MX1, WX1) - Math.min(MX0, WX0) + PAD * 2, WY1 - MY0 + PAD * 2],
  word: [WX0 - PAD, WY0 - PAD, WX1 - WX0 + PAD * 2, WY1 - WY0 + PAD * 2],
  mark: [MX0 - PAD, MY0 - PAD, MX1 - MX0 + PAD * 2, MY1 - MY0 + PAD * 2],
};
const markPath = (extra = "") => `<path class="logo-m" d="${LOGO.mark}" fill-rule="evenodd"${extra}/>`;
const letterPaths = (anim = false) => LOGO.letters.map((d, i) => `<path class="lt"${anim ? ` style="--i:${i}"` : ""} d="${d}" fill-rule="evenodd"/>`).join("");
function logoSVG(variant = "stacked", cls = "") {
  const parts = variant === "word" ? letterPaths() : variant === "mark" ? markPath() : markPath() + letterPaths();
  return `<svg class="logo-svg ${cls}" viewBox="${VB[variant].join(" ")}" role="img" aria-label="${esc(C.store)}">${parts}</svg>`;
}
/* La M se dibuja por piezas: cada pieza solo se revela cuando su propio pincel pasa por ella,
   así ningún trazo deja ver bordes del siguiente. Al final se muestra la M original completa. */
const SPEED = 0.55; // ritmo de la intro: 1 = original; menos = más rápida
function logoAnimSVG() {
  const [x, y, w, h] = VB.stacked, segs = LOGO.draw2.segs;
  const t = v => +(v * SPEED).toFixed(3);
  // Cada pieza sigue el avance exacto del pincel (fotogramas clave calculados con la curva de aceleración)
  const kfs = segs.map((s, i) => s.kf ? `@keyframes mkf${i}{${s.kf.map(([pc, p]) => `${pc}%{stroke-dashoffset:${p > 0 ? +(1 - p).toFixed(4) : 1.01}}`).join("")}}` : "").join("");
  return `<svg class="logo-svg logo-anim" viewBox="${VB.stacked.join(" ")}" role="img" aria-label="${esc(C.store)}">
    <style>${kfs}</style>
    <defs>
      ${segs.map((s, i) => `<mask id="mk${i}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><path class="mk" d="${s.m}" stroke-width="${s.w}" pathLength="1" style="--dl:${t(s.dl)}s;--du:${t(s.du)}s;--ez:${s.ez}${s.kf ? `;--an:mkf${i}` : ""}"/></mask>`).join("")}
      <clipPath id="wClip"><rect x="${WX0 - 40}" y="${WY0 - 70}" width="${WX1 - WX0 + 80}" height="${WY1 - WY0 + 100}"/></clipPath>
    </defs>
    <g class="logo-m-segs">${segs.map((s, i) => `<path class="logo-m" d="${s.r}" fill-rule="evenodd" mask="url(#mk${i})"/>`).join("")}</g>
    <path class="logo-m logo-m--full" d="${LOGO.mark}" fill-rule="evenodd"/>
    <g clip-path="url(#wClip)">${letterPaths(true)}</g>
  </svg>`;
}

/* =========================================================
   CABECERA, MENÚ, PIE Y ELEMENTOS FIJOS
   ========================================================= */
const NAV = [
  ["badass", "Badass", "badass.html", true],
  ["martir", "Martir Atelier", "martir.html", true],
  ["tienda", "Tienda", "tienda.html"],
  ["pack", "Pack Deluxe", "pack.html"],
  ["nosotros", "Nosotros", "nosotros.html"],
  ["contacto", "Contacto", "contacto.html"],
];
const isActive = key => (PAGE === "coleccion" ? key === ESTILO : key === PAGE || (key === "tienda" && PAGE === "producto"));

function renderLayout() {
  if (PAGE === "intro") {
    document.body.insertAdjacentHTML("afterbegin", SPRITE);
    document.body.insertAdjacentHTML("beforeend", `<div class="toast" id="toast" role="status" aria-live="polite"></div>`);
    return;
  }
  const nav = NAV.map(([k, label, href, st]) => `<a href="${href}"${st ? ' class="nav__style' + (isActive(k) ? " active" : "") + '"' : isActive(k) ? ' class="active"' : ""}${isActive(k) ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  const top = `
  ${SPRITE}
  <div class="topbar" aria-hidden="true"><div class="topbar__track">${[
    C.recojoActivo ? "Envío a domicilio o recojo en tienda" : "Envío a domicilio y a provincia", `Envío gratis desde ${C.envioGratisPrendas} prendas`, "Badass y Martir Atelier",
    "Atención personalizada por WhatsApp", `Cambios hasta ${C.diasCambio} días después`,
  ].map(t => `<span>${t}</span>`).join("").repeat(2)}</div></div>
  <header class="header" id="header">
    <div class="wrap header__in">
      <a href="index.html#elegir" class="logo" aria-label="${esc(C.store)} — elegir estilo">${logoSVG("word", "logo-ink")}</a>
      <nav class="nav" aria-label="Principal">${nav}</nav>
      <div class="header__icons">
        <button class="icon-btn" id="openSearch" aria-label="Buscar" aria-expanded="false" aria-controls="search">${I.search}</button>
        <a class="icon-btn acct-btn" id="acctBtn" href="cuenta.html" hidden aria-label="Mi cuenta">${I.user}</a>
        <button class="icon-btn cart-btn" type="button" data-open-cart aria-label="Abrir carrito">${I.bag}<span class="cart-count" hidden>0</span></button>
        <a class="header__wa js-wa" href="#" target="_blank" rel="noopener">${I.wa}<span>Asesor</span></a>
        <button class="icon-btn burger" id="openMenu" aria-label="Abrir menú">${I.menu}</button>
      </div>
    </div>
    <div class="wrap search" id="search">
      <form action="tienda.html" method="get" role="search">
        <input type="search" name="q" id="searchInput" placeholder="Buscar polos, poleras, jeans, joggers…" autocomplete="off" aria-label="Buscar productos">
        <span class="search__hint">Enter ↵</span>
      </form>
      <div class="suggest" id="suggest"></div>
    </div>
  </header>
  <div class="drawer" id="drawer">
    <div class="drawer__bg" data-close></div>
    <div class="drawer__panel" role="dialog" aria-label="Menú">
      <div class="drawer__top">${logoSVG("word", "logo-ink")}<button class="icon-btn" data-close aria-label="Cerrar menú">${I.close}</button></div>
      <div class="drawer__styles">
        <a class="st" href="badass.html">${pic(STYLES.badass.panel, "45vw")}<span>Badass</span></a>
        <a class="om" href="martir.html">${pic(STYLES.martir.panel, "45vw")}<span>Martir Atelier</span></a>
      </div>
      ${NAV.slice(2).map(([k, label, href]) => `<a href="${href}"${isActive(k) ? ' class="active"' : ""}>${label}<span aria-hidden="true">→</span></a>`).join("")}
      <a href="cuenta.html" class="js-acct${PAGE === "cuenta" ? " active" : ""}" hidden>Mi cuenta<span aria-hidden="true">→</span></a>
      <p class="drawer__label">Categorías</p>
      ${Object.values(LINES).map(l => `<p class="drawer__sub">${esc(l.collab || l.name)}</p><div class="drawer__cats">${CATS.filter(c => c.linea === l.slug && catVisible(c)).map(c => `<a href="tienda.html?cat=${c.slug}">${esc(c.name)}</a>`).join("")}</div>`).join("")}
      <div class="drawer__wa"><a class="btn-wa js-wa" href="#" target="_blank" rel="noopener">${I.wa}Hablar con un asesor</a><div class="socials-row">${socialLinks()}</div></div>
    </div>
  </div>`;

  const bottom = `
  <footer class="footer">
    <div class="wrap">
      <div class="footer__grid">
        <div class="footer__brand">
          ${logoSVG("stacked", "logo-light")}
          <p class="footer__tag">${esc(C.tagline)}</p>
          <p>Dos mundos de moda diferentes pero complementarios. Escríbenos y un asesor te ayudará a elegir tu talla y tu prenda ideal.</p>
          <div class="socials">
            ${socialLinks()}
            <a class="js-wa" href="#" target="_blank" rel="noopener" aria-label="WhatsApp">${I.wa}</a>
          </div>
        </div>
        <div>
          <h2>Colecciones</h2>
          <a href="badass.html">Badass</a>
          <a href="tienda.html?linea=bassic">Bassic</a>
          <a href="tienda.html?linea=bleesst">Bleesst</a>
          <a href="martir.html">Martir Atelier</a>
          <a href="tienda.html?linea=uomo-cattivo">Maison × Uomo Cattivo</a>
          <a href="tienda.html?ofertas=1">Ofertas</a>
          <a href="pack.html">Pack Deluxe</a>
          <a href="tienda.html">Toda la tienda</a>
        </div>
        <div>
          <h2>Información</h2>
          <a href="nosotros.html">Nosotros</a>
          <a href="ayuda.html#envios">Envíos</a>
          <a href="ayuda.html#cambios">Cambios y devoluciones</a>
          <a href="contacto.html">Contacto</a>
        </div>
        <div>
          <h2>Ayuda</h2>
          <a class="js-wa" href="#" target="_blank" rel="noopener">WhatsApp: ${waPretty()}</a>
          <a href="mailto:${C.email}">${esc(C.email)}</a>
          <a href="terminos.html">Términos y condiciones</a>
          <a href="privacidad.html">Política de privacidad</a>
          <a href="datos.html">Uso de datos</a>
          <a class="footer__libro" href="libro-de-reclamaciones.html">${I.book}Libro de reclamaciones</a>
        </div>
      </div>
      <div class="footer__bottom"><span>© ${new Date().getFullYear()} ${esc(C.store)}. Todos los derechos reservados.</span><span>${esc(C.city)}</span></div>
    </div>
  </footer>
  <a class="wa-float js-wa" href="#" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${I.wa}<span class="wa-float__tip">¿Te ayudamos con tu talla?</span></a>
  <nav class="tabbar" aria-label="Navegación móvil">
    <a href="index.html#elegir"${PAGE === "coleccion" ? ' class="on"' : ""}>${I.home}Inicio</a>
    <a href="tienda.html"${PAGE === "tienda" || PAGE === "producto" ? ' class="on"' : ""}>${I.shirt}Tienda</a>
    <button type="button" data-open-cart>${I.bag}<span class="cart-count" hidden>0</span>Carrito</button>
    <a href="pack.html"${PAGE === "pack" ? ' class="on"' : ""}>${I.gift}Pack</a>
    <a href="#" class="is-wa js-wa" target="_blank" rel="noopener">${I.wa}WhatsApp</a>
  </nav>
  <div class="modal" id="modal" aria-hidden="true">
    <div class="modal__bg" data-close></div>
    <div class="modal__box" role="dialog" aria-modal="true" aria-labelledby="qvName">
      <button class="modal__close" data-close aria-label="Cerrar">${I.close}</button>
      <div class="qv__img"><img id="qvImg" alt=""></div>
      <div class="qv__info">
        <span class="pdp__cat" id="qvCat"></span>
        <h2 class="pdp__name" id="qvName"></h2>
        <div class="pdp__price" id="qvPrice"></div>
        <div class="opt" id="qvColorsWrap"><div class="opt-label">Color <em id="qvColorName"></em></div><div class="swatches" id="qvColors"></div></div>
        <div class="opt"><div class="opt-label">Talla</div><div class="size-btns" id="qvSizes"></div><div class="ent-tag" id="qvEnt"></div></div>
        <button type="button" class="btn-cart" id="qvAdd">${I.bag}Agregar al carrito</button>
        <a class="pdp__direct" id="qvWa" href="#" target="_blank" rel="noopener">${I.wa}O pídelo directo por WhatsApp</a>
        <a class="qv__more" id="qvMore" href="#">Ver detalles del producto</a>
      </div>
    </div>
  </div>
  <div class="cart" id="cart" aria-hidden="true">
    <div class="cart__bg" data-cart-close></div>
    <aside class="cart__panel" role="dialog" aria-modal="true" aria-labelledby="cartTitle">
      <div class="cart__head"><h2 id="cartTitle">Tu carrito <small id="cartN"></small></h2><button class="icon-btn" type="button" data-cart-close aria-label="Cerrar carrito">${I.close}</button></div>
      <div class="cart__list" id="cartList"></div>
      <div class="cart__foot" id="cartFoot">
        <div class="cart__gratis" id="cartGratis" hidden></div>
        <div class="cart__row"><span>Subtotal</span><b id="cartSub"></b></div>
        <div class="cart__row cart__row--save" id="cartSaveRow"><span>Estás ahorrando</span><b id="cartSave"></b></div>
        <p class="cart__ent" id="cartEnt" hidden></p>
        <p class="cart__note">En el siguiente paso eliges <b>envío a domicilio</b> (${C.distritos.map(esc).join(" y ")})${C.recojoActivo ? ", <b>recojo en tienda</b>" : ""} o <b>envío a provincia</b> por ${esc(C.courier)}. A domicilio eliges tu horario.</p>
        <p class="cart__warn" id="cartWarn" hidden>Quita las prendas agotadas para continuar</p>
        <button type="button" class="btn-wa" id="cartNext">${I.wa}Comprar con un asesor</button>
        <div class="cart__links"><button type="button" data-cart-close>Seguir comprando</button><button type="button" id="cartClear">${I.trash}Vaciar carrito</button></div>
      </div>
      <form class="co" id="checkout" hidden novalidate>
        <button type="button" class="co__back" id="coBack">${I.prev}Volver al carrito</button>
        <h3>¿Cómo quieres recibir tu pedido?</h3>
        <div class="co__opts" role="radiogroup" aria-label="Forma de entrega">
          ${coOptHTML("domicilio", I.truck, "Envío a domicilio", [`Solo ${C.distritos.map(esc).join(" y ")}`, envioTxt(), `Reparto ${franjaTexto(C.reglas.repartoDesde, C.reglas.repartoHasta)}: tú eliges el horario`])}
          ${!C.recojoActivo ? "" : coOptHTML("recojo", I.store, "Recojo en tienda", ["Sin costo", esc(C.recojo || "Dirección por confirmar") + (C.recojoRef ? ` (${esc(C.recojoRef)})` : "")])}
          ${coOptHTML("provincia", I.box, "Envío a provincia", [`A todo el Perú por ${esc(C.courier)}`, `Recoges tu pedido en la agencia ${esc(C.courier)} que elijas`, esc(C.provinciaCosto)])}
        </div>
        <p class="co__hint" id="coHint">Elige una opción para continuar</p>
        <div class="co__hor" id="coHorF" hidden>
          <span class="co__hort" id="coHorT">¿Cuándo lo quieres recibir? *</span>
          <div class="hor" id="coHor" role="radiogroup" aria-labelledby="coHorT"></div>
          <small class="co__hornota">El horario se confirma al aprobar tu pago.</small>
        </div>
        <div class="co__fields" id="coFields" hidden>
          <div class="co__f"><label for="coName">Nombre y apellido *</label><input id="coName" autocomplete="name" required></div>
          <div class="co__f"><label for="coPhone">Celular</label><input id="coPhone" type="tel" inputmode="tel" autocomplete="tel"></div>
          <div class="co__grp" id="coShip">
            <div class="co__f"><label for="coDist">Distrito *</label><select id="coDist"><option value="">Elige tu distrito</option>${C.distritos.map(x => `<option>${esc(x)}</option>`).join("")}</select></div>
            <div class="co__f"><label for="coAddr">Dirección *</label><input id="coAddr" autocomplete="street-address" placeholder="Av. / Jr. / Calle, número, Mz. y Lt."></div>
            <div class="co__f"><label for="coRef">Referencia</label><input id="coRef" placeholder="Ej. frente al parque, casa de dos pisos"></div>
            <p class="co__eta" id="coEtaD">${I.truck}<span></span></p>
          </div>
          <div class="co__grp" id="coProv">
            <div class="co__row">
              <div class="co__f"><label for="coDep">Departamento *</label><select id="coDep"><option value="">Cargando…</option></select></div>
              <div class="co__f"><label for="coPrv">Provincia *</label><select id="coPrv" disabled><option value="">Elige</option></select></div>
            </div>
            <div class="co__f"><label for="coDistP">Distrito *</label><select id="coDistP" disabled><option value="">Elige tu distrito</option></select></div>
            <div class="co__f"><label for="coAg">Agencia ${esc(C.courier)} *</label><input id="coAg" placeholder="Nombre o dirección de la agencia donde lo recogerás"></div>
            <div class="co__f"><label for="coAgAlt">¿No hay agencia ${esc(C.courier)} donde vives?</label><input id="coAgAlt" placeholder="Dinos en qué agencia te gustaría recibir tu pedido"></div>
            <p class="co__eta" id="coEtaP">${I.truck}<span></span></p>
            <p class="co__eta">${I.box}Te confirmamos por WhatsApp el costo del envío por ${esc(C.courier)}.</p>
          </div>
        </div>
        <div class="co__cup" id="coCup" hidden>
          <label for="coCupSel">${I.ticket}Usar tus Puntos MAISON <small id="coCupPts"></small></label>
          <select id="coCupSel"><option value="">No usar cupón</option></select>
          <p class="co__cupnota" id="coCupNota" hidden></p>
        </div>
        <div class="co__sum">
          <div class="cart__row"><span>Subtotal</span><b id="coSub"></b></div>
          <div class="cart__row co__cuprow" id="coCupRow" hidden><span id="coCupTxt">Cupón</span><b id="coCupMonto"></b></div>
          <div class="cart__row"><span>Envío</span><b id="coShipCost"></b></div>
          <div class="cart__row co__total"><span>Total</span><b id="coTotal"></b></div>
          <p class="co__gratis" id="coGratis" hidden></p>
        </div>
        <button type="submit" class="btn-wa">${I.wa}Enviar pedido por WhatsApp</button>
        <p class="co__legal">Tus datos se usan solo para gestionar tu pedido. <a href="privacidad.html">Ver Política de privacidad</a></p>
      </form>
    </aside>
  </div>
  <div class="acc-modal" id="accModal" aria-hidden="true">
    <div class="acc-modal__bg" data-acc-x></div>
    <div class="acc-modal__box" role="dialog" aria-modal="true" aria-labelledby="accTitle">
      <button type="button" class="acc-modal__x" data-acc-x aria-label="Cerrar">${I.close}</button>
      <div class="acc-modal__mark">${logoSVG("mark", "logo-ink")}</div>
      <h2 id="accTitle">Crea tu cuenta y gana más en cada compra</h2>
      <p class="acc-modal__lead">Mientras más compras, mejores son tus beneficios. Tu cuenta guarda tu historial y te abre promociones pensadas para ti.</p>
      <ul class="acc-modal__perks">
        <li>${I.tag}<span>Descuentos que crecen con tus compras</span></li>
        <li>${I.spark}<span>Promociones hechas para ti</span></li>
        <li>${I.clock2}<span>Tu historial siempre a la mano</span></li>
      </ul>
      <label class="acc-check"><input type="checkbox" id="accAcepto"><span>Acepto los <a href="terminos.html" target="_blank" rel="noopener">Términos y condiciones</a> y la <a href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a></span></label>
      <label class="acc-check"><input type="checkbox" id="accPromos"><span>Quiero recibir promociones</span></label>
      <div class="acc-cumple">
        <span class="acc-cumple__t">${I.cake}Tu cumpleaños <small>(opcional)</small></span>
        ${cumpleSelects("accCumple")}
      </div>
      <button type="button" class="acc-google" id="accGoogle" disabled>${I.google}<span>Continuar con Google</span></button>
      <button type="button" class="acc-skip" id="accSkip">No, gracias. Ir a WhatsApp</button>
    </div>
  </div>
  <div class="acc-modal" id="accListo" aria-hidden="true">
    <div class="acc-modal__bg" data-acc-x></div>
    <div class="acc-modal__box acc-modal__box--sm" role="dialog" aria-modal="true" aria-labelledby="accListoT">
      <button type="button" class="acc-modal__x" data-acc-x aria-label="Cerrar">${I.close}</button>
      <div class="acc-modal__mark">${logoSVG("mark", "logo-ink")}</div>
      <h2 id="accListoT">¡Bienvenido a MAISON!</h2>
      <p class="acc-modal__lead" id="accListoP">Tu cuenta ya está lista.</p>
      <button type="button" class="btn-wa" id="accSeguir">${I.wa}Continuar a WhatsApp</button>
    </div>
  </div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  document.body.insertAdjacentHTML("afterbegin", top);
  document.body.insertAdjacentHTML("beforeend", bottom);
}

/* Redes con link real (las vacías no se muestran) */
const socialLinks = () => [["instagram", "Instagram", I.insta], ["facebook", "Facebook", I.fb], ["tiktok", "TikTok", I.tiktok]]
  .filter(([k]) => C.social[k] && C.social[k] !== "#").map(([k, n, ic]) => `<a href="${C.social[k]}" target="_blank" rel="noopener" aria-label="${n}">${ic}</a>`).join("");
const PAGOS = "Tarjeta de débito, Yape, Plin y transferencia de cualquier banco";
const envioTxt = () => `${money(C.envio)} · gratis desde ${C.envioGratisPrendas} prendas`;
/* Opción de entrega del checkout: solo se ve el título; el detalle se despliega al elegirla */
function coOptHTML(value, icon, title, lines) {
  return `<label class="co__opt"><input type="radio" name="entrega" value="${value}"><span class="co__ic">${icon}</span><span class="co__t"><b>${title}</b><span class="co__d"><span><span class="co__dl">${lines.map(x => `<span>${x}</span>`).join("")}</span></span></span></span><span class="co__chk" aria-hidden="true"></span></label>`;
}
/* Rellena textos que vienen de CONFIG: <span data-c="email"></span> */
/* Días de la semana en palabras: [1..6] → "de lunes a sábado" */
const NOM_DIA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
function rangoDias(d) {
  const k = [...(d || [])].sort((a, b) => a - b).join();
  if (k === "0,1,2,3,4,5,6") return "todos los días";
  if (k === "1,2,3,4,5,6") return "de lunes a sábado";
  if (k === "1,2,3,4,5") return "de lunes a viernes";
  const n = [1, 2, 3, 4, 5, 6, 0].filter(x => (d || []).includes(x)).map(x => NOM_DIA[x]);
  return n.length > 1 ? `los días ${n.slice(0, -1).join(", ")} y ${n[n.length - 1]}` : `los días ${n[0] || "—"}`;
}
function fillConfig() {
  const v = {
    store: C.store, email: C.email, city: C.city, hours: C.hours, whatsapp: waPretty(), tagline: C.tagline,
    titular: C.titular, ruc: C.ruc, domicilioLegal: C.domicilioLegal,
    envio: money(C.envio), envioGratis: `desde ${C.envioGratisPrendas} prendas`, retoPuntos: `${C.reto.puntos} puntos`, retoUsuario: C.reto.usuario, retoHoras: `${C.reto.horas} horas`, entrega: `Reparto ${franjaTexto(C.reglas.repartoDesde, C.reglas.repartoHasta)}`, pagos: PAGOS,
    // Reglas de entrega del panel (Términos): horas de corte, reparto y días a provincia
    corte: horaTexto(C.reglas.corte), corteLocal: horaTexto(C.reglas.corteLocal), cierre: horaTexto(C.reglas.cierre),
    reparto: franjaTexto(C.reglas.repartoDesde, C.reglas.repartoHasta),
    franjas: (() => { const l = typeof franjasEntrega === "function" ? franjasEntrega().map(f => franjaTexto(f.desde, f.hasta)) : []; return l.length > 1 ? `${l.slice(0, -1).join(", ")} y ${l[l.length - 1]}` : l[0] || ""; })(),
    diasProvincia: `${+C.reglas.diasProvincia} ${+C.reglas.diasProvincia === 1 ? "día" : "días"}`,
    transito: +C.reglas.diasTransito === 1 ? "al día siguiente" : `${+C.reglas.diasTransito} días después`, diasPedido: rangoDias(C.reglas.ezzetaDias), recojo: C.recojo ? C.recojo + (C.recojoRef ? ` (${C.recojoRef})` : "") : "Dirección por confirmar",
    diasCambio: C.diasCambio,
    packDiscount: Math.round(PACK.discount * 100) + "%",
  };
  $$("[data-c]").forEach(el => { if (el.dataset.c in v) el.textContent = v[el.dataset.c]; });
  $$(".js-wa").forEach(a => { if (!a.dataset.msg) a.href = waLink(generalMsg()); });
  // Recojo en tienda: textos fijos de las páginas que se muestran u ocultan según CONFIG.recojoActivo
  $$("[data-recojo]").forEach(el => (el.hidden = !C.recojoActivo));
  $$("[data-sin-recojo]").forEach(el => (el.hidden = !!C.recojoActivo));
  $$("[data-logo]").forEach(el => (el.innerHTML = logoSVG(el.dataset.logo, el.dataset.logoClass || "")));
}

/* ---------- Toast ---------- */
let toastT;
function toast(msg) {
  const t = $("#toast"); if (!t) return;
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2400);
}

/* ---------- Header: sombra, buscador, menú ---------- */
function initHeader() {
  const header = $("#header"); if (!header) return;
  addEventListener("scroll", () => header.classList.toggle("is-scrolled", scrollY > 10), { passive: true });

  const box = $("#search"), input = $("#searchInput"), sug = $("#suggest"), btn = $("#openSearch");
  btn.addEventListener("click", () => {
    const open = box.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
    if (open) setTimeout(() => input.focus(), 150);
  });
  input.addEventListener("input", () => {
    const q = input.value.trim();
    if (q.length < 2) { sug.innerHTML = ""; return; }
    const res = searchProducts(q);
    sug.innerHTML = res.length
      ? res.slice(0, 6).map(p => `<a href="${productUrl(p)}">${pic(p.imgs[0], "44px")}<span><b>${esc(p.name)}</b><small>${esc(catOf(p.cat)?.name || "")} · ${esc(lineName(p))}</small></span><span class="price-mini">${money(p.price)}</span></a>`).join("") +
        `<a class="suggest__all" href="tienda.html?q=${encodeURIComponent(q)}">Ver los ${res.length} resultados →</a>`
      : `<p style="padding:8px 8px 4px">No encontramos “${esc(q)}”. Prueba con polo, polera, jean o jogger.</p>`;
  });
  if (PAGE === "tienda") input.value = new URLSearchParams(location.search).get("q") || "";

  const drawer = $("#drawer");
  $("#openMenu").addEventListener("click", () => drawer.classList.add("open"));
  $$("[data-close]", drawer).forEach(el => el.addEventListener("click", () => drawer.classList.remove("open")));
  document.addEventListener("keydown", e => { if (e.key === "Escape") { drawer.classList.remove("open"); closeQV(); closeFilters(); } });
}

/* =========================================================
   COMPONENTES
   ========================================================= */
function priceHTML(p, withOff = true) {
  if (!hasPrice(p)) return `<b class="price-ask">Precio a consultar</b>`;
  return `<b>${money(p.price)}</b>${p.old ? `<s>${money(p.old)}</s>` : ""}${withOff && p.old && !p.deal ? `<span class="off">-${pct(p)}%</span>` : ""}`;
}
function cardHTML(p, opts) {
  const showStyle = !!(opts && opts.style === true);
  const tag = p.agotado ? `<span class="tag tag--out">Agotado</span>` : p.deal ? `<span class="tag">-${pct(p)}%</span>` : p.isNew ? `<span class="tag tag--new">Nuevo</span>` : "";
  // opts.color (opcional, lo usa «Lo más vendido»): la tarjeta muestra ese color, abre la ficha en él y sus tallas son las de ese color
  const col = opts && opts.color && p.colors.some(c => c[0] === opts.color) ? opts.color : "";
  const imgs = col ? colorImgs(p, col) : p.imgs;
  const url = productUrl(p) + (col ? "&c=" + encodeURIComponent(col) : "");
  return `<article class="card${p.agotado ? " card--out" : ""}">
    <div class="card__img" style="--ph:${fotoColor(imgs[0])}">
      <a class="card__link" href="${url}" aria-label="Ver ${esc(p.name)}">
        ${pic(imgs[0], SZ.card, { cls: "img-main", alt: p.name, fade: true })}
        ${pic(imgs[1] || imgs[0], SZ.card, { cls: "img-hover", hold: true })}
      </a>
      ${tag}
      ${p.agotado ? "" : `<div class="sizes">${p.sizes.map(s => tallaLibre(p, s, col)
        ? `<button type="button" data-qv="${p.slug}" data-size="${s}"${col ? ` data-color="${esc(col)}"` : ""} aria-label="Talla ${s} de ${esc(p.name)}">${s}</button>`
        : `<button type="button" class="no" disabled aria-label="Talla ${s} de ${esc(p.name)} agotada">${s}</button>`).join("")}</div>`}
    </div>
    <div class="card__info">
      <div>
        ${showStyle ? `<span class="card__style">${esc(lineName(p))}</span>` : ""}
        <a class="card__name" href="${url}">${esc(p.name)}</a>
        ${p.colors.length > 1 ? `<span class="card__dots" title="${p.colors.length} colores">${p.colors.slice(0, 6).map(c => `<i style="background:${c[1]}"></i>`).join("")}${p.colors.length > 6 ? `<small>+${p.colors.length - 6}</small>` : ""}</span>` : ""}
        <div class="price">${priceHTML(p)}</div>
      </div>
      <a class="wa-mini" href="${waLink(productMsg(p))}" target="_blank" rel="noopener" aria-label="Consultar ${esc(p.name)} por WhatsApp" title="Consultar por WhatsApp">${I.wa}</a>
    </div>
  </article>`;
}
function catCardHTML(c) {
  const list = PRODUCTS.filter(p => p.cat === c.slug), n = list.length;
  const cols = list.flatMap(p => p.colors), nc = cols.length;
  const info = !n ? `<span>Próximamente</span>`
    : `<span>${n > 1 ? `${n} modelos · ` : ""}${nc} ${nc === 1 ? "color" : "colores"}</span>${nc > 1 ? `<span class="cat__dots">${cols.slice(0, 8).map(k => `<i style="background:${k[1]}"></i>`).join("")}${nc > 8 ? `<small>+${nc - 8}</small>` : ""}</span>` : ""}`;
  // Sin portada propia (prendas en producción): tarjeta de color, nunca foto de otra marca
  return `<a href="tienda.html?cat=${c.slug}" class="cat${n ? "" : " cat--soon"}${c.cover ? "" : " cat--blank"}" style="--ph:${c.cover ? fotoColor(c.cover) : ""}">
    ${c.cover ? pic(c.cover, SZ.cat, { fade: true }) : ""}
    <div class="cat__txt"><h3>${esc(c.name)}</h3>${info}</div>
  </a>`;
}
function arrowsHTML(forId) {
  return `<div class="arrows" data-for="${forId}"><button class="arrow" data-dir="-1" aria-label="Anterior">${I.prev}</button><button class="arrow" data-dir="1" aria-label="Siguiente">${I.next}</button></div>`;
}
function perksHTML() {
  const items = [
    [I.truck, "Envío a domicilio", `${envioTxt()}`],
    C.recojoActivo ? [I.pin, "Recojo en tienda", "Sin costo adicional"] : [I.box, "Envío a provincia", `A todo el Perú por ${C.courier}`],
    [I.clock, "Fecha de entrega", `Reparto ${franjaTexto(C.reglas.repartoDesde, C.reglas.repartoHasta)}: ves el día al elegir la talla`],
    [I.swap, "Cambios", `Hasta ${C.diasCambio} días después de tu compra`],
    [I.card, "Pagos", "Débito, Yape, Plin y transferencia"],
    [I.chat, "Asesoría", "Te atendemos por WhatsApp"],
  ];
  return `<div class="wrap">
    <div class="label center" style="margin-bottom:28px"><span class="line"></span>Garantías<span class="line"></span></div>
    <div class="perks__grid">${items.map(([ic, t, d]) => `<div class="perk">${ic}<h3>${t}</h3><p>${d}</p></div>`).join("")}</div>
  </div>`;
}

/* ---------- Carruseles ---------- */
function step(track) {
  const c = track.firstElementChild;
  return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : 300;
}
function updateArrows() {
  $$(".arrows").forEach(a => {
    const t = document.getElementById(a.dataset.for); if (!t) return;
    const [prev, next] = $$(".arrow", a);
    prev.disabled = t.scrollLeft <= 2;
    next.disabled = t.scrollLeft + t.clientWidth >= t.scrollWidth - 2;
  });
}
function initCarousels() {
  $$(".arrows").forEach(a => {
    const t = document.getElementById(a.dataset.for); if (!t || a.dataset.ready) return;
    a.dataset.ready = 1;
    $$(".arrow", a).forEach(b => b.addEventListener("click", () => t.scrollBy({ left: step(t) * +b.dataset.dir })));
    t.addEventListener("scroll", () => requestAnimationFrame(updateArrows), { passive: true });
  });
  addEventListener("resize", updateArrows);
  $$("[data-auto]").forEach(t => {
    let hover = false;
    t.addEventListener("mouseenter", () => (hover = true));
    t.addEventListener("mouseleave", () => (hover = false));
    setInterval(() => {
      if (hover || document.hidden || t.scrollWidth <= t.clientWidth + 4) return;
      const atEnd = t.scrollLeft + t.clientWidth >= t.scrollWidth - 4;
      t.scrollTo({ left: atEnd ? 0 : t.scrollLeft + step(t) });
    }, 4200);
  });
  updateArrows();
}

/* ---------- Banner con diapositivas ---------- */
function initHero() {
  const slides = $$(".slide"); if (!slides.length) return;
  const count = $("#heroCount"), bar = $("#heroBar"), dots = $("#heroDots");
  let i = 0, timer;
  dots.innerHTML = slides.map((_, k) => `<button type="button" aria-label="Ir a la imagen ${k + 1}"></button>`).join("");
  const go = n => {
    slides[i].classList.remove("active");
    i = (n + slides.length) % slides.length;
    slides[i].classList.add("active");
    $$("button", dots).forEach((d, k) => d.classList.toggle("on", k === i));
    count.textContent = `${String(i + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    bar.classList.remove("run"); void bar.offsetWidth; bar.classList.add("run");
    clearTimeout(timer); timer = setTimeout(() => go(i + 1), 6000);
  };
  $$("button", dots).forEach((d, k) => d.addEventListener("click", () => go(k)));
  $("#heroPrev").addEventListener("click", () => go(i - 1));
  $("#heroNext").addEventListener("click", () => go(i + 1));
  let x0 = null;
  const hero = $("#hero");
  hero.addEventListener("touchstart", e => (x0 = e.touches[0].clientX), { passive: true });
  hero.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  go(0);
}
function heroHTML(st) {
  return `<section class="hero hero--${st.slug}" id="hero" aria-label="${esc(st.name)}">
    ${st.heroes.map((h, i) => {
      const tag = i ? "h2" : "h1";
      return `<div class="slide${i ? "" : " active"}">${pic(h.img, SZ.full, { lazy: i > 0, high: i === 0 })}<div class="slide__txt"><div class="wrap"><span class="kicker-light kicker-strong">${esc(h.kicker)}</span><${tag} class="slide__title">${i ? esc(h.title) : brandTitle(st)}</${tag}><p class="slide__sub">${esc(h.sub)}</p><a href="#lineas" class="btn btn--light">Ver la colección <span>→</span></a></div></div></div>`;
    }).join("")}
    <div class="hero__ctrl">
      <button class="hero__arrow" id="heroPrev" aria-label="Anterior">${I.prev}</button>
      <span class="hero__count" id="heroCount">01 / 0${st.heroes.length}</span>
      <div class="hero__dots" id="heroDots"></div>
      <button class="hero__arrow" id="heroNext" aria-label="Siguiente">${I.next}</button>
    </div>
    <div class="hero__bar" id="heroBar"></div>
  </section>`;
}

/* ---------- Cuenta regresiva hasta medianoche ---------- */
function initCountdown() {
  const els = [$("#tH"), $("#tM"), $("#tS")];
  if (!els[0]) return;
  const tick = () => {
    const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
    const s = Math.max(0, Math.floor((end - now) / 1000));
    const v = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(n => String(n).padStart(2, "0"));
    els.forEach((el, k) => {
      if (el.textContent !== v[k]) { el.textContent = v[k]; el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
    });
  };
  tick(); setInterval(tick, 1000);
}

/* ---------- Aparición al hacer scroll ---------- */
function initReveal() {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".reveal").forEach(el => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("pre"); io.observe(el); }
  });
}

/* ---------- Fotos: aparición suave y segunda foto solo con mouse ---------- */
function initFotos() {
  // Cada foto con clase "fade" aparece suave cuando termina de cargar (mientras tanto se ve su color)
  const ok = img => img.classList.add("ok");
  document.addEventListener("load", e => { if (e.target.classList && e.target.classList.contains("fade")) ok(e.target); }, true);
  document.addEventListener("error", e => { if (e.target.tagName === "IMG") ok(e.target); }, true);
  const sweep = () => $$("img.fade:not(.ok)").forEach(i => { if (i.complete && i.naturalWidth) ok(i); });
  sweep();
  new MutationObserver(sweep).observe(document.body, { childList: true, subtree: true });
  // La segunda foto de cada producto (al pasar el mouse) se descarga solo en equipos con mouse y al acercarse
  if (!matchMedia("(hover:hover)").matches) return;
  document.addEventListener("pointerover", e => {
    const h = e.target.closest && e.target.closest(".card")?.querySelector("img.img-hover[data-src]");
    if (!h) return;
    if (h.dataset.srcset) h.srcset = h.dataset.srcset;
    h.src = h.dataset.src;
    h.removeAttribute("data-src"); h.removeAttribute("data-srcset");
  }, { passive: true });
}

/* ---------- Botón de WhatsApp que exige talla ---------- */
function needSize(size, sizesEl) {
  if (size) return true;
  toast("Elige tu talla primero");
  sizesEl.classList.remove("shake"); void sizesEl.offsetWidth; sizesEl.classList.add("shake");
  return false;
}
function guardSize(link, getSize, sizesEl) {
  link.addEventListener("click", e => { if (!needSize(getSize(), sizesEl)) e.preventDefault(); });
}

/* =========================================================
   CARRITO: se guarda en este navegador y se envía completo por WhatsApp
   ========================================================= */
const CART_KEY = "maison_cart";
let cart = [];
function loadCart() {
  try { const v = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); cart = Array.isArray(v) ? v.filter(x => x && findProduct(x.slug) && x.qty > 0) : []; }
  catch (_) { cart = []; }
}
function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (_) {} renderCart(); }
const cartQty = () => cart.reduce((n, x) => n + x.qty, 0);
const cartSub = () => cart.reduce((t, x) => t + (findProduct(x.slug).price || 0) * x.qty, 0);
const cartAsk = () => cart.some(x => !hasPrice(findProduct(x.slug)));
const cartSave = () => cart.reduce((t, x) => { const p = findProduct(x.slug); return t + (p.old && hasPrice(p) ? (p.old - p.price) * x.qty : 0); }, 0);
function addToCart(p, { size, color, qty = 1 }) {
  const it = cart.find(x => x.slug === p.slug && x.size === size && x.color === color);
  if (it) it.qty = Math.min(20, it.qty + qty); else cart.push({ slug: p.slug, size, color, qty });
  saveCart();
  $$(".cart-count").forEach(b => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
  openCart(cart.indexOf(it || cart[cart.length - 1]));
}
/* Pedido con datos de entrega */
const CO_KEY = "maison_checkout";
let HORARIO = ""; // horario de entrega a domicilio elegido: "ya" | "2026-12-12 08:00" | "" (sin elegir)
const coData = () => {
  const v = id => $("#" + id).value.trim();
  const entrega = ($('#checkout input[name="entrega"]:checked') || {}).value || "";
  return { entrega, horario: entrega === "domicilio" ? HORARIO : "", nombre: v("coName"), celular: v("coPhone"),
    distrito: v("coDist"), direccion: v("coAddr"), referencia: v("coRef"),
    dep: v("coDep"), prov: v("coPrv"), distP: v("coDistP"), agencia: v("coAg"), agenciaAlt: v("coAgAlt") };
};
// Envío a domicilio: gratis llevando C.envioGratisPrendas prendas o más (cuenta cada unidad, sea la prenda que sea)
const shipCost = ent => (ent !== "domicilio" ? 0 : cartQty() >= C.envioGratisPrendas ? 0 : C.envio);
/* Puntos MAISON en el carrito (solo con la cuenta abierta; uno por pedido): un cupón que ya canjeó en "Mi cuenta"
   o una recompensa que le alcance, que se canjea al enviar el pedido (el servidor la canjea junto con el pedido).
   Misma regla que el servidor: monto y porcentaje sobre las prendas · envío gratis solo para envío a domicilio cuando se cobra envío. */
let cuponesCarrito = [], recompensasCarrito = [], puntosCarrito = 0;
function cargarCupones() {
  if (!SES.cliente || !$("#coCup")) { cuponesCarrito = []; recompensasCarrito = []; puntosCarrito = 0; pintarCupones(); return; }
  fetch("/api/cuenta/cupones", { credentials: "same-origin", cache: "no-store", headers: { "x-maison": "1" } })
    .then(r => (r.ok ? r.json() : {})).then(j => {
      cuponesCarrito = Array.isArray(j.cupones) ? j.cupones : [];
      recompensasCarrito = Array.isArray(j.recompensas) ? j.recompensas : [];
      puntosCarrito = +j.puntos || 0;
      pintarCupones(); renderCheckout();
    }).catch(() => {});
}
function pintarCupones() {
  const sel = $("#coCupSel"); if (!sel) return;
  const antes = sel.value, alcanza = recompensasCarrito.filter(r => r.puntos <= puntosCarrito);
  sel.innerHTML = `<option value="">No usar mis puntos</option>`
    + (cuponesCarrito.length ? `<optgroup label="Mis cupones">${cuponesCarrito.map(c => `<option value="c:${esc(c.codigo)}">${esc(c.nombre)}</option>`).join("")}</optgroup>` : "")
    + (alcanza.length ? `<optgroup label="Canjear ahora con mis puntos">${alcanza.map(r => `<option value="r:${r.id}">${r.puntos.toLocaleString("es-PE")} pts → ${esc(r.nombre)}</option>`).join("")}</optgroup>` : "");
  sel.value = [...sel.options].some(o => o.value === antes) ? antes : "";
  $("#coCupPts").textContent = puntosCarrito ? `· tienes ${puntosCarrito.toLocaleString("es-PE")} pts` : "";
  $("#coCup").hidden = !cuponesCarrito.length && !alcanza.length;
}
/* Lo elegido: { codigo, nombre, tipo, valor } si es un cupón · { recompensa, puntos, nombre, tipo, valor } si se canjea ahora */
function cuponElegido() {
  const v = ($("#coCupSel") || {}).value || "";
  if (v.startsWith("c:")) return cuponesCarrito.find(c => c.codigo === v.slice(2)) || null;
  if (v.startsWith("r:")) { const r = recompensasCarrito.find(x => x.id === +v.slice(2)); return r ? { recompensa: r.id, puntos: r.puntos, nombre: r.nombre, tipo: r.tipo, valor: r.valor } : null; }
  return null;
}
function efectoCuponCarrito(c, entrega) {
  if (!c) return null;
  const r2 = n => Math.round(n * 100) / 100;
  if (c.tipo === "envio") return entrega === "domicilio" && shipCost("domicilio") > 0 ? { desc: 0, envio: 0 } : null;
  const sub = cartSub(), desc = c.tipo === "monto" ? Math.min(+c.valor, sub) : c.tipo === "porcentaje" ? r2((sub * +c.valor) / 100) : 0;
  return desc > 0 ? { desc: r2(desc), envio: shipCost(entrega) } : null;
}
/* Departamentos, provincias y distritos del Perú (assets/js/ubigeo.js, ~27 KB): se cargan solo al elegir "Envío a provincia" */
let ubiP;
const fillSel = (id, items, first) => { const s = $("#" + id); s.innerHTML = `<option value="">${first}</option>` + items.map(x => `<option>${esc(x)}</option>`).join(""); s.disabled = !items.length; };
const ubiDep = () => (window.UBIGEO || []).find(d => d[0] === $("#coDep").value);
const ubiPrv = () => ((ubiDep() || [])[1] || []).find(p => p[0] === $("#coPrv").value);
function loadUbigeo() {
  return ubiP || (ubiP = new Promise((ok, ko) => {
    const s = document.createElement("script");
    s.src = "assets/js/ubigeo.js?v=1"; // los datos no cambian: si algún día cambian, sube este número
    s.onload = () => { fillSel("coDep", UBIGEO.map(d => d[0]), "Elige"); ok(); };
    s.onerror = () => { ubiP = null; $("#coDep").innerHTML = `<option value="">Sin conexión, reintenta</option>`; ko(); };
    document.head.append(s);
  }));
}
function setUbigeo({ dep, prov, distP } = {}) {
  if (dep) $("#coDep").value = dep;
  fillSel("coPrv", ((ubiDep() || [])[1] || []).map(p => p[0]), "Elige");
  if (prov) $("#coPrv").value = prov;
  fillSel("coDistP", (ubiPrv() || [])[1] || [], "Elige tu distrito");
  if (distP) $("#coDistP").value = distP;
}
function orderMsg(o, codigo, cup) {
  const ef = cup ? efectoCuponCarrito(cup, o.entrega) : null;
  const L = "———————————————", sub = cartSub(), env = ef ? ef.envio : shipCost(o.entrega), desc = ef ? ef.desc : 0, l = ["✨ *NUEVO PEDIDO* ✨", `🧾 *Pedido:* ${codigo}`, `👤 *Cliente:* ${o.nombre}`];
  if (o.celular) l.push(`📞 *Celular:* ${o.celular}`);
  l.push(L, "");
  cart.forEach(x => {
    const p = findProduct(x.slug);
    l.push(`🛍️ *${p.name.toUpperCase()}*`, `${lineName(p)} · Color: ${x.color} · Talla: ${x.size}`, entregaMsg(p, x.color, x.size, x.qty, o.entrega, mixtoCarrito()));
    l.push(hasPrice(p) ? `_Cant:_ ${x.qty}  ×  _P.U:_ ${money(p.price)}` : `_Cant:_ ${x.qty}  ×  _P.U:_ a consultar`);
    l.push(hasPrice(p) ? `*Subtotal: ${money(p.price * x.qty)}*` : "*Subtotal: a consultar*", "");
  });
  l.push(L);
  if (o.entrega === "provincia") {
    l.push(`📦 *Entrega:* Envío a provincia por ${C.courier}`, `🗺️ *Destino:* ${o.distP}, ${o.prov} – ${o.dep}`);
    if (o.agencia) l.push(`🏢 *Agencia ${C.courier}:* ${o.agencia}`);
    if (o.agenciaAlt) l.push(`📝 *No hay agencia donde vive, prefiere recibirlo en:* ${o.agenciaAlt}`);
    l.push(`🚚 *Envío:* ${C.provinciaCosto}`, entregaResumenMsg("provincia"));
  } else if (o.entrega === "recojo") {
    l.push("🏬 *Entrega:* Recojo en tienda", `📍 *Dirección de recojo:* ${C.recojo || "por confirmar"}`);
    if (C.recojoRef) l.push(`📝 *Referencia:* ${C.recojoRef}`);
    l.push("📦 *Envío:* Sin costo");
  } else {
    l.push("🚚 *Entrega:* Envío a domicilio", `📍 *Dirección:* ${o.direccion}`, `🏙️ *Distrito:* ${o.distrito}`);
    if (o.referencia) l.push(`📝 *Referencia:* ${o.referencia}`);
    l.push(`📦 *Envío:* ${env ? money(env) : ef && cup.tipo === "envio" ? "GRATIS (cupón)" : "GRATIS"}`, o.horario ? horarioMsg(o.horario) : entregaResumenMsg("domicilio"));
  }
  if (ef) l.push(L, cup.recompensa
    ? `🎟️ *Canje Puntos MAISON:* ${cup.puntos.toLocaleString("es-PE")} pts → ${cup.nombre}${desc ? ` −${money(desc)}` : ""}`
    : `🎟️ *Cupón Puntos MAISON:* ${cup.nombre} (${cup.codigo})${desc ? ` −${money(desc)}` : ""}`);
  l.push(L, `💰 *TOTAL: ${money(sub - desc + env)}*${cartAsk() ? " + prendas con precio a consultar" : ""}${o.entrega === "provincia" ? ` + envío ${C.courier}` : ""}`, L, "", `✅ ¡Hola ${C.store}, te envío mi pedido!`);
  return l.join("\n");
}
/* Entrega del carrito: una sola, en la fecha más tardía (como si el pago se aprobara ahora). null si no hay prendas que se puedan pedir */
function entregaDelCarrito(envio = "domicilio") {
  const en = entregaCarrito();
  if (!(en.rap + en.lima) || typeof fechaEntrega !== "function") return null;
  const f = fechaConjunta([en.rap ? fechaEntrega(ahora(), "almacen", envio) : null, en.lima ? fechaEntrega(ahora(), "proveedor", envio) : null]);
  return { f, mixto: !!(en.rap && en.lima), texto: (en.rap && en.lima ? (envio === "provincia" ? "Llega todo junto " : "Recíbelo todo junto ") + cuandoTxt(f, envio) : recibeTxt(f, envio)) };
}
const AVISO_FECHA = "La fecha se confirma al aprobar tu pago.";
const entregaHTML = envio => { const e = entregaDelCarrito(envio); return e ? `<b>${esc(punto(e.texto))}</b><small class="ent-fecha">${AVISO_FECHA}</small>${e.f.coordinar && !e.mixto ? `<small class="ent-fecha ent-ya">¿Lo quieres hoy? En el siguiente paso elige «Lo quiero ya».</small>` : ""}` : ""; };
/* ---------- Horario de entrega a domicilio que elige el cliente (12/12/2026) ----------
   «Lo quiero ya» (todo en tienda: hoy, lo antes posible, coordinado por WhatsApp) o un día y una franja (de 8 a 12, de 12 a 4,
   de 4 a 8…). Las franjas que ya no llegan a tiempo, o sin cupo, salen apagadas. Lo calcula horariosEntrega (datos.js). */
const horariosCarrito = () => {
  const en = entregaCarrito();
  return en.rap + en.lima && typeof horariosEntrega === "function" ? horariosEntrega(ahora(), en.lima ? "proveedor" : "almacen") : null;
};
const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
function diaHorario(d) {
  const n = diaTxt(d, false);
  return n === "hoy" || n === "mañana" ? `${mayus(n)} <small>${esc(nombreDia(d))}</small>` : esc(mayus(nombreDia(d)));
}
function horarioHTML(h) {
  const ya = h.ya ? `<label class="hor__ya"><input type="radio" name="horario" value="ya"><span class="hor__ic">${I.rayo}</span><span class="hor__t"><b>Lo quiero ya</b><small>Hoy, lo antes posible. Lo coordinamos contigo por WhatsApp.</small></span></label>` : "";
  return ya + h.dias.map(d => `<div class="hor__dia"><span class="hor__d">${diaHorario(d.dia)}</span><div class="hor__fs">${d.franjas.map(f =>
    `<label class="hor__f${f.libre ? "" : " hor__f--off"}"${f.libre ? "" : ' title="Ya no se puede elegir"'}><input type="radio" name="horario" value="${f.valor}"${f.libre ? "" : " disabled"}><span>${esc(f.texto.replace(/^de /, ""))}</span></label>`).join("")}</div></div>`).join("");
}
/* Pinta el selector (solo si cambió, para no perder el foco) y deja marcada la elección si sigue disponible */
function pintarHorario(o) {
  const caja = $("#coHor"); if (!caja) return;
  const h = o.entrega === "domicilio" ? horariosCarrito() : null;
  $("#coHorF").hidden = !h; $("#coEtaD").hidden = !!h;
  if (!h) return;
  const html = horarioHTML(h);
  if (caja.dataset.k !== html) { caja.innerHTML = html; caja.dataset.k = html; }
  if (HORARIO && !$$('input[name="horario"]', caja).some(x => x.value === HORARIO && !x.disabled)) HORARIO = "";
  $$('input[name="horario"]', caja).forEach(x => (x.checked = x.value === HORARIO));
}
/* Texto del horario elegido: "hoy, sábado 12 de diciembre, de 12 m. a 4 p. m." */
function horarioTxt(v) {
  if (v === "ya") return "hoy, lo antes posible";
  const [f, h] = String(v).split(" "), fr = typeof franjasEntrega === "function" ? franjasEntrega().find(x => x.desde === h) : null;
  return `${diaTxt(new Date(f + "T12:00:00-05:00"), true)}${fr ? `, ${franjaTexto(fr.desde, fr.hasta)}` : ""}`;
}
const horarioMsg = v => (v === "ya" ? "⚡ *Entrega: ¡LO QUIERO YA!* Hoy, lo antes posible (lo coordinamos por WhatsApp)"
  : `📅 *Horario elegido:* ${horarioTxt(v)} (se confirma al aprobar el pago)`);
/* Resumen de la entrega para el mensaje de WhatsApp */
function entregaResumenMsg(envio) {
  const e = entregaDelCarrito(envio);
  return e ? `📅 *Entrega:* ${punto(e.texto)} (${AVISO_FECHA.replace(/^L/, "l").replace(/\.$/, "")})` : "";
}
function renderCheckout() {
  const o = coData(), cup = cuponElegido(), ef = efectoCuponCarrito(cup, o.entrega), env = ef ? ef.envio : shipCost(o.entrega), desc = ef ? ef.desc : 0;
  if ($("#coCupRow")) {
    $("#coCupRow").hidden = !ef || !desc;
    if (ef && desc) { $("#coCupTxt").textContent = (cup.recompensa ? `Canje ${cup.puntos.toLocaleString("es-PE")} pts: ` : "Cupón: ") + cup.nombre; $("#coCupMonto").textContent = "−" + money(desc); }
    const nota = $("#coCupNota");
    nota.hidden = !cup;
    nota.classList.toggle("co__cupnota--ok", !!(cup && ef));
    if (cup && ef) nota.textContent = cup.recompensa ? `Se canjean ${cup.puntos.toLocaleString("es-PE")} pts al enviar tu pedido. Te quedarán ${(puntosCarrito - cup.puntos).toLocaleString("es-PE")} pts.` : "Tu cupón se aplica a este pedido.";
    else if (cup) nota.textContent = cup.tipo === "envio"
      ? (o.entrega === "domicilio" ? "Tu envío ya es gratis: guárdalo para otro pedido." : "El envío gratis solo vale para envío a domicilio.")
      : "Agrega prendas con precio para usar tus puntos.";
  }
  $("#coFields").hidden = !o.entrega; $("#coHint").hidden = !!o.entrega;
  $("#coShip").hidden = o.entrega !== "domicilio"; $("#coProv").hidden = o.entrega !== "provincia";
  if (o.entrega === "provincia") loadUbigeo().catch(() => {});
  $("#coEtaD span").innerHTML = entregaHTML("domicilio");
  pintarHorario(o);
  $("#coEtaP span").innerHTML = entregaHTML("provincia");
  $("#coSub").textContent = money(cartSub()) + (cartAsk() ? " + a consultar" : "");
  $("#coShipCost").textContent = { "": "—", recojo: "Sin costo", provincia: C.provinciaCosto }[o.entrega] ?? (env ? money(env) : ef && cup.tipo === "envio" ? "Gratis (cupón)" : "Gratis");
  $("#coTotal").textContent = money(cartSub() - desc + env) + (cartAsk() ? " + a consultar" : "") + (o.entrega === "provincia" ? " + envío" : "");
  // Con envío cobrado: cuántas prendas faltan para que sea gratis
  const falta = (+C.envioGratisPrendas || 0) - cartQty();
  $("#coGratis").hidden = !(o.entrega === "domicilio" && env > 0 && falta > 0);
  $("#coGratis").innerHTML = `Agrega <b>${falta} ${falta === 1 ? "prenda más" : "prendas más"}</b> y tu envío es gratis`;
}
function showCheckout(on) {
  $("#checkout").hidden = !on; $("#cartList").hidden = on; $("#cartFoot").hidden = on || !cart.length;
  $("#cartTitle").firstChild.textContent = on ? "Datos de entrega " : "Tu carrito ";
  if (on) { renderCheckout(); cargarCupones(); if (!$("#coFields").hidden) setTimeout(() => $("#coName").focus(), 60); }
}
/* Mensaje con todo el pedido para el asesor */
function cartMsg() {
  const l = ["Hola, estoy interesado en estas prendas:", ""];
  cart.forEach((x, i) => {
    const p = findProduct(x.slug);
    l.push(`${i + 1}. *${p.name}* (${lineName(p)})`);
    l.push(`   Color: ${x.color} · Talla: ${x.size} · Cantidad: ${x.qty}`);
    l.push(hasPrice(p) ? `   ${money(p.price)}${x.qty > 1 ? ` c/u = ${money(p.price * x.qty)}` : ""}` : "   Precio: a consultar");
  });
  const n = cartQty();
  l.push("", `🧾 *Total: ${money(cartSub())}*${cartAsk() ? " + prendas con precio a consultar" : ""} (${n} ${n === 1 ? "prenda" : "prendas"})`);
  return l.join("\n");
}
function renderCart() {
  const n = cartQty();
  $$(".cart-count").forEach(b => { b.textContent = n; b.hidden = !n; });
  $$("[data-open-cart]").forEach(b => b.setAttribute("aria-label", n ? `Abrir carrito (${n} ${n === 1 ? "prenda" : "prendas"})` : "Abrir carrito"));
  const list = $("#cartList"); if (!list) return;
  $("#cartN").textContent = n ? `(${n})` : "";
  if (!cart.length) {
    list.innerHTML = `<div class="cart__empty">${I.bag}<h3>Tu carrito está vacío</h3><p>Agrega las prendas que te gusten y envíalas juntas a un asesor por WhatsApp.</p><a class="btn btn--dark" href="tienda.html">Ver la tienda <span>→</span></a></div>`;
    $("#cartFoot").hidden = true; if (!$("#checkout").hidden) showCheckout(false); return;
  }
  $("#cartFoot").hidden = false;
  list.innerHTML = cart.map((x, i) => {
    const p = findProduct(x.slug), out = !tallaLibre(p, x.size, x.color);
    return `<div class="ci${out ? " ci--out" : ""}" data-i="${i}">
      <a class="ci__img" href="${productUrl(p)}&c=${encodeURIComponent(x.color)}" style="background:${fotoColor(colorImgs(p, x.color)[0])}">${pic(colorImgs(p, x.color)[0], "84px", { lazy: false, alt: p.name })}</a>
      <div class="ci__info">
        <small>${esc(lineName(p))}</small>
        <a class="ci__name" href="${productUrl(p)}">${esc(p.name)}</a>
        <span class="ci__opts">${esc(x.color)} · Talla ${esc(x.size)}${out ? ` · <b class="ci__out">Agotado</b>` : ""}</span>
        ${out ? "" : ciEntrega(p, x)}
        <div class="ci__row">
          <div class="qty qty--sm"><button type="button" data-cq="-1" aria-label="Quitar uno de ${esc(p.name)}">−</button><output>${x.qty}</output><button type="button" data-cq="1" aria-label="Agregar uno de ${esc(p.name)}">+</button></div>
          <span class="ci__price">${!hasPrice(p) ? `<small>Precio</small><b class="price-ask">A consultar</b>` : `${x.qty > 1 ? `<small>${money(p.price)} c/u</small>` : ""}<b>${money(p.price * x.qty)}</b>`}</span>
        </div>
      </div>
      <button type="button" class="ci__rm" data-cart-rm aria-label="Quitar ${esc(p.name)} del carrito">${I.close}</button>
    </div>`;
  }).join("");
  const sub = cartSub(), save = cartSave(), outs = cartOut();
  $("#cartSub").textContent = money(sub) + (cartAsk() ? " + a consultar" : "");
  $("#cartSave").textContent = "−" + money(save);
  $("#cartSaveRow").hidden = !save;
  // Envío gratis llevando N prendas: cuántas faltan, con su barra (el costo del envío es la 1.ª causa de carritos abandonados).
  // Solo para envío a domicilio: si eligió provincia antes en este equipo, no se muestra
  const gratis = $("#cartGratis"), meta = +C.envioGratisPrendas || 0, falta = meta - n;
  gratis.hidden = !meta || !C.envio || coData().entrega === "provincia";
  gratis.classList.toggle("ok", falta <= 0);
  gratis.innerHTML = `<span>${I.truck}${falta > 0 ? `Agrega <b>${falta} ${falta === 1 ? "prenda más" : "prendas más"}</b> y tu envío a domicilio es <b>gratis</b>` : "¡Tu envío a domicilio es <b>gratis</b>!"}</span>`
    + `<i><em style="width:${Math.min(100, Math.round((n / (meta || 1)) * 100))}%"></em></i>`
    + `<small>${falta > 0 ? `Con ${n} ${n === 1 ? "prenda" : "prendas"} el envío cuesta ${money(C.envio)}` : `Llevas ${n} prendas`} · ${esc(C.distritos.join(" y "))}</small>`;
  $("#cartWarn").hidden = !outs; $("#cartNext").disabled = !!outs;
  const en = entregaCarrito(), ce = $("#cartEnt");
  ce.hidden = !(en.rap + en.lima);
  ce.className = "cart__ent" + (en.rap && !en.lima ? " cart__ent--rap" : "");
  // Con la forma de entrega elegida antes en este equipo; si no, a domicilio
  ce.innerHTML = `${en.rap && !en.lima ? I.rayo : I.truck}<span>${entregaHTML(coData().entrega === "provincia" ? "provincia" : "domicilio")}</span>`;
}
/* Entrega de cada prenda del carrito y del pedido completo (en unidades), según el stock físico */
function ciEntrega(p, x) {
  if (typeof fechaEntrega !== "function") return "";
  const tipo = tipoDe(p, x.color, x.size, x.qty), cls = `ci__ent${tipo === "almacen" ? " ci__ent--rap" : ""}`, ic = tipo === "almacen" ? I.rayo : I.truck;
  // Carrito mixto: cada prenda dice si está lista en tienda o es por pedido; la fecha (todo junto) va en el resumen
  if (mixtoCarrito()) return `<span class="${cls}">${ic}${tipo === "almacen" ? "Lista en tienda" : "Por pedido"}</span>`;
  return `<span class="${cls}">${ic}${recibeTxt(fechaEntrega(ahora(), tipo, "domicilio"))}</span>`;
}
function entregaCarrito() {
  let rap = 0, lima = 0;
  cart.forEach(x => { const p = findProduct(x.slug); if (!p || !tallaLibre(p, x.size, x.color)) return; const r = reparto(p, x.color, x.size, x.qty); rap += r.rap; lima += r.lima; });
  return { rap, lima };
}
/* Prendas del carrito que se agotaron después de agregarlas (no se pueden pedir) */
const cartOut = () => cart.filter(x => !tallaLibre(findProduct(x.slug), x.size, x.color)).length;
let cartFrom = null;
function openCart(flash) {
  const c = $("#cart"); if (!c) return;
  closeQV(); $("#drawer")?.classList.remove("open");
  cartFrom = document.activeElement;
  renderCart(); // la fecha estimada se vuelve a calcular con la hora de ahora
  showCheckout(false);
  c.classList.add("open"); c.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
  if (flash != null) { const el = $(`.ci[data-i="${flash}"]`); if (el) { el.classList.add("flash"); el.scrollIntoView({ block: "nearest" }); } }
  setTimeout(() => $(".cart__head .icon-btn")?.focus(), 50);
}
function closeCart() {
  const c = $("#cart"); if (!c || !c.classList.contains("open")) return;
  c.classList.remove("open"); c.setAttribute("aria-hidden", "true"); document.body.style.overflow = "";
  cartFrom?.focus?.();
}
function initCart() {
  loadCart(); renderCart();
  const c = $("#cart"); if (!c) return;
  $$("[data-open-cart]").forEach(b => b.addEventListener("click", () => openCart()));
  $$("[data-cart-close]", c).forEach(b => b.addEventListener("click", closeCart));
  $("#cartList").addEventListener("click", e => {
    const row = e.target.closest(".ci"); if (!row) return;
    const i = +row.dataset.i, q = e.target.closest("[data-cq]");
    if (q) { cart[i].qty = Math.min(20, cart[i].qty + +q.dataset.cq); if (cart[i].qty < 1) cart.splice(i, 1); saveCart(); }
    else if (e.target.closest("[data-cart-rm]")) { cart.splice(i, 1); saveCart(); toast("Prenda quitada del carrito"); }
  });
  $("#cartClear").addEventListener("click", () => { if (confirm("¿Vaciar el carrito?")) { cart = []; saveCart(); } });
  // Paso de entrega
  try { const v = JSON.parse(localStorage.getItem(CO_KEY) || "{}");
    if (v.nombre) $("#coName").value = v.nombre; if (v.celular) $("#coPhone").value = v.celular;
    if (v.distrito) $("#coDist").value = v.distrito;
    if (v.direccion) $("#coAddr").value = v.direccion; if (v.referencia) $("#coRef").value = v.referencia;
    if (v.agencia) $("#coAg").value = v.agencia; if (v.agenciaAlt) $("#coAgAlt").value = v.agenciaAlt;
    if (v.entrega) { const r = $(`#checkout input[value="${v.entrega}"]`); if (r) r.checked = true; }
    if (v.entrega === "provincia" && v.dep) loadUbigeo().then(() => setUbigeo(v)).catch(() => {});
  } catch (_) {}
  $("#coDep").addEventListener("change", () => setUbigeo());
  $("#coPrv").addEventListener("change", () => setUbigeo({ prov: $("#coPrv").value }));
  $("#cartNext").addEventListener("click", () => showCheckout(true));
  $("#coBack").addEventListener("click", () => showCheckout(false));
  $("#checkout").addEventListener("input", renderCheckout);
  $("#checkout").addEventListener("change", e => { if (e.target.name === "horario") { HORARIO = e.target.value; $("#coHorF").classList.remove("err"); } });
  $("#checkout").addEventListener("change", renderCheckout);
  $("#checkout").addEventListener("submit", e => {
    e.preventDefault();
    const o = coData(), need = [["coName", o.nombre]], opts = $(".co__opts");
    if (!o.entrega) { opts.classList.remove("shake"); void opts.offsetWidth; opts.classList.add("shake"); toast("Elige cómo quieres recibir tu pedido"); return; }
    if (o.entrega === "domicilio") need.push(["coDist", o.distrito], ["coAddr", o.direccion]);
    if (o.entrega === "provincia") need.push(["coDep", o.dep], ["coPrv", o.prov], ["coDistP", o.distP], ["coAg", o.agencia || o.agenciaAlt]);
    const bad = need.filter(([, v]) => !v).map(([id]) => id);
    $$("#checkout .co__f").forEach(f => f.classList.remove("err"));
    if (bad.length) { bad.forEach(id => document.getElementById(id).closest(".co__f").classList.add("err")); document.getElementById(bad[0]).focus(); toast("Completa los datos marcados"); return; }
    if (o.entrega === "domicilio" && !$("#coHorF").hidden && !o.horario) {
      const hf = $("#coHorF"); hf.classList.remove("err"); void hf.offsetWidth; hf.classList.add("err");
      hf.scrollIntoView({ block: "center", behavior: "smooth" }); toast("Elige cuándo quieres recibir tu pedido"); return;
    }
    if (cartOut()) { toast("Quita las prendas agotadas para continuar"); showCheckout(false); return; }
    const cup = cuponElegido();
    if (cup && !efectoCuponCarrito(cup, o.entrega)) { toast("Eso no sirve en este pedido. Elige «No usar mis puntos» u otra opción"); $("#coCupSel").focus(); return; }
    try { localStorage.setItem(CO_KEY, JSON.stringify({ ...o, horario: undefined })); } catch (_) {} // el horario no se guarda: cambia con la hora
    const codigo = nuevoCodigo();
    irAWhatsApp(waLink(orderMsg(o, codigo, cup)), {
      codigo, origen: "carrito", datos: o, // eta = el día que eligió (o el estimado): el panel avisa si la reserva queda para después
      eta: o.entrega === "provincia" ? undefined : o.horario === "ya" ? claveDia(ahora()) : o.horario ? o.horario.slice(0, 10) : etaDe((entregaDelCarrito(o.entrega) || {}).f),
      items: cart.map(x => ({ slug: x.slug, color: x.color, talla: x.size, cantidad: x.qty })),
      ...(cup ? (cup.recompensa ? { canje: cup.recompensa } : { cupon: cup.codigo }) : {}),
    }, "Abriendo WhatsApp con tu pedido…");
    // Lo usado deja de ofrecerse (el cupón ya está en este pedido; los puntos del canje ya se gastaron)
    if (cup) { if (cup.recompensa) puntosCarrito -= cup.puntos; else cuponesCarrito = cuponesCarrito.filter(c => c.codigo !== cup.codigo); $("#coCupSel").value = ""; pintarCupones(); renderCheckout(); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });
  // Si el cliente tiene la tienda abierta en otra pestaña, el carrito se mantiene igual
  addEventListener("storage", e => { if (e.key === CART_KEY) { loadCart(); renderCart(); } });
}

/* =========================================================
   WHATSAPP Y CUENTA
   Antes de ir a WhatsApp: SI el cliente no tiene cuenta → ventana para crearla (una vez por visita);
   SI ya tiene cuenta → va directo. Cada pedido se guarda en la base (pendiente) con su código.
   ========================================================= */
const PEND_KEY = "maison_pendiente", VISTO_KEY = "maison_invitado";
const sesStore = {
  get: k => { try { return sessionStorage.getItem(k); } catch (_) { return null; } },
  set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (_) {} },
};
function abrirUrl(url) { const w = window.open(url, "_blank"); if (w) w.opener = null; else location.href = url; }
/* Guarda el pedido aunque la página se cierre al abrir WhatsApp (keepalive) */
function registrarPedido(ped) {
  if (!ped) return;
  try { fetch("/api/pedidos", { method: "POST", keepalive: true, credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(ped) }).catch(() => {}); } catch (_) {}
}
function irAWhatsApp(url, ped, aviso) {
  const seguir = () => { registrarPedido(ped); abrirUrl(url); if (aviso) toast(aviso); };
  if (SES.google && !SES.cliente && sesStore.get(VISTO_KEY) !== "1" && $("#accModal")) abrirCuentaModal({ url, ped, seguir });
  else seguir();
}

/* La página de atrás queda fija mientras la ventana está abierta (también en iPhone) */
let scrollLock = null;
function bloquearScroll(on) {
  const s = document.body.style;
  if (on && !scrollLock) {
    scrollLock = { y: scrollY, css: s.cssText };
    Object.assign(s, { position: "fixed", top: `-${scrollLock.y}px`, left: "0", right: "0", width: "100%", overflow: "hidden" });
  } else if (!on && scrollLock) {
    s.cssText = scrollLock.css; scrollTo({ top: scrollLock.y, behavior: "instant" }); scrollLock = null;
  }
}
/* ---------- Cumpleaños del cliente: solo día y mes ("MM-DD"), nunca el año ---------- */
function cumpleMeses() { return ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"]; }
const cumpleTope = mes => [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1] || 31;
function cumpleSelects(id) {
  const dias = Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}">${i + 1}</option>`).join("");
  const meses = cumpleMeses().map((m, i) => `<option value="${i + 1}">${m[0].toUpperCase() + m.slice(1)}</option>`).join("");
  return `<div class="cumple-sel"><select id="${id}D" aria-label="Día de tu cumpleaños"><option value="">Día</option>${dias}</select>
    <select id="${id}M" aria-label="Mes de tu cumpleaños"><option value="">Mes</option>${meses}</select></div>`;
}
/* Al elegir el mes se apagan los días que ese mes no tiene (el 29 de febrero sí vale) */
function cumpleEnlazar(id) {
  const d = $(`#${id}D`), m = $(`#${id}M`); if (!d || !m) return;
  m.addEventListener("change", () => {
    const tope = cumpleTope(+m.value);
    [...d.options].forEach(o => { if (o.value) o.disabled = +o.value > tope; });
    if (+d.value > tope) d.value = "";
  });
}
/* "MM-DD" si eligió los dos · null si dejó los dos vacíos · false si eligió solo uno */
function cumpleLeer(id) {
  const d = +($(`#${id}D`) || {}).value || 0, m = +($(`#${id}M`) || {}).value || 0;
  if (!d && !m) return null;
  if (!d || !m || d > cumpleTope(m)) return false;
  return `${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
const cumpleTexto = c => `${+c.slice(3)} de ${cumpleMeses()[+c.slice(0, 2) - 1]}`;
/* Cuánto falta hasta las 00:00 (hora de Lima) del cumpleaños: días, horas y minutos; { hoy: true } durante ese día.
   En años no bisiestos, el 29 de febrero se celebra el 28. */
function cumpleFalta(c) {
  const ahora = Date.now(), y = +new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date()).slice(0, 4);
  const cm = +c.slice(0, 2), cd = +c.slice(3), bis = a => (a % 4 === 0 && a % 100 !== 0) || a % 400 === 0;
  const en = a => Date.UTC(a, cm - 1, cm === 2 && cd === 29 && !bis(a) ? 28 : cd, 5); // 00:00 en Lima = 05:00 UTC
  let t = en(y);
  if (ahora >= t + 864e5) t = en(y + 1);
  if (ahora >= t) return { hoy: true };
  const ms = t - ahora;
  return { dias: Math.floor(ms / 864e5), horas: Math.floor(ms / 36e5) % 24, min: Math.floor(ms / 6e4) % 60 };
}

let accCtx = null;
function abrirCuentaModal(ctx = {}) {
  const m = $("#accModal"); if (!m) return;
  accCtx = ctx;
  $("#accSkip").textContent = ctx.seguir ? "No, gracias. Ir a WhatsApp" : "Ahora no";
  $("#accAcepto").checked = false; $("#accGoogle").disabled = true;
  m.classList.add("open"); m.setAttribute("aria-hidden", "false"); bloquearScroll(true);
  setTimeout(() => $(".acc-modal__x", m).focus(), 60);
}
function cerrarModal(sel) {
  const m = $(sel); if (!m || !m.classList.contains("open")) return false;
  m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); bloquearScroll(false);
  return true;
}
function mostrarCuenta() {
  const on = SES.google || !!SES.cliente, c = SES.cliente, b = $("#acctBtn");
  if (b) {
    b.hidden = !on; b.classList.toggle("is-in", !!c);
    b.setAttribute("aria-label", c ? "Mi cuenta" : "Registrarme o entrar a mi cuenta");
    b.innerHTML = !c ? I.user : c.foto ? `<img src="${esc(c.foto)}" alt="" referrerpolicy="no-referrer">` : `<span>${esc((c.nombre || c.email || "?").trim()[0].toUpperCase())}</span>`;
  }
  $$(".js-acct").forEach(a => (a.hidden = !on));
}
function initCuenta() {
  // Todos los enlaces de WhatsApp de la tienda pasan por irAWhatsApp (los que son pedido traen _pedido)
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const x = a._pedido && a._pedido();
    irAWhatsApp(x ? waLink(x.msg) : a.href, x ? x.ped : null);
  });
  mostrarCuenta();
  const m = $("#accModal"), listo = $("#accListo");
  if (!m) return;
  $("#acctBtn")?.addEventListener("click", e => { if (!SES.cliente) { e.preventDefault(); abrirCuentaModal(); } });
  // Cerrar con la X, tocando afuera o con Escape: no se va a WhatsApp y la ventana no vuelve a salir en esta visita
  $$("[data-acc-x]", m).forEach(el => el.addEventListener("click", () => { cerrarModal("#accModal"); sesStore.set(VISTO_KEY, "1"); }));
  $("#accSkip").addEventListener("click", () => {
    sesStore.set(VISTO_KEY, "1"); cerrarModal("#accModal");
    if (accCtx && accCtx.seguir) accCtx.seguir();
  });
  $("#accAcepto").addEventListener("change", e => ($("#accGoogle").disabled = !e.target.checked));
  cumpleEnlazar("accCumple");
  $("#accGoogle").addEventListener("click", () => {
    if (!$("#accAcepto").checked) return;
    const cumple = cumpleLeer("accCumple");
    if (cumple === false) return toast("Completa el día y el mes de tu cumpleaños, o déjalos en blanco");
    if (accCtx && accCtx.url) sesStore.set(PEND_KEY, JSON.stringify({ url: accCtx.url, ped: accCtx.ped || null }));
    location.href = `/api/auth/google?acepto=1&promos=${$("#accPromos").checked ? 1 : 0}${cumple ? "&cumple=" + cumple : ""}&volver=${encodeURIComponent(location.pathname + location.search)}`;
  });
  $$("[data-acc-x]", listo).forEach(el => el.addEventListener("click", () => { cerrarModal("#accListo"); sesStore.set(PEND_KEY, null); }));
  $("#accSeguir").addEventListener("click", () => {
    let p = null; try { p = JSON.parse(sesStore.get(PEND_KEY)); } catch (_) {}
    sesStore.set(PEND_KEY, null); cerrarModal("#accListo");
    if (p && p.url) { registrarPedido(p.ped); abrirUrl(p.url); }
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (cerrarModal("#accModal")) sesStore.set(VISTO_KEY, "1");
    if (cerrarModal("#accListo")) sesStore.set(PEND_KEY, null);
  });

  // Vuelta de Google: #cuenta=lista (cuenta nueva) | hola (ya tenía) | cancelado | error | no-disponible | falta-aceptar
  const h = location.hash.match(/^#cuenta=([\w-]+)/);
  if (!h) return;
  history.replaceState(null, "", location.pathname + location.search);
  const r = h[1], nombre = SES.cliente ? (SES.cliente.nombre || "").split(" ")[0] : "";
  if ((r === "lista" || r === "hola") && SES.cliente) {
    const saludo = r === "lista" ? `¡Bienvenido a MAISON${nombre ? ", " + nombre : ""}!` : `¡Hola de nuevo${nombre ? ", " + nombre : ""}!`;
    if (sesStore.get(PEND_KEY)) {
      $("#accListoT").textContent = saludo;
      $("#accListoP").textContent = r === "lista" ? "Tu cuenta ya está lista. Sigamos con tu pedido." : "Ya entraste a tu cuenta. Sigamos con tu pedido.";
      listo.classList.add("open"); listo.setAttribute("aria-hidden", "false"); bloquearScroll(true);
    } else toast(r === "lista" ? `${saludo} Tu cuenta está lista` : saludo);
  } else if (r === "cancelado") toast("No se creó la cuenta. Puedes hacerlo cuando quieras");
  else toast("No pudimos registrarte con Google. Inténtalo de nuevo");
}

/* ---------- Vista rápida ---------- */
const qv = { p: null, size: null, color: null };
function openQV(slug, size, color) {
  const p = findProduct(slug); if (!p || !$("#modal")) return;
  // Empieza en el color de la tarjeta (si lo indica y tiene esa talla), si no en un color que tenga la talla tocada (o cualquier talla disponible)
  const col = (color && p.colors.find(([c]) => c === color && (!size || tallaLibre(p, size, c))))
    || (size && p.colors.find(([c]) => tallaLibre(p, size, c))) || p.colors.find(([c]) => colorLibre(p, c)) || p.colors[0];
  Object.assign(qv, { p, size: size || null, color: col[0] });
  setPic($("#qvImg"), colorImgs(p, qv.color)[0], "(max-width:640px) 100vw, 480px"); $("#qvImg").alt = p.name;
  $("#qvCat").textContent = [catOf(p.cat)?.name, lineName(p)].filter(Boolean).join(" · ");
  $("#qvName").textContent = p.name;
  $("#qvPrice").innerHTML = priceHTML(p, false) + (p.old ? `<span class="tag">-${pct(p)}%</span>` : "");
  $("#qvColorName").textContent = qv.color;
  $("#qvColors").innerHTML = p.colors.map(([n, c]) => `<button type="button" class="${n === qv.color ? "on" : ""}${colorLibre(p, n) ? "" : " sw-out"}" style="background:${c}" title="${n}${colorLibre(p, n) ? "" : " (agotado)"}" aria-label="Color ${n}${colorLibre(p, n) ? "" : ", agotado"}" data-c="${n}"></button>`).join("");
  $$("#qvColors button").forEach(b => b.addEventListener("click", () => {
    $$("#qvColors button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    qv.color = b.dataset.c; $("#qvColorName").textContent = qv.color; setPic($("#qvImg"), colorImgs(qv.p, qv.color)[0], "(max-width:640px) 100vw, 480px"); qvSizes(); updateQV();
  }));
  qvSizes();
  $("#qvMore").href = productUrl(p);
  $("#qvAdd").disabled = !!p.agotado;
  $("#qvAdd").lastChild.textContent = p.agotado ? "Agotado" : "Agregar al carrito";
  $("#qvWa").hidden = !!p.agotado;
  updateQV();
  const m = $("#modal"); m.classList.add("open"); m.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
/* Tallas de la vista rápida según el color elegido (las agotadas no se pueden elegir) */
function qvSizes() {
  const p = qv.p;
  if (qv.size && !tallaLibre(p, qv.size, qv.color)) qv.size = null;
  $("#qvSizes").innerHTML = p.sizes.map(s => tallaLibre(p, s, qv.color)
    ? `<button type="button"${s === qv.size ? ' class="on"' : ""} aria-label="${tallaAria(p, qv.color, s)}">${s}</button>`
    : `<button type="button" class="no" disabled aria-label="Talla ${s} agotada">${s}</button>`).join("");
  $$("#qvSizes button:not(:disabled)").forEach(b => b.addEventListener("click", () => {
    $$("#qvSizes button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    qv.size = b.textContent; updateQV();
  }));
}
function updateQV() { $("#qvWa").href = waLink(productMsg(qv.p, { size: qv.size, color: qv.color })); pintarEnt($("#qvEnt"), entregaEtiqueta(qv.p, qv.color, qv.size)); }
function closeQV() {
  const m = $("#modal"); if (!m || !m.classList.contains("open")) return;
  m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); document.body.style.overflow = "";
}
function initQV() {
  const m = $("#modal"); if (!m) return;
  $$("[data-close]", m).forEach(el => el.addEventListener("click", closeQV));
  guardSize($("#qvWa"), () => qv.size, $("#qvSizes"));
  $("#qvWa")._pedido = () => {
    const codigo = nuevoCodigo();
    return { msg: productMsg(qv.p, { size: qv.size, color: qv.color, codigo }), ped: { codigo, origen: "producto", eta: etaDe(fechaDe(qv.p, qv.color, qv.size, 1)), items: [{ slug: qv.p.slug, color: qv.color, talla: qv.size, cantidad: 1 }] } };
  };
  $("#qvAdd").addEventListener("click", () => {
    if (!needSize(qv.size, $("#qvSizes"))) return;
    closeQV();
    addToCart(qv.p, { size: qv.size, color: qv.color, qty: 1 });
  });
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-qv]");
    if (b) { e.preventDefault(); openQV(b.dataset.qv, b.dataset.size, b.dataset.color); }
  });
}

/* =========================================================
   TRANSICIÓN EXACTA: panel de la intro → banner de la colección
   ========================================================= */
const VT_KEY = "maison_vt";
/* Rectángulo real que ocupa una foto con object-fit:cover (y zoom s) dentro de una caja */
function coverRect(box, nw, nh, posY = 0.3, s = 1) {
  const k = Math.max(box.width / nw, box.height / nh), cw = nw * k, ch = nh * k;
  const ox = (box.width - cw) / 2, oy = (box.height - ch) * posY;
  return { x: box.left + box.width / 2 + (ox - box.width / 2) * s, y: box.top + box.height / 2 + (oy - box.height / 2) * s, w: cw * s, h: ch * s };
}
/* En la colección: la foto parte exactamente de donde estaba el panel y vuela hasta el banner */
function flyIn() {
  const v = window.__VT, root = document.documentElement;
  if (!v) return;
  window.__VT = null;
  const finish = () => root.classList.remove("vt-in", "vt-run");
  const hero = $("#hero"), slideImg = hero && $(".slide img", hero);
  if (!hero || !slideImg || !v.nw || !v.nh) { finish(); return; }
  if (v.k && fotoKey(slideImg.currentSrc || slideImg.src) !== v.k && FOTOS[v.k]) setPic(slideImg, v.k);
  hero.classList.add("vt-hold");

  const fly = document.createElement("div");
  fly.className = "vt-fly"; fly.dataset.estilo = ESTILO; fly.setAttribute("aria-hidden", "true");
  fly.innerHTML = `<div class="vt-cover"></div><div class="vt-clip"><img class="vt-img" alt=""><i class="vt-shade vt-shade--from"></i><i class="vt-shade vt-shade--to"></i></div>`;
  document.body.appendChild(fly);
  const im = $(".vt-img", fly);
  if (slideImg.srcset) { im.sizes = slideImg.sizes; im.srcset = slideImg.srcset; }
  im.src = slideImg.currentSrc || slideImg.src || v.src;

  let started = false;
  const start = () => {
    if (started) return; started = true;
    const W = fly.clientWidth, H = fly.clientHeight, T = hero.getBoundingClientRect();
    const F = coverRect(T, v.nw, v.nh, 0.18, 1); // igual que .slide img (object-position: center 18%)
    const [bx, by, bw, bh] = v.box, [ix, iy, iw] = v.img;
    const inset = (x, y, w, h) => `inset(${y}px ${W - x - w}px ${H - y - h}px ${x}px)`;
    const rect = (x, y, w, h) => ({ left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
    Object.assign(im.style, rect(F.x, F.y, F.w, F.h));
    const opt = { duration: 950, easing: "cubic-bezier(.7,0,.2,1)", fill: "both" };
    const anims = [
      $(".vt-clip", fly).animate([{ clipPath: inset(bx, by, bw, bh) }, { clipPath: inset(T.left, T.top, T.width, T.height) }], opt),
      im.animate([{ transform: `translate(${ix - F.x}px, ${iy - F.y}px) scale(${iw / F.w})` }, { transform: "none" }], opt),
      $(".vt-shade--from", fly).animate([{ ...rect(bx, by, bw, bh), opacity: 1 }, { ...rect(T.left, T.top, T.width, T.height), opacity: 0 }], opt),
      $(".vt-shade--to", fly).animate([{ ...rect(bx, by, bw, bh), opacity: 0 }, { ...rect(T.left, T.top, T.width, T.height), opacity: 1 }], opt),
      $(".vt-cover", fly).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 620, delay: 330, easing: "ease-out", fill: "both" }),
    ];
    // Mismo cuadro: se reemplaza el dibujo inicial (CSS) por la foto real, sin que se note
    fly.classList.add("go");
    root.classList.remove("vt-in");
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return; cleaned = true;
      hero.classList.remove("vt-hold");
      fly.remove();
      root.classList.remove("vt-run");
    };
    Promise.all(anims.map(a => a.finished)).then(cleanup, cleanup);
    setTimeout(cleanup, 950 + 1500); // por si el navegador pausa la animación
  };
  (im.decode ? im.decode() : Promise.resolve()).then(() => requestAnimationFrame(start), () => requestAnimationFrame(start));
  setTimeout(start, 900);
}

/* =========================================================
   PÁGINA: INTRO (index.html)
   ========================================================= */
function initIntro() {
  const intro = $("#intro"), mark = $("#introMark"), slot = $("#logoSlot");
  if (!intro) return;
  mark.innerHTML = logoAnimSVG();
  slot.innerHTML = logoSVG("stacked");
  intro.style.setProperty("--logo-ratio", (VB.stacked[2] / VB.stacked[3]).toFixed(3));
  $$(".choice").forEach(a => {
    const st = styleOf(a.dataset.estilo), im = $("img", a); if (!st) return;
    a.href = st.page;
    if (im && im.dataset.foto !== st.panel) setPic(im, st.panel, im.sizes || "50vw");
  });

  let timer;
  const goChoose = () => {
    if (intro.classList.contains("to-choose")) return;
    clearTimeout(timer);
    intro.classList.add("drawn");
    const a = mark.getBoundingClientRect(), b = slot.getBoundingClientRect();
    const s = b.width / a.width;
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    mark.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
    intro.classList.remove("lock");
    intro.classList.add("to-choose");
    setTimeout(() => intro.classList.add("placed"), 700);
  };

  // Quien ya vio la intro en esta visita va directo a elegir
  let seen = false;
  try { seen = sessionStorage.getItem("maison_intro") === "1"; sessionStorage.setItem("maison_intro", "1"); } catch (e) {}
  if (REDUCE || seen || location.hash === "#elegir") {
    intro.classList.add("no-anim", "drawn", "to-choose", "placed");
  } else {
    intro.classList.add("lock");
    requestAnimationFrame(() => requestAnimationFrame(() => intro.classList.add("play")));
    timer = setTimeout(goChoose, 1900);
    $("#introSkip").addEventListener("click", goChoose);
    $(".intro__stage").addEventListener("click", goChoose);
    document.addEventListener("keydown", e => { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") goChoose(); }, { once: true });
  }

  /* Al elegir: el panel elegido queda quieto (se congela su tamaño y zoom), lo demás se desvanece,
     y se guarda la posición exacta de la foto para que la colección continúe el movimiento. */
  $$(".choice").forEach(a => a.addEventListener("click", e => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    remember(a.dataset.estilo);
    if (REDUCE) return;
    e.preventDefault();
    if (intro.classList.contains("leaving")) return;
    $$(".choice").forEach(c => { c.style.flexGrow = getComputedStyle(c).flexGrow; c.style.transition = "opacity .28s"; });
    const img = $("img", a), zoom = getComputedStyle(img).transform;
    img.style.transform = zoom; img.style.transition = "none";
    const st = styleOf(a.dataset.estilo), pre = new Image();
    if (st) { pre.sizes = SZ.full; pre.srcset = fotoSrcset(st.heroes[0].img); pre.src = fotoUrl(st.heroes[0].img, 1200); }
    intro.classList.add("leaving");
    a.classList.add("chosen");
    $$(".choice").forEach(o => o !== a && o.classList.add("dim"));
    setTimeout(() => {
      const box = a.getBoundingClientRect();
      const s = zoom && zoom !== "none" ? new DOMMatrixReadOnly(zoom).a : 1;
      const r = coverRect(box, img.naturalWidth, img.naturalHeight, 0.3, s);
      try {
        sessionStorage.setItem(VT_KEY, JSON.stringify({
          e: a.dataset.estilo, t: Date.now(), src: img.currentSrc || img.src, nw: img.naturalWidth, nh: img.naturalHeight,
          k: fotoKey(img.currentSrc || img.src), box: [box.left, box.top, box.width, box.height], img: [r.x, r.y, r.w, r.h], bg: fotoColor(img.currentSrc || img.src),
        }));
      } catch (_) {}
      location.href = a.href;
    }, 300);
  }));
  addEventListener("pageshow", e => {
    if (!e.persisted) return;
    intro.classList.remove("leaving");
    $$(".choice").forEach(c => {
      c.classList.remove("chosen", "dim"); c.style.flexGrow = ""; c.style.transition = "";
      const im = $("img", c); im.style.transform = ""; im.style.transition = "";
    });
  });
}

/* =========================================================
   PÁGINA: COLECCIÓN (badass.html / martir.html)
   ========================================================= */
const packReady = estilo => PACK.steps.every(s => PRODUCTS.some(p => p.estilo === estilo && hasPrice(p) && s.tipos.includes(catOf(p.cat)?.tipo)));
const soonHTML = (what, msg) => `<div class="soon"><b>${esc(what)} llega muy pronto</b><p>${esc(msg)}</p><a class="btn-outline" href="${waLink(`Hola ${C.store} 👋, quiero saber cuándo llega ${what}.`)}" target="_blank" rel="noopener">${I.wa}Avísame por WhatsApp</a></div>`;
function initColeccion() {
  const st = styleOf(ESTILO), root = $("#coleccion");
  if (!st || !root) return;
  remember(st.slug);
  const items = PRODUCTS.filter(p => p.estilo === st.slug);
  const deals = items.filter(p => p.deal);
  const cats = CATS.filter(c => st.lines.includes(c.linea) && catVisible(c));
  const catsWith = cats.filter(c => items.some(p => p.cat === c.slug));
  const off = Math.round(PACK.discount * 100);

  root.innerHTML = `
  ${heroHTML(st)}
  ${st.marquee ? `<div class="mq" aria-hidden="true"><div class="mq__track">${st.marquee.map(w => `<span>${esc(w)}</span>`).join("").repeat(2)}</div></div>` : ""}
  ${topVentasHTML(st, items)}
  ${linesHTML(st, items)}

  <section class="cats" id="ofertas">
    <div class="wrap">
      <div class="cats__head reveal">
        <div><div class="label">Categorías<span class="line"></span></div><h2 class="h2">Compra por prenda</h2></div>
        ${deals.length ? `<a class="cdx" href="tienda.html?estilo=${st.slug}&ofertas=1" aria-label="Ver ofertas del día">
          <span class="cdx__txt"><small>Solo por hoy</small><b>Ofertas del día</b><em>${deals.length} ${deals.length === 1 ? "prenda" : "prendas"} con descuento</em></span>
          <span class="countdown countdown--sm" role="timer" aria-label="Tiempo restante de las ofertas">
            <span class="cd-unit"><b id="tH">00</b><span>h</span></span><i class="cd-sep" aria-hidden="true"></i>
            <span class="cd-unit"><b id="tM">00</b><span>min</span></span><i class="cd-sep" aria-hidden="true"></i>
            <span class="cd-unit"><b id="tS">00</b><span>seg</span></span>
          </span>
        </a>` : ""}
        <div class="head-right"><a href="tienda.html?estilo=${st.slug}" class="see-all">Ver todas <span>→</span></a>${arrowsHTML("trackCats")}</div>
      </div>
      <div class="track" id="trackCats">${cats.map(c => catCardHTML(c)).join("")}</div>
    </div>
  </section>

  ${packReady(st.slug) ? `<section class="pack-cta">
    <div class="wrap">
      <a class="pack-cta__in" href="pack.html?estilo=${st.slug}">
        <span class="pack-cta__off">−${off}%</span>
        <span class="pack-cta__txt"><small>Pack Deluxe · ${esc(st.name)}</small><b>Arma tu outfit de 3 prendas y ahorra ${off}%</b><em>${st.slug === "badass" ? "Elige una polera, un jean y una casaca" : "Elige un polo, un pantalón y una casaca"}: el descuento se aplica solo.</em></span>
        <span class="btn btn--light">Armar mi pack <span>→</span></span>
      </a>
    </div>
  </section>` : ""}

  ${items.length ? `<section id="coleccion-grid">
    <div class="wrap">
      <div class="sec-head reveal"><div><div class="label">La colección<span class="line"></span></div><h2 class="h2">Todo ${esc(st.name)}</h2></div><a href="tienda.html?estilo=${st.slug}" class="see-all">Filtrar en la tienda <span>→</span></a></div>
      <div class="chipbar" id="collChips" role="group" aria-label="Filtrar por categoría">
        <button type="button" class="on" data-c="" aria-pressed="true">Todo <small>${items.length}</small></button>
        ${st.lines.length > 1 ? st.lines.map(l => `<button type="button" data-l="${l}" aria-pressed="false">${esc(lineOf(l).name)} <small>${items.filter(p => p.linea === l).length}</small></button>`).join("") : ""}
        ${catsWith.map(c => `<button type="button" data-c="${c.slug}" aria-pressed="false">${c.name} <small>${items.filter(p => p.cat === c.slug).length}</small></button>`).join("")}
      </div>
      <div class="grid grid--wide" id="collGrid">${items.map(p => cardHTML(p)).join("")}</div>
    </div>
  </section>` : ""}

  ${st.quote ? `<div class="quote"><div class="wrap"><p>“${esc(st.quote)}”</p><span>${esc(C.store)} · ${esc(st.name)}</span></div></div>` : ""}

  <section class="editorial editorial--${st.slug}">
    <div class="editorial__in">
      <div class="editorial__img" style="background:${fotoColor(st.editorial.img)}">${pic(st.editorial.img, SZ.half, { fade: true })}</div>
      <div class="editorial__txt reveal">
        <div class="label">${esc(st.editorial.kicker)}<span class="line"></span></div>
        <h2>${esc(st.editorial.title)}</h2>
        <p>${esc(st.editorial.text)}</p>
        <a href="${items.length ? `tienda.html?estilo=${st.slug}` : "#lineas"}" class="btn ${st.slug === "badass" ? "btn--light" : "btn--teal"}">${items.length ? `Comprar ${esc(st.name)}` : "Ver lo que viene"} <span>→</span></a>
      </div>
    </div>
  </section>

  <section class="perks" data-perks></section>`;

  document.title = `${st.name} · ${C.store}`;
  $("#collChips")?.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#collChips button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    const list = b.dataset.l ? items.filter(p => p.linea === b.dataset.l) : b.dataset.c ? items.filter(p => p.cat === b.dataset.c) : items;
    $("#collGrid").innerHTML = list.map(p => cardHTML(p)).join("");
  });
  initHero();
  initCountdown();
}

/* «Lo más vendido»: lo primero bajo el banner. Se arma solo con las prendas del mundo que tienen stock FÍSICO
   (panel → Stock › Físico) en algún color visible y talla disponible; primero las que tienen más unidades.
   Cada tarjeta muestra el color que tiene stock físico. Si ninguna tiene, la sección no aparece. */
const fisicoColor = (p, color) => p.sizes.reduce((n, t) => n + (tallaLibre(p, t, color) ? fisicoDe(p, color, t) : 0), 0);
function topVentasHTML(st, items) {
  const list = items.filter(p => !p.agotado).map(p => {
    const cols = p.colors.map(([c]) => [c, fisicoColor(p, c)]).filter(([, n]) => n > 0);
    return cols.length ? { p, color: cols[0][0], n: cols.reduce((s, [, n]) => s + n, 0) } : null;
  }).filter(Boolean).sort((a, b) => b.n - a.n);
  if (!list.length) return "";
  return `<section class="top-ventas" id="lo-mas-vendido" aria-label="Lo más vendido">
    <div class="wrap">
      <div class="sec-head reveal"><div><div class="label">${esc(st.name)}<span class="line"></span></div><h2 class="h2">Lo más vendido</h2></div>${arrowsHTML("trackTop")}</div>
      <div class="track" id="trackTop">${list.map(x => cardHTML(x.p, x.color !== x.p.colors[0][0] ? { color: x.color } : undefined)).join("")}</div>
    </div>
  </section>`;
}

/* Bloques de cada línea dentro del mundo: Bassic y Bleesst (Badass) o Maison × Uomo Cattivo (Martir) */
/* Marcas con exclusividad en la línea: aviso discreto de "muy pronto" con su Instagram */
function alliesHTML(l) {
  if (!l.allies || !l.allies.length) return "";
  return `<div class="ln__allies"><span class="ln__allies-k">Muy pronto en ${esc(l.name)} · En exclusiva</span><div class="ln__allies-list">${l.allies.map(a => `<a href="https://www.instagram.com/${a.ig}/" target="_blank" rel="noopener" aria-label="${esc(a.name)} en Instagram (@${a.ig})">${I.insta}<b>${esc(a.name)}</b><small>@${a.ig}</small></a>`).join("")}</div></div>`;
}
function linesHTML(st, items) {
  return `<section class="lines lines--${st.slug}" id="lineas">${st.lines.map((slug, i) => {
    const l = lineOf(slug), id = "trackLine" + i;
    const list = l.top ? l.top.slugs.map(s => items.find(p => p.slug === s)).filter(Boolean) : items.filter(p => p.linea === slug);
    const name = l.slug === "bleesst" ? `<img class="ln__logo" src="${l.logo}" alt="Bleesst" width="956" height="298" loading="lazy">`
      : l.slug === "uomo-cattivo" ? `<span class="ln__collab"><img class="ln__mono" src="${l.logo}" alt="" width="219" height="216" loading="lazy"><span>Uomo Cattivo</span></span>`
      : `<span class="ln__word">${esc(l.name)}</span>`;
    return `<div class="ln ln--${l.slug}">
      <div class="wrap">
        <div class="ln__head reveal">
          <div class="ln__brand">
            ${l.collab ? `<span class="ln__kicker">Maison <i>×</i> Uomo Cattivo</span>` : `<span class="ln__kicker">${esc(st.name)} · Línea ${i + 1}</span>`}
            <h2 class="ln__name">${name}</h2>
            <p class="ln__tag">${esc(l.tagline)}</p>
          </div>
          <div class="ln__about">
            <p>${esc(l.desc)}</p>
            <ul>${CATS.filter(c => c.linea === slug && catVisible(c)).map(c => `<li><a href="tienda.html?cat=${c.slug}">${esc(c.name)}</a></li>`).join("")}</ul>
            ${alliesHTML(l)}
          </div>
        </div>
        ${list.length ? `<div class="deals-bar ln__bar">${l.top ? `<h3 class="ln__top">${esc(l.top.title)}</h3>` : `<p><b>${esc(l.collab || l.name)}</b> · ${list.length} ${list.length === 1 ? "modelo" : "modelos"}</p>`}<div class="head-right"><a href="tienda.html?linea=${l.slug}" class="see-all">Ver todo <span>→</span></a>${arrowsHTML(id)}</div></div>
        <div class="track" id="${id}">${list.map(p => cardHTML(p)).join("")}</div>` : soonHTML(l.collab || l.name, "Estamos preparando las primeras prendas de esta línea.")}
      </div>
    </div>`;
  }).join("")}</section>`;
}

/* =========================================================
   PÁGINA: TIENDA
   ========================================================= */
const PER_PAGE = 20;
const SORTS = [
  ["recomendado", "Recomendado"], ["nuevo", "Novedades"], ["precio-asc", "Precio: menor a mayor"],
  ["precio-desc", "Precio: mayor a menor"], ["descuento", "Mayor descuento"], ["nombre", "Nombre A–Z"],
];
let shop = {};
function readShop() {
  const u = new URLSearchParams(location.search);
  shop = {
    linea: LINES[u.get("linea")] ? u.get("linea") : "",
    estilo: LINES[u.get("linea")] ? LINES[u.get("linea")].estilo : STYLES[u.get("estilo")] ? u.get("estilo") : "", cat: u.get("cat") || "", q: u.get("q") || "", talla: u.get("talla") || "",
    min: u.get("min") || "", max: u.get("max") || "", ofertas: u.get("ofertas") === "1",
    orden: u.get("orden") || "recomendado", page: Math.max(1, parseInt(u.get("page") || "1", 10) || 1),
  };
}
function writeShop() {
  const u = new URLSearchParams();
  (shop.linea ? ["linea"] : ["estilo"]).concat(["cat", "q", "talla", "min", "max"]).forEach(k => shop[k] && u.set(k, shop[k]));
  if (shop.ofertas) u.set("ofertas", "1");
  if (shop.orden !== "recomendado") u.set("orden", shop.orden);
  if (shop.page > 1) u.set("page", shop.page);
  const qs = u.toString();
  history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
}
function filtered() {
  let list = PRODUCTS.slice();
  if (shop.q) list = searchProducts(shop.q, list);
  if (shop.estilo) list = list.filter(p => p.estilo === shop.estilo);
  if (shop.linea) list = list.filter(p => p.linea === shop.linea);
  if (shop.cat) list = list.filter(p => p.cat === shop.cat);
  if (shop.talla) list = list.filter(p => p.sizes.includes(shop.talla));
  if (shop.min !== "") list = list.filter(p => hasPrice(p) && p.price >= +shop.min);
  if (shop.max !== "") list = list.filter(p => hasPrice(p) && p.price <= +shop.max);
  if (shop.ofertas) list = list.filter(p => p.deal);
  const by = {
    "precio-asc": (a, b) => (a.price ?? 1e9) - (b.price ?? 1e9),
    "precio-desc": (a, b) => (b.price ?? -1) - (a.price ?? -1),
    descuento: (a, b) => pct(b) - pct(a),
    nuevo: (a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0),
    nombre: (a, b) => a.name.localeCompare(b.name, "es"),
  }[shop.orden];
  return by ? list.sort(by) : list;
}
function closeFilters() {
  const f = $("#filters"); if (!f) return;
  f.classList.remove("open"); $("#fOverlay")?.classList.remove("show"); document.body.style.overflow = "";
}
function initTienda() {
  readShop();
  const allSizes = [...new Set(PRODUCTS.flatMap(p => p.sizes))];
  $("#fSort").innerHTML = SORTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
  $("#fSizes").innerHTML = allSizes.map(s => `<button type="button" data-s="${s}">${s}</button>`).join("");

  const set = patch => { Object.assign(shop, patch, patch.page ? {} : { page: 1 }); writeShop(); render(); };

  $("#fStyles").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const l = b.dataset.l || "", v = l ? lineOf(l).estilo : b.dataset.v;
    const keepCat = !shop.cat || PRODUCTS.some(p => p.cat === shop.cat && (!v || p.estilo === v) && (!l || p.linea === l));
    set({ estilo: v, linea: l, cat: keepCat ? shop.cat : "" });
  });
  $("#fCats").addEventListener("click", e => { const b = e.target.closest("button"); if (b) set({ cat: b.dataset.v }); });
  $("#shopCats").addEventListener("click", e => { const b = e.target.closest("button"); if (b) set({ cat: b.dataset.v }); });
  $("#fSizes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) set({ talla: shop.talla === b.dataset.s ? "" : b.dataset.s }); });
  $("#fPrice").addEventListener("submit", e => { e.preventDefault(); set({ min: $("#fMin").value.trim(), max: $("#fMax").value.trim() }); closeFilters(); });
  $("#fDeals").addEventListener("change", e => set({ ofertas: e.target.checked }));
  $("#fSort").addEventListener("change", e => set({ orden: e.target.value }));
  $("#fClear").addEventListener("click", () => { shop = { estilo: "", linea: "", cat: "", q: "", talla: "", min: "", max: "", ofertas: false, orden: shop.orden, page: 1 }; writeShop(); render(); closeFilters(); });
  $("#chips").addEventListener("click", e => { const b = e.target.closest("[data-rm]"); if (b) set(b.dataset.rm === "estilo" ? { estilo: "", linea: "" } : { [b.dataset.rm]: b.dataset.rm === "ofertas" ? false : "" }); });
  $("#pager").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return;
    set({ page: +b.dataset.p });
    $("#shopTop").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#openFilters").addEventListener("click", () => { $("#filters").classList.add("open"); $("#fOverlay").classList.add("show"); document.body.style.overflow = "hidden"; });
  $$("[data-close-filters]").forEach(el => el.addEventListener("click", closeFilters));

  function render() {
    const inStyle = PRODUCTS.filter(p => (!shop.estilo || p.estilo === shop.estilo) && (!shop.linea || p.linea === shop.linea));
    // Mundos y sus líneas
    const on = (v, l) => (l ? shop.linea === l : shop.estilo === v && !shop.linea);
    $("#fStyles").innerHTML = `<button type="button" data-v="" class="${on("") ? "on" : ""}" aria-pressed="${on("")}">Todos · ${PRODUCTS.length}</button>` +
      Object.values(STYLES).map(s => `<button type="button" data-v="${s.slug}" class="${on(s.slug) ? "on" : ""}" aria-pressed="${on(s.slug)}">${esc(s.name)} · ${PRODUCTS.filter(p => p.estilo === s.slug).length}</button>` +
        s.lines.map(l => `<button type="button" class="sub${on(s.slug, l) ? " on" : ""}" data-l="${l}" aria-pressed="${on(s.slug, l)}">${esc(lineOf(l).collab || lineOf(l).name)} · ${PRODUCTS.filter(p => p.linea === l).length}</button>`).join("")).join("");
    // Categorías (cantidades dentro del estilo elegido)
    const catBtns = [{ slug: "", name: "Todas" }, ...CATS].map(c => [c, c.slug ? inStyle.filter(p => p.cat === c.slug).length : inStyle.length]).filter(([c, n]) => !c.slug || n || shop.cat === c.slug);
    $("#fCats").innerHTML = catBtns.map(([c, n]) => `<button type="button" data-v="${c.slug}" class="${shop.cat === c.slug ? "on" : ""}">${c.name}<small>${n}</small></button>`).join("");
    $("#shopCats").innerHTML = catBtns.map(([c]) => `<button type="button" data-v="${c.slug}" class="${shop.cat === c.slug ? "on" : ""}">${c.name}</button>`).join("");
    $$("#fSizes button").forEach(b => b.classList.toggle("on", b.dataset.s === shop.talla));
    $("#fMin").value = shop.min; $("#fMax").value = shop.max;
    $("#fDeals").checked = shop.ofertas;
    $("#fSort").value = shop.orden;

    // Encabezado según filtro
    const cat = catOf(shop.cat), st = styleOf(shop.estilo), ln = lineOf(shop.linea);
    const who = ln ? ln.collab || ln.name : st ? st.name : "";
    const base = shop.q ? `“${shop.q}”` : cat ? cat.name : shop.ofertas ? "Ofertas" : who || "Tienda";
    const title = who && shop.ofertas && !cat && !shop.q ? `${base} ${who}` : base;
    $("#shopTitle").textContent = title;
    $("#shopSub").textContent = shop.q ? "Resultados de tu búsqueda" : who && !cat ? (ln ? `${ln.tagline} ${ln.desc}` : st.desc) : cat ? `${(l => l ? `${l.collab || l.name} · ${l.tagline}` : "")(lineOf(cat.linea))}` : shop.ofertas ? "Precios especiales por tiempo limitado." : "Badass y Martir Atelier en un solo lugar. Consulta tallas y stock por WhatsApp.";
    $("#shopCrumb").textContent = title;
    const catSt = cat && styleOf((lineOf(cat.linea) || {}).estilo);
    const heroImg = (cat && cat.cover) || (st || catSt ? (st || catSt).panel : "prime-verde-a.webp");
    if ($("#shopHeroImg").dataset.foto !== heroImg) setPic($("#shopHeroImg"), heroImg);
    $(".page-hero").classList.toggle("page-hero--badass", shop.estilo === "badass");
    document.body.dataset.estilo = shop.estilo;
    document.title = `${shop.q ? "Búsqueda" : title} · ${C.store}`;

    // Filtros activos
    const chips = [];
    if (shop.q) chips.push(["q", `Búsqueda: ${shop.q}`]);
    if (who) chips.push(["estilo", who]);
    if (cat) chips.push(["cat", cat.name]);
    if (shop.talla) chips.push(["talla", `Talla ${shop.talla}`]);
    if (shop.min) chips.push(["min", `Desde ${money(+shop.min)}`]);
    if (shop.max) chips.push(["max", `Hasta ${money(+shop.max)}`]);
    if (shop.ofertas) chips.push(["ofertas", "Solo ofertas"]);
    $("#chips").innerHTML = chips.map(([k, l]) => `<button type="button" class="chip" data-rm="${k}" aria-label="Quitar filtro ${esc(l)}">${esc(l)} ${I.close}</button>`).join("");
    $("#chips").hidden = !chips.length;
    const nActive = chips.filter(c => c[0] !== "q").length;
    $("#openFilters").innerHTML = `${I.filter}Filtros${nActive ? ` <b>${nActive}</b>` : ""}`;

    // Productos
    const list = filtered(), total = list.length, pages = Math.max(1, Math.ceil(total / PER_PAGE));
    if (shop.page > pages) shop.page = pages;
    const from = (shop.page - 1) * PER_PAGE;
    const pageItems = list.slice(from, from + PER_PAGE);
    $("#shopCount").innerHTML = total
      ? `<b>${from + 1}–${from + pageItems.length}</b> de <b>${total}</b> productos · página ${shop.page} de ${pages}`
      : "0 productos";
    $("#grid").innerHTML = total
      ? pageItems.map(p => cardHTML(p, { style: !shop.estilo })).join("")
      : (cat || who) && !PRODUCTS.some(p => (!cat || p.cat === cat.slug) && (!ln || p.linea === ln.slug) && (!st || p.estilo === st.slug))
      ? `<div class="empty" style="grid-column:1/-1"><h2>${esc(cat ? cat.name : who)} llega muy pronto</h2><p>Estamos preparando estas prendas. Escríbenos y te avisamos apenas estén disponibles.</p><a class="btn btn--dark js-wa-search" href="#" target="_blank" rel="noopener">${I.wa}Preguntar por WhatsApp</a></div>`
      : `<div class="empty" style="grid-column:1/-1"><h2>No encontramos prendas con esos filtros</h2><p>Prueba quitando algún filtro o escríbenos: te ayudamos a encontrar lo que buscas.</p><a class="btn btn--dark js-wa-search" href="#" target="_blank" rel="noopener">${I.wa}Preguntar por WhatsApp</a></div>`;
    const ask = $(".js-wa-search", $("#grid"));
    if (ask) ask.href = waLink(`Hola ${C.store} 👋, estoy buscando ${shop.q || (cat ? cat.name : "una prenda")}${who ? ` de ${who}` : ""}${shop.talla ? ` en talla ${shop.talla}` : ""}. ¿Me pueden ayudar?`);

    // Paginación
    if (pages > 1) {
      let b = `<button type="button" data-p="${shop.page - 1}" ${shop.page === 1 ? "disabled" : ""} aria-label="Página anterior">${I.prev}</button>`;
      for (let n = 1; n <= pages; n++) b += `<button type="button" data-p="${n}" class="${n === shop.page ? "on" : ""}" ${n === shop.page ? 'aria-current="page"' : ""}>${n}</button>`;
      b += `<button type="button" data-p="${shop.page + 1}" ${shop.page === pages ? "disabled" : ""} aria-label="Página siguiente">${I.next}</button>`;
      $("#pager").innerHTML = b;
    } else $("#pager").innerHTML = "";
  }
  render();
}

/* =========================================================
   PÁGINA: PRODUCTO
   ========================================================= */
function initProducto() {
  const root = $("#pdp");
  const qs = new URLSearchParams(location.search), slug = qs.get("p");
  // Enlaces antiguos (?p=polo-luxury&c=Negro) → el apartado de ese color
  const p = findProduct(slug) || PRODUCTS.find(x => x.base === slug && x.colors[0][0] === qs.get("c")) || PRODUCTS.find(x => x.base === slug);
  if (!p) {
    root.innerHTML = `<div class="notfound wrap"><span class="label center">Error 404</span><h1>No encontramos esta prenda</h1><p>Puede que ya no esté disponible o que el enlace esté incompleto. Mira todo lo que tenemos en la tienda.</p><a class="btn btn--dark" href="tienda.html">Ir a la tienda <span>→</span></a></div>`;
    return;
  }
  const cat = catOf(p.cat), st = styleOf(p.estilo), d = pct(p);
  const cParam = new URLSearchParams(location.search).get("c");
  const state = { size: null, color: (p.colors.find(c => c[0] === cParam) || p.colors.find(([c]) => colorLibre(p, c)) || p.colors[0])[0], qty: 1 };
  const out = !!p.agotado;
  let imgs = colorImgs(p, state.color);
  document.body.dataset.estilo = p.estilo;
  document.title = `${p.name} · ${C.store}`;
  $('meta[name="description"]')?.setAttribute("content", `${p.name} a ${money(p.price)}. ${p.desc}`);

  root.innerHTML = `
  <div class="wrap">
    <nav class="crumbs" aria-label="Ruta"><a href="index.html#elegir">Inicio</a><span aria-hidden="true">/</span><a href="${st.page}">${st.name}</a><span aria-hidden="true">/</span><a href="tienda.html?linea=${p.linea}">${esc(lineName(p))}</a><span aria-hidden="true">/</span><span>${esc(p.name)}</span></nav>
    <div class="pdp__layout">
      <div class="gallery">
        <div class="gallery__thumbs" id="gThumbs">${imgs.map((f, i) => `<button type="button" class="${i ? "" : "on"}" data-i="${i}" aria-label="Ver foto ${i + 1}">${pic(f, "84px", { lazy: false })}</button>`).join("")}</div>
        <div class="gallery__wrap">
          <div class="gallery__main" id="gMain">${imgs.map((f, i) => `<figure style="background:${fotoColor(f)}">${pic(f, SZ.half, { lazy: i > 0, high: i === 0, alt: p.name + (i ? ` — foto ${i + 1}` : "") })}</figure>`).join("")}</div>
          ${out ? `<span class="tag tag--out">Agotado</span>` : p.deal ? `<span class="tag">-${d}%</span>` : p.isNew ? `<span class="tag tag--new">Nuevo</span>` : ""}
          <div class="gallery__dots" id="gDots">${imgs.map((_, i) => `<span class="${i ? "" : "on"}"></span>`).join("")}</div>
        </div>
      </div>
      <div class="pdp__info">
        <span class="pdp__cat"><a href="tienda.html?linea=${p.linea}&cat=${p.cat}">${cat?.name || ""}</a> · <a href="tienda.html?linea=${p.linea}">${esc(lineName(p))}</a></span>
        <h1 class="pdp__name">${esc(p.name)}</h1>
        <div class="pdp__price">${priceHTML(p, false)}${p.old ? `<span class="tag">-${d}%</span>` : ""}</div>
        ${p.old && hasPrice(p) ? `<p class="pdp__save">Ahorras ${money(p.old - p.price)}</p>` : !hasPrice(p) ? `<p class="pdp__save">Escríbenos y un asesor te da el precio al momento.</p>` : ""}
        <p class="pdp__desc">${esc(p.desc)}</p>
        <div class="opt">
          <div class="opt-label">Color <em id="pColorName">${esc(state.color)}</em></div>
          <div class="swatches" id="pColors">${p.base
            ? PRODUCTS.filter(x => x.base === p.base).map(x => `<a href="${productUrl(x)}" class="${x === p ? "on" : ""}${x.agotado ? " sw-out" : ""}" style="background:${x.colors[0][1]}" title="${x.colors[0][0]}${x.agotado ? " (agotado)" : ""}" aria-label="Color ${x.colors[0][0]}${x.agotado ? ", agotado" : ""}"${x === p ? ` aria-current="page"` : ""}></a>`).join("")
            : p.colors.map(([n, c]) => `<button type="button" class="${n === state.color ? "on" : ""}${colorLibre(p, n) ? "" : " sw-out"}" style="background:${c}" title="${n}${colorLibre(p, n) ? "" : " (agotado)"}" aria-label="Color ${n}${colorLibre(p, n) ? "" : ", agotado"}" data-c="${n}"></button>`).join("")}</div>
        </div>
        <div class="opt">
          <div class="opt-label">Talla <button type="button" class="link-btn" id="guideBtn" aria-expanded="false" aria-controls="guide">Guía de tallas</button></div>
          <div class="size-btns" id="pSizes"></div>
          <div class="ent-tag" id="pEnt"></div>
          <div class="guide" id="guide">${guideHTML(p, state.color)}</div>
        </div>
        <div class="opt">
          <div class="opt-label">Cantidad</div>
          <div class="pdp__actions">
            <div class="qty"><button type="button" data-q="-1" aria-label="Quitar uno">−</button><output id="pQty" aria-live="polite">1</output><button type="button" data-q="1" aria-label="Agregar uno">+</button></div>
            <button type="button" class="btn-cart" id="pAdd"${out ? " disabled" : ""}>${I.bag}${out ? "Agotado" : "Agregar al carrito"}</button>
          </div>
          <a class="pdp__direct" id="pWa" href="#" target="_blank" rel="noopener">${I.wa}${out ? "Avísame cuando vuelva" : "O pídelo directo por WhatsApp"}</a>
          <p class="pdp__note">Un asesor confirmará <b>stock y talla</b> contigo antes de pagar.</p>
          <button type="button" class="pdp__share" id="pShare">${I.share}Compartir este producto</button>
        </div>
        <div class="pdp__trust">
          <div>${I.truck}<span><b>Envío a domicilio</b> en ${C.distritos.map(esc).join(" y ")}: ${envioTxt()}. Reparto ${franjaTexto(C.reglas.repartoDesde, C.reglas.repartoHasta)}: el día lo ves al elegir la talla. También puedes ${C.recojoActivo ? "<b>recoger en tienda</b> o " : ""}pedir <b>envío a provincia</b> por ${esc(C.courier)}.</span></div>
          <div>${I.swap}<span><b>Cambios</b> hasta ${C.diasCambio} días después de recibir tu pedido</span></div>
          <div>${I.card}<span><b>Paga como prefieras:</b> ${PAGOS.charAt(0).toLowerCase() + PAGOS.slice(1)}</span></div>
        </div>
        <div class="acc">
          <details open><summary>Detalles de la prenda</summary><div class="acc__body"><dl><dt>Línea</dt><dd>${esc(lineName(p))}</dd><dt>Mundo</dt><dd>${st.name}</dd><dt>Ajuste</dt><dd>${esc(p.fit)}</dd>${p.material ? `<dt>Material</dt><dd>${esc(p.material)}</dd>` : ""}<dt>Tallas</dt><dd>${p.sizes.join(" · ")}</dd><dt>Colores</dt><dd>${p.colors.map(c => c[0]).join(", ")}</dd></dl></div></details>
          <details><summary>Cuidado</summary><div class="acc__body">${p.cat === "calzado" ? "Limpiar con un paño húmedo y crema para cuero. Guardar con horma o papel para mantener la forma." : "Lavar a máquina en agua fría con colores similares. Planchar al revés a temperatura media. No usar secadora ni lejía para mantener el color y la forma."}</div></details>
          <details><summary>Envíos y cambios</summary><div class="acc__body">Envío a domicilio: ${envioTxt()}, de ${franjaTexto(C.reglas.repartoDesde, C.reglas.repartoHasta).replace(/^de /, "")}; el día lo ves al elegir la talla.${C.recojoActivo ? " Recojo en tienda sin costo." : ""} Puedes cambiar tu prenda hasta ${C.diasCambio} días después de recibirla, sin uso y con etiqueta. <a class="link-btn" href="ayuda.html#cambios">Ver políticas</a></div></details>
        </div>
      </div>
    </div>
  </div>
  <section class="related">
    <div class="wrap">
      <div class="sec-head"><div><div class="label">También te puede gustar<span class="line"></span></div><h2 class="h2">Completa tu look ${esc(st.name)}</h2></div><div class="head-right"><a class="see-all" href="${st.page}">Ver colección ${esc(st.name)} <span>→</span></a>${arrowsHTML("trackRel")}</div></div>
      <div class="track" id="trackRel"></div>
    </div>
  </section>
  <div class="buybar"><div><small>${p.old && hasPrice(p) ? `Antes ${money(p.old)}` : "Precio"}</small><b>${money(p.price)}</b></div><button type="button" class="btn-cart" id="pAdd2"${out ? " disabled" : ""}>${I.bag}${out ? "Agotado" : "Agregar al carrito"}</button></div>`;

  // Relacionados: mismo estilo (primero otras categorías para completar el look)
  const sameStyle = PRODUCTS.filter(x => x.estilo === p.estilo && x !== p);
  const rel = [...sameStyle.filter(x => x.cat !== p.cat), ...sameStyle.filter(x => x.cat === p.cat)].slice(0, 10);
  $("#trackRel").innerHTML = rel.map(x => cardHTML(x)).join("");

  // Galería (se vuelve a armar al cambiar de color)
  const main = $("#gMain");
  const setActive = i => { $$("#gThumbs button").forEach((t, k) => t.classList.toggle("on", k === i)); $$("#gDots span").forEach((t, k) => t.classList.toggle("on", k === i)); };
  $("#gThumbs").addEventListener("click", e => { const t = e.target.closest("button"); if (t) main.scrollTo({ left: main.clientWidth * +t.dataset.i, behavior: "smooth" }); });
  main.addEventListener("scroll", () => setActive(Math.round(main.scrollLeft / main.clientWidth)), { passive: true });
  if (matchMedia("(hover:hover)").matches) {
    main.addEventListener("mouseover", e => { const f = e.target.closest("figure"); if (f) f.classList.add("zoom"); });
    main.addEventListener("mouseout", e => { const f = e.target.closest("figure"); if (f && !f.contains(e.relatedTarget)) f.classList.remove("zoom"); });
    main.addEventListener("mousemove", e => {
      const f = e.target.closest("figure"); if (!f) return;
      const r = f.getBoundingClientRect();
      f.style.setProperty("--zx", ((e.clientX - r.left) / r.width) * 100 + "%");
      f.style.setProperty("--zy", ((e.clientY - r.top) / r.height) * 100 + "%");
    });
  }
  const showColor = () => {
    const next = colorImgs(p, state.color); if (next === imgs) return; imgs = next;
    $("#gThumbs").innerHTML = imgs.map((f, i) => `<button type="button" class="${i ? "" : "on"}" data-i="${i}" aria-label="Ver foto ${i + 1}">${pic(f, "84px", { lazy: false })}</button>`).join("");
    main.innerHTML = imgs.map((f, i) => `<figure style="background:${fotoColor(f)}">${pic(f, SZ.half, { lazy: false, alt: `${p.name} ${state.color}` + (i ? ` — foto ${i + 1}` : "") })}</figure>`).join("");
    $("#gDots").innerHTML = imgs.map((_, i) => `<span class="${i ? "" : "on"}"></span>`).join("");
    main.scrollTo({ left: 0 });
    try { history.replaceState(null, "", `${location.pathname}?p=${encodeURIComponent(p.slug)}&c=${encodeURIComponent(state.color)}`); } catch (_) {}
  };
  const showGuide = () => { $("#guide").innerHTML = guideHTML(p, state.color); };

  // Opciones
  const aviso = waLink(`Hola ${C.store} 👋, quisiera saber cuándo vuelve *${p.name}*.\n\n🔗 ${absUrl(productUrl(p))}`);
  const update = () => { $("#pWa").href = out ? aviso : waLink(productMsg(p, state)); pintarEnt($("#pEnt"), entregaEtiqueta(p, state.color, state.size, state.qty)); };
  alCambiarHora(update); // al pasar una hora de corte, la etiqueta se actualiza sola
  // Tallas del color elegido: las que están en 0 se ven tachadas y no se pueden elegir
  const pSizes = () => {
    if (state.size && !tallaLibre(p, state.size, state.color)) state.size = null;
    $("#pSizes").innerHTML = p.sizes.map(s => tallaLibre(p, s, state.color)
      ? `<button type="button" data-s="${s}"${s === state.size ? ' class="on"' : ""} aria-label="${tallaAria(p, state.color, s)}">${s}</button>`
      : `<button type="button" class="no" disabled aria-label="Talla ${s} agotada">${s}</button>`).join("");
  };
  pSizes();
  $$("#pColors button").forEach(b => b.addEventListener("click", () => {
    $$("#pColors button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    state.color = b.dataset.c; $("#pColorName").textContent = state.color; showColor(); showGuide(); pSizes(); update();
  }));
  $("#pSizes").addEventListener("click", e => {
    const b = e.target.closest("button[data-s]"); if (!b) return;
    $$("#pSizes button").forEach(x => x.classList.remove("on")); b.classList.add("on");
    state.size = b.dataset.s; update();
  });
  if (!out) $("#pWa")._pedido = () => {
    const codigo = nuevoCodigo();
    return { msg: productMsg(p, { ...state, codigo }), ped: { codigo, origen: "producto", eta: etaDe(fechaDe(p, state.color, state.size, state.qty)), items: [{ slug: p.slug, color: state.color, talla: state.size, cantidad: state.qty }] } };
  };
  $$("[data-q]").forEach(b => b.addEventListener("click", () => {
    state.qty = Math.min(10, Math.max(1, state.qty + +b.dataset.q)); $("#pQty").textContent = state.qty; update();
  }));
  $("#guideBtn").addEventListener("click", e => {
    const open = $("#guide").classList.toggle("open"); e.currentTarget.setAttribute("aria-expanded", open);
  });
  if (!out) guardSize($("#pWa"), () => state.size, $("#pSizes"));
  [$("#pAdd"), $("#pAdd2")].forEach(b => b.addEventListener("click", () => {
    if (out) return;
    if (!needSize(state.size, $("#pSizes"))) { $("#pSizes").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    addToCart(p, { size: state.size, color: state.color, qty: state.qty });
  }));
  $("#pShare").addEventListener("click", async () => {
    const data = { title: `${p.name} · ${C.store}`, text: `${p.name} — ${money(p.price)}`, url: location.href };
    if (navigator.share) { try { await navigator.share(data); } catch (_) {} return; }
    try { await navigator.clipboard.writeText(location.href); toast("Enlace copiado"); }
    catch (_) { toast("Copia el enlace desde la barra del navegador"); }
  });
  update();
}

/* Guía de tallas: tabla de medidas y la imagen de cómo medir (puede cambiar según el color) */
function guideHTML(p, color) {
  const g = guideFor(p, color), img = guideImgFor(p, color);
  if (!g && !img) return `<p>Escríbenos por WhatsApp con tu altura y peso y te recomendamos la talla ideal.</p>`;
  return `${g ? `<div class="guide__scroll"><table><thead><tr>${g.head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${g.rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
    <p>Medidas en centímetros. ¿Dudas? Escríbenos y te ayudamos a elegir.</p>
    ${img ? `<a href="${fotoUrl(img, 1600)}" target="_blank" rel="noopener"><img class="guide__img" src="${fotoUrl(img, 800)}" alt="Tabla de medidas: ${esc(p.name)}" loading="lazy"></a>` : ""}`;
}

/* =========================================================
   PÁGINA: PACK
   ========================================================= */
function initPack() {
  const off = Math.round(PACK.discount * 100);
  const param = new URLSearchParams(location.search).get("estilo");
  let estilo = STYLES[param] ? param : STYLES[stored()] ? stored() : "badass";
  let steps = [], sel = [];

  function build() {
    const st = styleOf(estilo);
    document.body.dataset.estilo = estilo;
    steps = PACK.steps.map(s => ({ ...s, items: PRODUCTS.filter(p => p.estilo === estilo && hasPrice(p) && !p.agotado && s.tipos.includes(catOf(p.cat)?.tipo)) }));
    sel = steps.map(() => ({ slug: null, color: null, size: null }));
    $$("#packStyle button").forEach(b => { const on = b.dataset.v === estilo; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("#packName").textContent = `${PACK.name} ${st.name}`;
    if (steps.some(s => !s.items.length)) {
      $("#packSteps").innerHTML = soonHTML(`El ${PACK.name} ${st.name}`, "Muy pronto podrás armar tu outfit de 3 prendas con descuento. Mientras tanto, un asesor puede ayudarte a combinar por WhatsApp.");
      update(); return;
    }
    $("#packSteps").innerHTML = steps.map((s, i) => `
      <section class="step" id="step${i}" aria-labelledby="stepT${i}" style="padding:0">
        <div class="step__head"><span class="step__num">${i + 1}</span><h2 id="stepT${i}">${s.title}</h2><small id="stepS${i}">Sin elegir</small></div>
        <div class="picks" role="radiogroup" aria-labelledby="stepT${i}">${s.items.map(p => `
          <button type="button" class="pick" role="radio" aria-checked="false" data-step="${i}" data-slug="${p.slug}">
            ${pic(p.imgs[0], SZ.pick, { fade: true })}<div><b>${esc(p.name)}</b><span>${money(p.price)}</span></div><i aria-hidden="true">✓</i>
          </button>`).join("")}</div>
        <div class="step__sizes" id="stepZ${i}" hidden></div>
      </section>`).join("");
    update();
  }

  $("#packStyle").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || b.dataset.v === estilo) return;
    estilo = b.dataset.v; remember(estilo);
    history.replaceState(null, "", location.pathname + "?estilo=" + estilo);
    build();
  });

  // Color y talla de la prenda elegida en un paso (las tallas agotadas de ese color no se pueden elegir)
  function stepOpts(i) {
    const p = findProduct(sel[i].slug), x = sel[i], z = $("#stepZ" + i);
    z.hidden = false;
    z.innerHTML = `${p.colors.length > 1 ? `<span>Color <em>${esc(x.color)}</em></span><div class="swatches">${p.colors.map(([n, c]) => `<button type="button" class="${n === x.color ? "on" : ""}${colorLibre(p, n) ? "" : " sw-out"}" style="background:${c}" title="${n}" aria-label="Color ${n}" data-step="${i}" data-col="${esc(n)}"></button>`).join("")}</div>` : ""}
      <span>Talla</span><div class="size-btns">${p.sizes.map(s => tallaLibre(p, s, x.color)
        ? `<button type="button" data-step="${i}" data-s="${s}"${s === x.size ? ' class="on"' : ""} aria-label="${tallaAria(p, x.color, s)}">${s}</button>`
        : `<button type="button" class="no" disabled aria-label="Talla ${s} agotada">${s}</button>`).join("")}</div>`;
  }
  $("#packSteps").addEventListener("click", e => {
    const pick = e.target.closest(".pick");
    if (pick) {
      const i = +pick.dataset.step, p = findProduct(pick.dataset.slug);
      sel[i] = { slug: p.slug, color: (p.colors.find(([c]) => colorLibre(p, c)) || p.colors[0])[0], size: null };
      $$(`.pick[data-step="${i}"]`).forEach(b => { const on = b === pick; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
      stepOpts(i); update(); return;
    }
    const col = e.target.closest("[data-col]");
    if (col) {
      const i = +col.dataset.step, p = findProduct(sel[i].slug);
      sel[i].color = col.dataset.col;
      if (sel[i].size && !tallaLibre(p, sel[i].size, sel[i].color)) sel[i].size = null;
      stepOpts(i); update(); return;
    }
    const sz = e.target.closest("[data-s]");
    if (sz) {
      const i = +sz.dataset.step;
      sel[i].size = sz.dataset.s;
      $$(`#stepZ${i} .size-btns button`).forEach(b => b.classList.toggle("on", b === sz));
      update();
      const next = sel.findIndex(x => !x.slug || !x.size);
      if (next > i) setTimeout(() => $("#step" + next).scrollIntoView({ behavior: "smooth", block: "start" }), 250);
    }
  });

  alCambiarHora(() => update()); // al pasar una hora de corte, se vuelve a pintar
  function update() {
    const st = styleOf(estilo);
    const chosen = sel.map(x => (x.slug ? findProduct(x.slug) : null));
    const done = sel.filter(x => x.slug && x.size).length;
    const complete = done === steps.length;
    const sub = chosen.reduce((t, p) => t + (p ? p.price : 0), 0);
    const disc = complete ? sub * PACK.discount : 0;
    const total = sub - disc;
    // Entrega del pack: todo junto, en la fecha más tardía de las prendas elegidas (con talla)
    const conTalla = chosen.map((p, i) => (p && sel[i].size ? tipoDe(p, sel[i].color, sel[i].size) : null)).filter(Boolean);
    const packMixto = new Set(conTalla).size > 1;
    const fPack = conTalla.length && typeof fechaEntrega === "function" ? fechaConjunta([...new Set(conTalla)].map(t => fechaEntrega(ahora(), t, "domicilio"))) : null;
    const packTxt = fPack ? (packMixto ? `Recíbelo todo junto ${cuandoTxt(fPack, "domicilio")}` : recibeTxt(fPack)) : "";

    steps.forEach((s, i) => {
      const x = sel[i], el = $("#stepS" + i); if (!el) return;
      el.textContent = !x.slug ? "Sin elegir" : !x.size ? "Falta la talla" : `Talla ${x.size} ✓`;
      $("#step" + i).classList.toggle("done", !!(x.slug && x.size));
    });

    $("#sumList").innerHTML = steps.map((s, i) => {
      const p = chosen[i];
      return p
        ? `<div class="summary__item">${pic(colorImgs(p, sel[i].color)[0], "48px", { lazy: false })}<span><b>${esc(p.name)}</b>${p.colors.length > 1 ? `${esc(sel[i].color)} · ` : ""}${sel[i].size ? `Talla ${sel[i].size} · <span class="ent-txt${tipoDe(p, sel[i].color, sel[i].size) === "almacen" ? " ent-txt--rap" : ""}">${esc(packMixto ? (tipoDe(p, sel[i].color, sel[i].size) === "almacen" ? "Lista en tienda" : "Por pedido") : recibeTxt(fechaDe(p, sel[i].color, sel[i].size)))}</span>` : `<span style="color:var(--teal)">Elige talla</span>`}</span><em>${money(p.price)}</em></div>`
        : `<div class="summary__item"><span class="ph">${i + 1}</span><span>${s.title}</span><em>—</em></div>`;
    }).join("");
    $("#sumSub").textContent = money(sub);
    $("#sumDisc").textContent = complete ? "−" + money(disc) : `al completar ${steps.length} prendas`;
    $("#sumTotal").textContent = money(total);
    $("#packProgress").style.width = (done / steps.length) * 100 + "%";
    const missing = steps.filter((s, i) => !(sel[i].slug && sel[i].size)).map(s => s.title.replace(/^Elige tu /i, ""));
    $("#sumHint").textContent = complete ? `Ahorras ${money(disc)} con el pack.${packTxt ? ` ${punto(packTxt)} ${AVISO_FECHA}` : ""}` : `Te falta: ${missing.join(", ")}`;
    $("#pbTotal").textContent = money(total);
    $("#pbInfo").textContent = complete ? `Pack completo · −${off}%` : `${done} de ${steps.length} prendas`;

    const msg = codigo => [`Hola ${C.store} 👋, quiero armar mi *${PACK.name} ${st.name}*:`, `🧾 Pedido: *${codigo}*`, "",
      ...chosen.map((p, i) => (p ? `${i + 1}. ${p.name}${p.colors.length > 1 ? ` — ${sel[i].color}` : ""} — Talla ${sel[i].size || "?"} — ${money(p.price)}${sel[i].size ? `\n   ${entregaMsg(p, sel[i].color, sel[i].size, 1, "domicilio", packMixto)}` : ""}` : "")),
      "", `Precio normal: ${money(sub)}`, `Precio pack (−${off}%): ${money(total)}`, ...(packTxt ? [`📅 Entrega: ${punto(packTxt)} (${AVISO_FECHA.replace(/^L/, "l").replace(/\.$/, "")})`] : [])].join("\n");
    [$("#sumWa"), $("#pbWa")].forEach(a => {
      a.href = complete ? waLink(msg("")) : "#"; a.setAttribute("aria-disabled", !complete);
      a._pedido = complete ? () => {
        const codigo = nuevoCodigo();
        return { msg: msg(codigo), ped: { codigo, origen: "pack", eta: etaDe(fPack), items: sel.map(x => ({ slug: x.slug, color: x.color, talla: x.size, cantidad: 1 })) } };
      } : null;
    });
  }
  [$("#sumWa"), $("#pbWa")].forEach(a => a.addEventListener("click", e => {
    if (a.getAttribute("aria-disabled") === "true") {
      e.preventDefault();
      const i = sel.findIndex(x => !x.slug || !x.size);
      toast(sel[i].slug ? "Elige la talla de tu prenda" : `Falta: ${steps[i].title.toLowerCase()}`);
      $("#step" + i).scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }));
  build();
}

/* =========================================================
   PÁGINA: CONTACTO
   ========================================================= */
function initContacto() {
  $("#contactCards").innerHTML = `
    <a class="c-card c-card--wa js-wa" href="#" target="_blank" rel="noopener">${I.wa}<span><small>WhatsApp</small><b>${waPretty()}</b></span><span class="copy">Escribir</span></a>
    <div class="c-card">${I.mail}<span><small>Correo</small><b>${esc(C.email)}</b></span><button type="button" class="copy" data-copy="${esc(C.email)}">Copiar</button></div>
    ${!C.recojoActivo ? "" : `<div class="c-card">${I.pin}<span><small>Tienda (recojo)</small><b>${esc(C.recojo || C.city)}</b>${C.recojoRef ? `<small>${esc(C.recojoRef)} · ${esc(C.city)}</small>` : ""}</span></div>`}
    <div class="c-card">${I.clock}<span><small>Horario</small><b>${esc(C.hours)}</b></span></div>`;
  $("#contactSocial").innerHTML = socialLinks();
  $$("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast("Copiado"); } catch (_) { toast(b.dataset.copy); }
  }));
  const biz = $(".biz .btn-wa");
  biz.dataset.msg = "1";
  biz.href = waLink(`Hola ${C.store} 👋, me interesa vender sus productos / comprar por mayor. ¿Me pueden dar información?`);

  const form = $("#contactForm");
  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    ["cName", "cMsg"].forEach(id => {
      const f = document.getElementById(id), wrap = f.closest(".field"), bad = !f.value.trim();
      wrap.classList.toggle("err", bad); if (bad && ok) { f.focus(); ok = false; }
    });
    if (!ok) return;
    const v = id => document.getElementById(id).value.trim();
    const lines = [`Hola ${C.store} 👋, les escribo desde la web.`, "", `👤 Nombre: ${v("cName")}`];
    if (v("cPhone")) lines.push(`📞 Teléfono: ${v("cPhone")}`);
    lines.push(`📌 Motivo: ${v("cTopic")}`, "", v("cMsg"));
    irAWhatsApp(waLink(lines.join("\n")), null, "Abriendo WhatsApp con tu mensaje…");
  });
  $$("#contactForm input, #contactForm textarea").forEach(f => f.addEventListener("input", () => f.closest(".field").classList.remove("err")));

  const faqs = [
    ["¿Cuánto cuesta el envío?", `El envío a domicilio cuesta ${money(C.envio)} y es gratis si llevas ${C.envioGratisPrendas} prendas o más.${C.recojoActivo ? " También puedes recoger tu pedido en tienda sin costo." : ` También enviamos a todo el Perú por ${C.courier}.`}`],
    ["¿Cuánto demora mi pedido?", `Repartimos ${franjaTexto(C.reglas.repartoDesde, C.reglas.repartoHasta)}. Lo que tenemos en tienda llega hoy si tu pago se aprueba antes de las ${horaTexto(C.reglas.corteLocal)}, o mañana; lo que es por pedido llega en la fecha que ves al elegir la talla y en tu carrito. Si tu pedido tiene de los dos, te lo entregamos todo junto en la fecha más tardía. A provincia sale por ${C.courier} y llega a tu agencia en la fecha que ves al elegir envío a provincia.`],
    ["¿Qué diferencia hay entre Badass y Martir Atelier?", "Badass es el lado urbano, cómodo y expresivo: Bassic (lo básico, siempre) y Bleesst (el lado más atrevido). Martir Atelier es el lado refinado y estructurado, con la colección Maison × Uomo Cattivo. Una misma persona puede ser ambos: combina prendas de los dos mundos."],
    ["¿Cómo sé cuál es mi talla?", "Cada producto tiene su guía de tallas con medidas en centímetros. Si tienes dudas, escríbenos por WhatsApp con tu altura y peso y te recomendamos la mejor talla."],
    ["¿Puedo cambiar una prenda?", `Sí. Tienes hasta ${C.diasCambio} días después de recibir tu pedido para cambiarla por otra talla o modelo, siempre que esté sin uso y con etiqueta.`],
    ["¿Qué medios de pago aceptan?", `${PAGOS}. El asesor te envía los datos al confirmar tu pedido.`],
    ["¿Venden por mayor?", "Sí, trabajamos con emprendedores y tiendas. Escríbenos y te enviamos el catálogo con precios por mayor."],
  ];
  $("#faqList").innerHTML = faqs.map(([q, a]) => `<details><summary>${q}</summary><div class="acc__body">${a}</div></details>`).join("");
}

/* =========================================================
   PÁGINA: MI CUENTA (historial, promociones, cerrar sesión y eliminar cuenta)
   ========================================================= */
const ESTADO_PEDIDO = { pendiente: "En confirmación", procede: "Confirmado", cancelado: "Cancelado" };
/* Seguimiento de un pedido confirmado: los pasos se estiman con la hora en que se aprobó el pago y las reglas de entrega (CONFIG);
   «Entregado» solo aparece cuando el panel lo marca. Stock físico a domicilio (24 horas) no pasa por «En traslado». */
function seguimiento(p) {
  if (p.estado !== "procede" || typeof fechaEntrega !== "function") return null;
  // p.reglas = reglas de entrega que guardó el pedido al aprobarse (si cambian después, su fecha no se mueve)
  // null = pedido aprobado antes de que se guardaran reglas (fórmula anterior)
  const env = p.tipo_entrega || "domicilio", f = p.aprobado ? fechaEntrega(p.aprobado, p.sale_de === "almacen" ? "almacen" : "proveedor", env, p.reglas || null) : null;
  // Fase 3: los pasos los marca el panel (p.paso); según de dónde sale y cómo se entrega
  const flujo = flujoDe(p.sale_de, env), paso = p.paso || (p.entregado ? "entregado" : "confirmado"), hecho = paso === "entregado";
  const pasos = flujo.map(k => pasoTxt(k, env, true)), i = Math.max(0, flujo.indexOf(paso));
  const bl = p.reserva && p.reserva.bloque, blMin = +((p.reglas && p.reglas.bloqueMin) || C.reglas.bloqueMin || 60);
  const finBl = bl ? (m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`)(minutosHora(bl) + blMin) : "";
  const cuandoRes = p.reserva ? `${diaTxt(new Date(p.reserva.fecha + "T17:00:00Z"))}, ${franjaTexto(bl, finBl)}` : "";
  const porConfirmar = p.reprogramado === "pendiente" && !hecho && p.reserva;
  const nota = hecho ? (p.entregado ? `Entregado ${diaTxt(new Date(p.entregado))}.` : "Entregado.")
    : porConfirmar ? punto(`Te propusimos una nueva fecha: ${cuandoRes}`) + " Confírmanos por WhatsApp."
    : p.reserva ? punto(`Entrega programada: ${cuandoRes}`)
    : !f ? "" : punto(`${env === "provincia" ? `Llegada estimada a tu agencia ${C.courier}` : "Entrega estimada"}: ${cuandoTxt({ ...f, franja: f.franja }, "domicilio", true)}`);
  return { pasos, i, actual: porConfirmar ? "Reprogramado" : pasoTxt(paso, env), nota, hecho };
}
/* Nombre del estado para las etiquetas: el paso del seguimiento si ya está confirmado */
const estadoTxt = p => (seguimiento(p) || {}).actual || ESTADO_PEDIDO[p.estado] || p.estado;
function seguimientoHTML(p) {
  if (p.estado === "pendiente") return `<div class="seg"><p class="seg__nota">${I.clock}<span>Cuando se apruebe tu pago verás aquí la fecha estimada de entrega.</span></p></div>`;
  const s = seguimiento(p); if (!s) return "";
  return `<div class="seg${s.hecho ? " seg--ok" : ""}">
    <ol class="seg__pasos${s.pasos.length > 4 ? " seg__pasos--largo" : ""}" style="--n:${s.pasos.length}">${s.pasos.map((t, k) => `<li class="${k < s.i || s.hecho ? "is-ok" : k === s.i ? "is-now" : ""}"${k === s.i ? ' aria-current="step"' : ""}><i aria-hidden="true"></i><span>${t}</span></li>`).join("")}</ol>
    ${s.nota ? `<p class="seg__nota">${s.hecho ? I.checkc : I.truck}<span>${esc(s.nota)}</span></p>` : ""}
  </div>`;
}
function cuentaApi(method = "GET", body, ruta = "") {
  return fetch("/api/cuenta" + ruta, {
    method, credentials: "same-origin", cache: "no-store",
    headers: { "x-maison": "1", ...(body ? { "content-type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }).then(async r => ({ ok: r.ok, status: r.status, j: await r.json().catch(() => ({})) }), () => ({ ok: false, status: 0, j: {} }));
}
/* Confirmación propia (misma ventana con fondo borroso que la de cuenta) */
function confirmarCuenta({ titulo, texto, ok, peligro = true }) {
  return new Promise(resolve => {
    const d = document.createElement("div");
    d.className = "acc-modal";
    d.innerHTML = `<div class="acc-modal__bg" data-x></div><div class="acc-modal__box acc-modal__box--sm" role="dialog" aria-modal="true" aria-label="${esc(titulo)}">
      <button type="button" class="acc-modal__x" data-x aria-label="Cerrar">${I.close}</button>
      <h2>${esc(titulo)}</h2><p class="acc-modal__lead">${esc(texto)}</p>
      <button type="button" class="acct-peligro${peligro ? "" : " acct-peligro--ok"}" data-ok>${esc(ok)}</button><button type="button" class="acc-skip" data-x>Cancelar</button></div>`;
    document.body.append(d);
    requestAnimationFrame(() => { d.classList.add("open"); bloquearScroll(true); });
    const fin = v => { d.classList.remove("open"); bloquearScroll(false); removeEventListener("keydown", tecla); setTimeout(() => d.remove(), 400); resolve(v); };
    const tecla = e => { if (e.key === "Escape") fin(false); };
    addEventListener("keydown", tecla);
    $$("[data-x]", d).forEach(b => b.addEventListener("click", () => fin(false)));
    $("[data-ok]", d).addEventListener("click", () => fin(true));
  });
}
/* Ventana de la cuenta (Mis datos y Mis recompensas) */
function ventanaCuenta(html, etiqueta) {
  const d = document.createElement("div");
  d.className = "acc-modal pf-modal";
  d.innerHTML = `<div class="acc-modal__bg" data-x></div><div class="acc-modal__box" role="dialog" aria-modal="true" aria-label="${esc(etiqueta)}">
    <button type="button" class="acc-modal__x" data-x aria-label="Cerrar">${I.close}</button>${html}</div>`;
  document.body.append(d);
  requestAnimationFrame(() => { d.classList.add("open"); bloquearScroll(true); });
  const tecla = e => { if (e.key === "Escape") cerrar(); };
  const cerrar = () => { if (!d.isConnected || !d.classList.contains("open")) return; d.classList.remove("open"); bloquearScroll(false); removeEventListener("keydown", tecla); setTimeout(() => d.remove(), 400); };
  addEventListener("keydown", tecla);
  $$("[data-x]", d).forEach(b => b.addEventListener("click", cerrar));
  setTimeout(() => $(".acc-modal__x", d).focus(), 60);
  return { d, cerrar };
}
const pts = n => Number(n || 0).toLocaleString("es-PE");
const dd = n => String(n).padStart(2, "0");
/* La foto que elige el cliente se recorta al centro y se achica a 400 × 400 en su mismo celular (WebP o, si no se puede, JPG) */
function fotoCuadrada(file) {
  return new Promise((ok, ko) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const lado = Math.min(img.naturalWidth, img.naturalHeight); if (!lado) return ko();
      const cv = document.createElement("canvas"); cv.width = cv.height = 400;
      const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 400, 400);
      g.drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, 400, 400);
      let d = cv.toDataURL("image/webp", 0.85);
      if (!d.startsWith("data:image/webp")) d = cv.toDataURL("image/jpeg", 0.85);
      if (d.length > 190000) d = cv.toDataURL("image/jpeg", 0.7);
      ok(d);
    };
    img.onerror = () => { URL.revokeObjectURL(url); ko(); };
    img.src = url;
  });
}
let cumpleReloj = null;
async function initMiCuenta() {
  const root = $("#cuenta"); if (!root) return;
  const sinCuenta = (titulo, texto) => {
    $("#acctTitulo").textContent = "Mi cuenta";
    root.innerHTML = `<div class="acct-vacio">
      <div class="acct-vacio__mark">${logoSVG("mark", "logo-ink")}</div>
      <h2>${titulo || (SES.google ? "Tu cuenta MAISON" : "Muy pronto")}</h2>
      <p>${texto || (SES.google ? "Crea tu cuenta con Google: guarda tu historial, suma Puntos MAISON con cada compra y canjéalos por descuentos." : "Muy pronto podrás crear tu cuenta y ver aquí tu historial de compras.")}</p>
      ${SES.google ? `<button type="button" class="btn btn--dark" id="acctCrear">Registrarme o entrar <span>→</span></button>` : `<a class="btn btn--dark" href="tienda.html">Ver la tienda <span>→</span></a>`}
    </div>`;
    $("#acctCrear")?.addEventListener("click", () => abrirCuentaModal());
  };
  if (!SES.cliente) return sinCuenta();
  const r = await cuentaApi();
  if (!r.ok) { SES.cliente = null; mostrarCuenta(); return sinCuenta(); }
  const D = r.j, c = D.cliente;
  const desde = new Date(c.desde).toLocaleDateString("es-PE", { timeZone: "America/Lima", month: "long", year: "numeric" });
  const fecha = iso => new Date(iso).toLocaleDateString("es-PE", { timeZone: "America/Lima", day: "numeric", month: "long", year: "numeric" });
  const imgItem = (i, size = "64px") => { const p = findProduct(i.slug); return p ? pic(colorImgs(p, i.color)[0], size, { alt: i.nombre }) : `<span class="ph"></span>`; };
  const primero = () => (c.nombre || c.email).split(" ")[0];
  const fotoHTML = f => (f ? `<img src="${esc(f)}" alt="" referrerpolicy="no-referrer">` : `<span>${esc(primero()[0].toUpperCase())}</span>`);
  const activos = () => D.cupones.filter(x => x.estado === "activo");
  const recs = () => [...D.recompensas].sort((a, b) => a.puntos - b.puntos || a.id - b.id);
  $("#acctTitulo").textContent = `Mi cuenta · ${c.nombre || c.email}`;

  const pintar = () => {
    const prox = recs().find(x => x.puntos > D.puntos), act = activos(), n = act.length;
    root.innerHTML = `<div class="pf">
    <div class="pf-box">
      <div class="pf-top">
        <div class="pf-top__perfil">
          <div class="pf-foto"><div class="pf-foto__img">${fotoHTML(c.foto)}</div><button type="button" class="pf-foto__btn" data-editar aria-label="Cambiar mi foto de perfil">${I.pencil}</button></div>
          <span class="pf-divv" aria-hidden="true"></span>
          <div class="pf-info">
            <div class="pf-nom"><h2 class="pf-nombre">${esc(c.nombre || primero())}</h2><button type="button" class="pf-editar" data-editar aria-label="Editar mi nombre y mi foto">${I.pencil}</button></div>
            <p class="pf-mail">${esc(c.email)}</p>
            <p class="pf-desde">Cliente desde ${esc(desde)}</p>
          </div>
        </div>
        <div class="pf-stats">
          <div class="pf-stat">${I.bag2}<div><b>${money(D.compras.total)}</b><span>En compras</span></div></div>
          <div class="pf-stat">${I.box2}<div><b>${D.compras.pedidos}</b><span>${D.compras.pedidos === 1 ? "Pedido confirmado" : "Pedidos confirmados"}</span></div></div>
          <div class="pf-stat pf-stat--pc">${I.ticket}<div><b>${n}</b><span>${n === 1 ? "Cupón activo" : "Cupones activos"}</span></div></div>
        </div>
      </div>

      <div class="pf-main">
        <div class="pf-pts" role="group" aria-label="Mis puntos MAISON">
          <div class="pf-pts__ic">${I.star}</div>
          <div><p class="pf-pts__t">Mis puntos MAISON</p><p class="pf-pts__n">${pts(D.puntos)} <small>pts</small></p></div>
          <div class="pf-pts__prog">${!D.recompensas.length ? `<p>Suma 1 punto por cada sol de tus compras confirmadas.</p>`
            : prox ? `<p>Próxima recompensa: ${esc(prox.nombre)} (${pts(prox.puntos)} pts)</p><div class="pf-pts__bar"><i><b style="width:${Math.min(100, (D.puntos / prox.puntos) * 100)}%"></b></i><span>${pts(D.puntos)} / ${pts(prox.puntos)} pts</span></div>`
            : `<p>¡Ya alcanzas todas las recompensas!</p><div class="pf-pts__bar"><i><b style="width:100%"></b></i></div>`}</div>
          <button type="button" class="pf-pts__btn" data-recompensas>Ver recompensas ${I.arrow}</button>
        </div>
        ${n ? `<p class="pf-cup">${I.ticket}<span>Tienes <b>${n === 1 ? "1 cupón" : n + " cupones"}</b> listo${n === 1 ? "" : "s"}: ${act.map(x => esc(x.nombre)).join(", ")}. ${n === 1 ? "Úsalo" : "Úsalos"} al hacer tu pedido desde el carrito (uno por pedido).</span></p>` : ""}

        <div class="pf-rec">
          <div class="pf-rec__head"><h3>Recompensas disponibles</h3><span>(con tus puntos)</span></div>
          ${D.recompensas.length ? `<div class="pf-rec__wrap">
            <button type="button" class="pf-rec__arr" data-dir="-1" aria-label="Recompensas anteriores" hidden>${I.prev}</button>
            <div class="pf-rec__list" id="pfRecList" style="--cols:${D.recompensas.length <= 4 ? D.recompensas.length : 3}">${recs().map(x => {
              const ok = D.puntos >= x.puntos;
              return `<button type="button" class="pf-rw${ok ? " is-ok" : ""}" data-recompensas>${I.gift}<b>${pts(x.puntos)} pts</b><span>${esc(x.nombre)}</span><em>${ok ? "Canjear" : `Faltan ${pts(x.puntos - D.puntos)}`}</em></button>`;
            }).join("")}</div>
            <button type="button" class="pf-rec__arr" data-dir="1" aria-label="Más recompensas" hidden>${I.next}</button>
          </div><div class="pf-rec__dots" id="pfRecDots"></div>` : `<p class="pf-rec__vacio">Pronto tendremos recompensas para ti.</p>`}
        </div>

        <div class="pf-cum" id="pfCum"></div>

        <div class="pf-accesos" role="group" aria-label="Accesos rápidos">
          <h3>Accesos rápidos</h3>
          <div>
            <button type="button" data-historial>${I.box2}Mis pedidos</button>
            <button type="button" data-recompensas>${I.star}Mis recompensas</button>
            <button type="button" data-editar>${I.user}Mis datos</button>
          </div>
        </div>
      </div>

      <aside class="pf-side">
        <div class="pf-recientes">
          <header><h3>Mis pedidos recientes</h3>${D.pedidos.length ? `<a href="#pfHist" data-historial>Ver historial ${I.arrow}</a>` : ""}</header>
          ${D.pedidos.length ? D.pedidos.slice(0, 3).map(p => {
            const u = p.items.reduce((s, i) => s + i.cantidad, 0);
            return `<div class="pf-ped">${p.items[0] ? imgItem(p.items[0], "54px") : `<span class="ph"></span>`}<div><b>Pedido ${esc(p.codigo)}</b>${u} ${u === 1 ? "producto" : "productos"} · ${money(p.total)}<br>${esc(fecha(p.fecha))}</div>
              <span class="pill pill--${p.estado}">${p.estado === "procede" ? I.checkc : I.clock}${esc(estadoTxt(p))}</span></div>`;
          }).join("") : `<p class="pf-ped__vacio">Todavía no tienes pedidos.</p>`}
        </div>

        <div class="pf-cfg">
          <h3 class="pf-cfg__h">Mi cuenta</h3>
          <label class="pf-row">${I.mega}<span>Recibir promociones</span><input type="checkbox" id="acctPromos"${c.promos ? " checked" : ""}><span class="acct__sw" aria-hidden="true"></span></label>
          <button type="button" class="pf-row pf-row--pc" data-editar>${I.user}<span>Mis datos (nombre y foto)</span>${I.next.replace("<svg", '<svg class="chev"')}</button>
          <button type="button" class="btn btn--outline pf-salir" id="acctSalir">Cerrar sesión</button>
          <button type="button" class="pf-borrar" id="acctBorrar">Eliminar mi cuenta</button>
        </div>
      </aside>
    </div>

    <section class="pf-hist acct__hist" id="pfHist" aria-label="Mis pedidos">
      <h2>Mis pedidos</h2>
      ${D.pedidos.length ? D.pedidos.map(p => {
        const otro = p.cupon && p.cupon.desc ? Math.round((p.descuento - p.cupon.desc) * 100) / 100 : p.descuento;
        const envioGratisCupon = p.cupon && p.cupon.tipo === "envio";
        return `<article class="acct__ped">
        <header><b>${esc(p.codigo)}</b><span>${fecha(p.fecha)}</span>${p.puntos ? `<span class="acct__pts">+${pts(p.puntos)} pts</span>` : ""}<span class="acct__est acct__est--${p.estado}">${esc(estadoTxt(p))}</span></header>
        ${seguimientoHTML(p)}
        <ul>${p.items.map(i => `<li>${imgItem(i)}<span><b>${esc(i.nombre)}</b>${esc(i.color)} · Talla ${esc(i.talla)} × ${i.cantidad}</span><em>${i.precio == null ? "A consultar" : money(i.precio * i.cantidad)}</em></li>`).join("")}</ul>
        <footer>${otro ? `<span>Descuento −${money(otro)}</span>` : ""}${p.cupon && p.cupon.desc ? `<span>Cupón ${esc(p.cupon.nombre)} −${money(p.cupon.desc)}</span>` : ""}${envioGratisCupon ? `<span>Envío gratis (cupón)</span>` : p.envio ? `<span>Envío ${money(p.envio)}</span>` : ""}<span>Total <b>${money(p.total)}</b>${p.consultar ? " + a consultar" : ""}</span></footer>
      </article>`;
      }).join("") : `<div class="acct-vacio acct-vacio--sm"><h3>Todavía no tienes pedidos</h3><p>Cuando hagas un pedido con tu cuenta abierta, aparecerá aquí y sumarás Puntos MAISON al confirmarlo.</p><a class="btn btn--dark" href="tienda.html">Ver la tienda <span>→</span></a></div>`}
    </section>
  </div>`;
    pintarCumple();
    enlazar();
  };

  /* Cumpleaños: cuenta regresiva (días, horas y minutos en celular; días en computadora) o el formulario si aún no lo dio */
  const pintarCumple = () => {
    const box = $("#pfCum"); if (!box) return;
    if (!c.cumple) {
      box.classList.add("pf-cum--form");
      box.innerHTML = `<div class="pf-cum__row" style="grid-template-columns:auto minmax(0,1fr)"><div class="pf-cum__ic">${I.cake3}</div>
        <div class="pf-cum__t"><b>Tu cumpleaños</b><span>Agrégalo y te mostramos cuánto falta para tu día.</span></div></div>
        <div class="pf-cum__form">${cumpleSelects("acctCumple")}<button type="button" class="btn btn--dark" id="acctCumpleOk">Guardar</button></div>
        <p class="pf-cum__nota">Solo día y mes. Una vez guardado, ya no se puede cambiar.</p>`;
      cumpleEnlazar("acctCumple");
      $("#acctCumpleOk").addEventListener("click", async () => {
        const v = cumpleLeer("acctCumple");
        if (!v) return toast("Elige el día y el mes de tu cumpleaños");
        const ok = await confirmarCuenta({ titulo: `¿Tu cumpleaños es el ${cumpleTexto(v)}?`, texto: "Revisa bien la fecha: una vez guardada, ya no se puede cambiar.", ok: "Sí, guardar", peligro: false });
        if (!ok) return;
        const x = await cuentaApi("PATCH", { cumple: v });
        if (x.ok) { c.cumple = v; toast("¡Listo! Guardamos tu cumpleaños"); pintarCumple(); }
        else if (x.j.error === "cumple_ya_guardado") initMiCuenta();
        else toast("No se pudo guardar. Inténtalo de nuevo");
      });
      return;
    }
    box.classList.remove("pf-cum--form");
    const f = cumpleFalta(c.cumple);
    box.innerHTML = f.hoy
      ? `<div class="pf-cum__row" style="grid-template-columns:auto minmax(0,1fr)"><div class="pf-cum__ic">${I.cake3}</div><div class="pf-cum__t"><b class="pf-cum__hoy">¡Feliz cumpleaños, ${esc(primero())}!</b><span>Hoy es tu día · ${esc(cumpleTexto(c.cumple))}</span></div></div>
         <p class="pf-cum__msg">${I.spark}<span>Gracias por ser parte de MAISON.</span></p>`
      : `<div class="pf-cum__row"><div class="pf-cum__ic">${I.cake3}</div><div class="pf-cum__t"><b>Tu cumpleaños</b><span>Faltan</span></div>
          <div class="pf-cum__cnt" title="${esc(cumpleTexto(c.cumple))}"><div><b>${f.dias}</b><span>${f.dias === 1 ? "día" : "días"}</span></div><div class="solo-cel"><b>${dd(f.horas)}</b><span>horas</span></div><div class="solo-cel"><b>${dd(f.min)}</b><span>min</span></div></div></div>
         <p class="pf-cum__msg">${I.spark}<span>${esc(cumpleTexto(c.cumple))} · Te esperamos para celebrarlo juntos.</span></p>`;
  };
  clearInterval(cumpleReloj);
  cumpleReloj = setInterval(() => { if (c.cumple && $("#pfCum")) pintarCumple(); }, 30000);

  /* Mis datos: nombre y foto (el correo viene de Google y no se cambia) */
  const abrirEditar = () => {
    let nueva; // undefined = sin cambio · null = quitar · "data:…" = foto nueva
    const actual = () => (nueva === undefined ? c.foto : nueva);
    const { d, cerrar } = ventanaCuenta(`<h2>Mis datos</h2>
      <div class="pf-ed__foto"><div class="pf-foto__img" id="pfEdImg">${fotoHTML(c.foto)}</div><label class="pf-foto__btn" aria-label="Elegir una foto">${I.camera}<input type="file" accept="image/*" id="pfEdFile" hidden></label></div>
      <div class="pf-ed__acts"><button type="button" id="pfEdCambiar">Cambiar foto</button><button type="button" class="quitar" id="pfEdQuitar"${c.foto ? "" : " hidden"}>Quitar foto</button></div>
      <label class="pf-campo"><span>Tu nombre</span><input id="pfEdNom" maxlength="60" value="${esc(c.nombre || "")}" autocomplete="name"></label>
      <label class="pf-campo"><span>Tu correo</span><input value="${esc(c.email)}" readonly tabindex="-1"><small>Viene de tu cuenta de Google y no se puede cambiar.</small></label>
      <button type="button" class="btn btn--dark" id="pfEdOk">Guardar cambios</button>`, "Mis datos");
    const pintarFoto = () => { $("#pfEdImg", d).innerHTML = fotoHTML(actual()); $("#pfEdQuitar", d).hidden = !actual(); };
    $("#pfEdCambiar", d).addEventListener("click", () => $("#pfEdFile", d).click());
    $("#pfEdFile", d).addEventListener("change", async e => {
      const file = e.target.files[0]; e.target.value = ""; if (!file) return;
      if (!/^image\//.test(file.type) && !/\.(jpe?g|png|webp|heic|heif|gif)$/i.test(file.name)) return toast("Elige una imagen (JPG o PNG)");
      try { nueva = await fotoCuadrada(file); pintarFoto(); }
      catch (_) { toast("No pudimos abrir esa foto. Prueba con otra (JPG o PNG)"); }
    });
    $("#pfEdQuitar", d).addEventListener("click", () => { nueva = null; pintarFoto(); });
    $("#pfEdOk", d).addEventListener("click", async () => {
      const inp = $("#pfEdNom", d), nom = inp.value.replace(/\s+/g, " ").trim();
      if (nom.length < 2) { inp.focus(); return toast("Escribe tu nombre"); }
      const body = {};
      if (nom !== c.nombre) body.nombre = nom;
      if (nueva !== undefined) body.foto = nueva;
      if (!Object.keys(body).length) return cerrar();
      const b = $("#pfEdOk", d); b.disabled = true; b.textContent = "Guardando…";
      const x = await cuentaApi("PATCH", body);
      b.disabled = false; b.textContent = "Guardar cambios";
      if (!x.ok) return toast(x.j.error === "foto_invalida" ? "Esa foto no se pudo guardar. Prueba con otra" : x.j.error === "nombre_invalido" ? "Revisa tu nombre" : "No se pudo guardar. Inténtalo de nuevo");
      if ("nombre" in x.j) c.nombre = x.j.nombre;
      if ("foto" in x.j) c.foto = x.j.foto;
      if (SES.cliente) { SES.cliente.nombre = c.nombre; SES.cliente.foto = c.foto; }
      mostrarCuenta(); cerrar(); pintar(); toast("Listo. Guardamos tus datos");
    });
  };

  /* Mis recompensas: canjear puntos por cupones, ver los cupones y cómo funcionan */
  const abrirRecompensas = () => {
    const cups = D.cupones;
    const { d, cerrar } = ventanaCuenta(`<div class="pf-rm"><h2>Mis recompensas</h2>
      <div class="pf-rm__pts">${I.star}<div><span>Mis puntos MAISON</span><br><b>${pts(D.puntos)} pts</b></div></div>
      <h3>Canjea tus puntos</h3>
      ${D.recompensas.length ? recs().map(x => `<div class="pf-rm__it">${I.gift}<div><b>${esc(x.nombre)}</b><span>${pts(x.puntos)} puntos</span></div>${D.puntos >= x.puntos
        ? `<button type="button" class="btn btn--dark" data-canjear="${x.id}">Canjear</button>` : `<em>Te faltan ${pts(x.puntos - D.puntos)} pts</em>`}</div>`).join("") : `<p class="pf-rm__vacio">Pronto tendremos recompensas para ti.</p>`}
      ${cups.length ? `<h3>Mis cupones</h3>${cups.map(x => `<div class="pf-rm__it">${I.ticket}<div><b>${esc(x.nombre)}</b><span>${x.estado === "activo" ? "Úsalo en el carrito" : `En tu pedido ${esc(x.pedido || "")}`} · <span class="pf-rm__cod">${esc(x.codigo)}</span></span></div><em>${x.estado === "activo" ? "Listo" : "En uso"}</em></div>`).join("")}` : ""}
      <h3>Cómo funcionan</h3>
      <ul>
        <li>Ganas 1 punto por cada sol de tus pedidos confirmados (el envío no suma).</li>
        <li>Los puntos se suman cuando confirmamos tu pedido.</li>
        <li>Puedes canjear aquí (recibes un cupón para el carrito) o directamente en el carrito al hacer tu pedido. Un cupón por pedido${D.tope ? `, así que puedes usar hasta ${pts(D.tope)} puntos en cada compra; los demás te quedan para la siguiente` : ""}.</li>
        <li>Si tu pedido se cancela, te devolvemos los puntos del cupón.</li>
        <li>Tus puntos y cupones no vencen.</li>
      </ul></div>`, "Mis recompensas");
    $$("[data-canjear]", d).forEach(b => b.addEventListener("click", async () => {
      const x = D.recompensas.find(y => y.id === +b.dataset.canjear); if (!x) return;
      cerrar();
      const ok = await confirmarCuenta({ titulo: `¿Canjear ${pts(x.puntos)} pts?`, texto: `Recibes un cupón de ${x.nombre} para tu próximo pedido. Te quedarán ${pts(D.puntos - x.puntos)} pts.`, ok: "Sí, canjear", peligro: false });
      if (!ok) return;
      const res = await cuentaApi("POST", { recompensa: x.id }, "/canjear");
      if (res.ok) {
        D.puntos = res.j.puntos; D.cupones.push({ ...res.j.cupon, estado: "activo" });
        pintar(); toast("¡Listo! Tu cupón ya está en tu cuenta. Úsalo en el carrito");
      } else if (res.j.error === "puntos_insuficientes") { toast("Todavía no te alcanzan los puntos"); initMiCuenta(); }
      else if (res.j.error === "recompensa_no_disponible") { toast("Esa recompensa ya no está disponible"); initMiCuenta(); }
      else toast("No se pudo canjear. Inténtalo de nuevo");
    }));
  };

  const enlazar = () => {
    $$("[data-editar]", root).forEach(b => b.addEventListener("click", abrirEditar));
    $$("[data-recompensas]", root).forEach(b => b.addEventListener("click", abrirRecompensas));
    $$("[data-historial]", root).forEach(b => b.addEventListener("click", e => { e.preventDefault(); $("#pfHist").scrollIntoView({ behavior: "smooth" }); }));
    $("#acctPromos").addEventListener("change", async e => {
      const quiere = e.target.checked;
      const x = await cuentaApi("PATCH", { promos: quiere });
      if (!x.ok) { e.target.checked = !quiere; return toast("No se pudo guardar. Inténtalo de nuevo"); }
      c.promos = quiere;
      if (SES.cliente) SES.cliente.promos = quiere;
      toast(quiere ? "Listo. Te avisaremos de nuestras promociones" : "Listo. Ya no recibirás promociones");
    });
    $("#acctSalir").addEventListener("click", async () => {
      await fetch("/api/auth/salir", { method: "POST", credentials: "same-origin" }).catch(() => {});
      clearInterval(cumpleReloj); SES.cliente = null; mostrarCuenta(); sinCuenta(); toast("Cerraste tu sesión");
    });
    $("#acctBorrar").addEventListener("click", async () => {
      const ok = await confirmarCuenta({
        titulo: "¿Eliminar tu cuenta?",
        texto: "Se borrarán tu nombre, tu correo, tu foto, tus puntos y cupones, y todo tu historial de compras. Esta acción no se puede deshacer.",
        ok: "Sí, eliminar mi cuenta",
      });
      if (!ok) return;
      const x = await cuentaApi("DELETE");
      if (!x.ok) return toast("No se pudo eliminar. Inténtalo de nuevo");
      clearInterval(cumpleReloj); SES.cliente = null; mostrarCuenta();
      sinCuenta("Tu cuenta fue eliminada", "Borramos tus datos y tu historial. Puedes seguir comprando por WhatsApp cuando quieras.");
      scrollTo({ top: 0, behavior: "smooth" });
    });
    // Carrusel de recompensas en celular: flechas y puntos solo si hay más de las que entran
    const list = $("#pfRecList"); if (!list) return;
    const arrs = $$(".pf-rec__arr", root), dots = $("#pfRecDots");
    const act = () => {
      if (!list.isConnected) return removeEventListener("resize", act);
      // Páginas de 3 tarjetas: cada página mide el ancho visible más el espacio entre tarjetas
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0, paso = Math.max(1, list.clientWidth + gap);
      const sobra = list.scrollWidth > list.clientWidth + 4, pags = sobra ? Math.ceil((list.scrollWidth - gap) / paso) : 0;
      arrs.forEach(a => (a.hidden = !sobra));
      const i = Math.min(pags - 1, Math.round(list.scrollLeft / paso));
      dots.innerHTML = pags > 1 ? Array.from({ length: pags }, (_, k) => `<span class="${k === i ? "on" : ""}"></span>`).join("") : "";
    };
    arrs.forEach(a => a.addEventListener("click", () => list.scrollBy({ left: (list.clientWidth + (parseFloat(getComputedStyle(list).columnGap) || 0)) * +a.dataset.dir, behavior: "smooth" })));
    list.addEventListener("scroll", act, { passive: true });
    addEventListener("resize", act);
    act();
  };

  pintar();
}

/* =========================================================
   PÁGINA: LIBRO DE RECLAMACIONES (la hoja llega al panel, sección Reclamos)
   ========================================================= */
function initLibro() {
  const form = $("#libroForm"); if (!form) return;
  const abierto = Date.now(); // cuánto tarda en llenarla: el servidor rechaza las hojas «llenadas» en menos de 3 segundos (robots)
  const hoy = () => new Date().toLocaleString("es-PE", { timeZone: "America/Lima", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  $("#lFecha").textContent = hoy();
  $("#lMenor").addEventListener("change", e => { $("#lApoW").hidden = !e.target.checked; });
  $$("input, textarea", form).forEach(f => f.addEventListener("input", () => f.closest(".field")?.classList.remove("err")));
  const v = n => (form.elements[n].value || "").trim();
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const d = {
      tipo: form.elements.tipo.value, nombre: v("nombre"), documento_tipo: v("documento_tipo"), documento: v("documento"), domicilio: v("domicilio"),
      telefono: v("telefono"), email: v("email"), menor: $("#lMenor").checked, apoderado: v("apoderado"), bien: form.elements.bien.value,
      monto: v("monto").replace(",", "."), descripcion: v("descripcion"), pedido_codigo: v("pedido_codigo").toUpperCase(), detalle: v("detalle"), pedido_consumidor: v("pedido_consumidor"),
    };
    const malos = ["nombre", "documento", "domicilio", "telefono", "descripcion", "detalle", "pedido_consumidor"].filter(k => !d[k]);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) malos.push("email");
    if (d.menor && !d.apoderado) malos.push("apoderado");
    if (d.monto && !(+d.monto >= 0)) malos.push("monto");
    const marcar = ks => { ks.forEach(k => form.elements[k]?.closest(".field")?.classList.add("err")); const f = form.elements[ks[0]]; if (f) f.focus(); toast("Completa los datos marcados"); };
    if (malos.length) return marcar(malos);
    $("#lEnviar").disabled = true;
    try {
      const r = await fetch("/api/reclamos", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...d, monto: d.monto === "" ? null : +d.monto, web: v("mx_campo"), ms: Date.now() - abierto }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) { if (j.campos) return marcar(j.campos); throw new Error(j.error); }
      const fecha = new Date(j.fecha).toLocaleString("es-PE", { timeZone: "America/Lima", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
      const fila = (t, x) => (x ? `<dt>${t}</dt><dd>${esc(x)}</dd>` : "");
      form.hidden = true;
      const ok = $("#libroOk");
      ok.innerHTML = `<div class="libro__sello">${I.book}</div>
        <h2>Hoja N° ${esc(j.numero)} registrada</h2>
        <p>Te responderemos a <b>${esc(d.email)}</b> en un plazo máximo de 15 días hábiles. Guarda esta constancia.</p>
        <dl class="libro__dl">${fila("Fecha", fecha)}${fila("Proveedor", `${C.titular} · RUC ${C.ruc}`)}${fila("Tipo", d.tipo === "reclamo" ? "Reclamo" : "Queja")}
          ${fila("Nombre", d.nombre)}${fila("Documento", `${d.documento_tipo} ${d.documento}`)}${fila("Domicilio", d.domicilio)}${fila("Teléfono", d.telefono)}${fila("Correo", d.email)}
          ${d.menor ? fila("Madre, padre o apoderado", d.apoderado) : ""}${fila("Bien contratado", d.bien === "producto" ? "Producto" : "Servicio")}${fila("Monto reclamado", d.monto ? money(+d.monto) : "")}
          ${fila("Descripción", d.descripcion)}${fila("Código de pedido", d.pedido_codigo)}${fila("Detalle", d.detalle)}${fila("¿Qué solicitas?", d.pedido_consumidor)}</dl>
        <button type="button" class="btn btn--dark" id="lPrint">Imprimir o guardar en PDF <span>→</span></button>`;
      ok.hidden = false; ok.scrollIntoView({ behavior: "smooth", block: "start" });
      $("#lPrint").addEventListener("click", () => print());
    } catch (_) {
      toast("No se pudo enviar. Revisa tu conexión e inténtalo de nuevo"); $("#lEnviar").disabled = false;
    }
  });
}

/* =========================================================
   PÁGINA: AYUDA (menú lateral activo)
   ========================================================= */
function initAyuda() {
  const links = $$(".legal__nav a");
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-30% 0px -60% 0px" });
  $$(".legal__body article").forEach(a => io.observe(a));
}

/* =========================================================
   ARRANQUE
   ========================================================= */
/* La intro no necesita precios ni stock: carga en segundo plano. Las demás páginas esperan los datos en vivo (máx. 4 s). */
(async () => {
  if (PAGE === "intro") cargarVivo(); else await cargarVivo();
  renderLayout();
  ({ intro: initIntro, coleccion: initColeccion, tienda: initTienda, producto: initProducto, pack: initPack, contacto: initContacto, ayuda: initAyuda, libro: initLibro, cuenta: initMiCuenta }[PAGE] || (() => {}))();
  $$("[data-perks]").forEach(el => (el.innerHTML = perksHTML()));
  fillConfig();
  initHeader();
  initQV();
  initCart();
  initCuenta();
  // Al pasar una hora de corte: carrito, paso de entrega y vista rápida se vuelven a pintar
  alCambiarHora(() => { renderCart(); if ($("#checkout") && !$("#checkout").hidden) renderCheckout(); if ($("#modal") && $("#modal").classList.contains("open")) updateQV(); });
  if (PAGE !== "intro") relojEntregas();
  initCarousels();
  initReveal();
  initFotos();
  if (PAGE === "coleccion") flyIn();
  else document.documentElement.classList.remove("vt-in", "vt-run");
})();
})();
