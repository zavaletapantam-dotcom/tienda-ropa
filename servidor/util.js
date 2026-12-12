/* =========================================================
   Utilidades del servidor (Cloudflare Pages Functions + D1)
   ========================================================= */

export class ErrorHttp extends Error {
  constructor(status, codigo, extra = {}) { super(codigo); this.status = status; this.codigo = codigo; this.extra = extra; }
}

export const json = (data, status = 200, headers = {}) =>
  new Response(typeof data === "string" ? data : JSON.stringify(data), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

export async function leerJson(request, max = 30000) {
  const t = await request.text();
  if (t.length > max) throw new ErrorHttp(413, "muy_grande");
  try { const v = JSON.parse(t || "{}"); if (v && typeof v === "object") return v; } catch (_) {}
  throw new ErrorHttp(400, "datos_invalidos");
}

/* Texto limpio y con largo máximo; null si queda vacío */
export const texto = (v, max = 200) => {
  if (v == null) return null;
  const s = String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
  return s || null;
};

/* Cumpleaños "MM-DD" (solo día y mes; el 29 de febrero vale). Devuelve null si no es una fecha real. */
const DIAS_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const cumpleValido = v => {
  const m = /^(\d{2})-(\d{2})$/.exec(String(v ?? ""));
  if (!m) return null;
  const mes = +m[1], dia = +m[2];
  return mes >= 1 && mes <= 12 && dia >= 1 && dia <= DIAS_MES[mes - 1] ? `${m[1]}-${m[2]}` : null;
};

/* ---------- Cupones de los Puntos MAISON ---------- */
const LETRAS_CUPON = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const codigoCupon = () => "MC" + Array.from(crypto.getRandomValues(new Uint8Array(6)), x => LETRAS_CUPON[x % 32]).join("");
export const CUPON_RE = /^MC[A-HJ-NP-Z2-9]{6}$/;
/* Qué hace un cupón en un pedido (la misma regla en el carrito, al guardar el pedido y al editarlo en el panel):
   monto → descuenta hasta ese monto de las prendas · porcentaje → ese % de las prendas (después de otros descuentos)
   envio → envío gratis, solo para envío a domicilio cuando se cobra envío.
   Devuelve { desc, envio } o null si en ese pedido el cupón no sirve. */
export function efectoCupon(c, { subtotal, descuento = 0, entrega, envio }) {
  const r2 = n => Math.round(n * 100) / 100;
  if (c.tipo === "envio") return entrega === "domicilio" && envio > 0 ? { desc: 0, envio: 0 } : null;
  const base = Math.max(0, r2(subtotal - descuento));
  const desc = c.tipo === "monto" ? Math.min(+c.valor, base) : c.tipo === "porcentaje" ? r2((base * +c.valor) / 100) : 0;
  return desc > 0 ? { desc: r2(desc), envio } : null;
}

/* ---------- Cookies (siempre HttpOnly + Secure) ---------- */
export const COOKIE = { admin: "__Host-ms_admin", cliente: "__Host-ms_cliente", oauth: "__Host-ms_oauth" };
const decodificar = v => { try { return decodeURIComponent(v); } catch (_) { return v; } }; // una cookie mal escrita no tumba la página
export const leerCookies = request => Object.fromEntries((request.headers.get("cookie") || "").split(/;\s*/).filter(Boolean).map(c => {
  const i = c.indexOf("="); return [c.slice(0, i), decodificar(c.slice(i + 1))];
}));

/* ---------- Panel admin: vive en una dirección secreta ----------
   ADMIN_RUTA es un secreto de Cloudflare (nunca va en el código ni en git). El panel solo se abre en maison.pe/<ADMIN_RUTA>
   y la API del panel solo responde si la página le manda esa misma ruta (cabecera x-panel). Sin ADMIN_RUTA, el panel está apagado. */
export const rutaPanel = env => {
  const r = String((env && env.ADMIN_RUTA) || "").trim().replace(/^\/+|\/+$/g, "");
  return /^[a-z0-9][a-z0-9-]{11,63}$/.test(r) ? r : null;
};
export const cookie = (nombre, valor, { maxAge, sameSite = "Lax" } = {}) =>
  `${nombre}=${encodeURIComponent(valor)}; Path=/; HttpOnly; Secure; SameSite=${sameSite}${maxAge != null ? `; Max-Age=${maxAge}` : ""}`;
export const borrarCookie = (nombre, sameSite = "Lax") => cookie(nombre, "", { maxAge: 0, sameSite });

/* ---------- Azar, resúmenes y contraseñas ---------- */
const enc = new TextEncoder();
export const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const desdeB64url = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
export const aleatorio = (n = 32) => b64url(crypto.getRandomValues(new Uint8Array(n)));
export async function sha256(s) {
  const h = await crypto.subtle.digest("SHA-256", enc.encode(s));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join("");
}
const ITERACIONES = 100000; // máximo que permite PBKDF2 en Cloudflare
export async function cifrarClave(clave, sal = crypto.getRandomValues(new Uint8Array(16)), iter = ITERACIONES) {
  const k = await crypto.subtle.importKey("raw", enc.encode(clave), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: iter }, k, 256);
  return `pbkdf2$${iter}$${b64url(sal)}$${b64url(bits)}`;
}
export async function verificarClave(clave, guardada) {
  const [tipo, iter, sal] = String(guardada).split("$");
  if (tipo !== "pbkdf2") return false;
  const nueva = await cifrarClave(clave, desdeB64url(sal), +iter);
  if (nueva.length !== guardada.length) return false;
  let d = 0; for (let i = 0; i < nueva.length; i++) d |= nueva.charCodeAt(i) ^ guardada.charCodeAt(i);
  return d === 0;
}

/* ---------- Sesiones: en la base solo queda el resumen SHA-256 del token ---------- */
export async function crearSesion(env, tipo, usuarioId, horas) {
  const token = aleatorio(32);
  await env.DB.prepare("INSERT INTO sesiones (token, tipo, usuario_id, expira) VALUES (?, ?, ?, datetime('now', ?))")
    .bind(await sha256(token), tipo, usuarioId, `+${horas} hours`).run();
  if (Math.random() < 0.05) await env.DB.prepare("DELETE FROM sesiones WHERE expira < datetime('now')").run();
  return token;
}
export async function leerSesion(env, request, tipo) {
  const t = leerCookies(request)[COOKIE[tipo]];
  if (!t) return null;
  const r = await env.DB.prepare("SELECT usuario_id FROM sesiones WHERE token = ? AND tipo = ? AND expira > datetime('now')")
    .bind(await sha256(t), tipo).first();
  return r ? { id: r.usuario_id, token: t } : null;
}
export async function cerrarSesion(env, token) {
  if (token) await env.DB.prepare("DELETE FROM sesiones WHERE token = ?").bind(await sha256(token)).run();
}

/* ---------- Límite de envíos por IP (pedidos, reclamos, accesos) ---------- */
export const ipDe = request => request.headers.get("cf-connecting-ip") || "sin-ip";
export async function limitar(env, clave, max, minutos) {
  const r = await env.DB.prepare(`INSERT INTO limites (clave, cuenta, expira) VALUES (?, 1, datetime('now', ?))
      ON CONFLICT(clave) DO UPDATE SET
        cuenta = CASE WHEN limites.expira < datetime('now') THEN 1 ELSE limites.cuenta + 1 END,
        expira = CASE WHEN limites.expira < datetime('now') THEN excluded.expira ELSE limites.expira END
      RETURNING cuenta`).bind(clave, `+${minutos} minutes`).first();
  if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM limites WHERE expira < datetime('now')").run();
  if (r.cuenta > max) throw new ErrorHttp(429, "demasiados_intentos");
}

/* ---------- Catálogo para la página: precios, estado y stock cargado ---------- */
/* Se arma una vez y se guarda; cualquier cambio de productos o stock sube catalogo_ver (disparadores) y se rearma.
   El stock que ve el público llega hasta TOPE_PUBLICO (lo máximo que se pide de una talla): la tienda solo necesita
   saber si hay y si alcanza; las cantidades exactas del almacén se ven solo en el panel.
   FORMATO cambia cuando cambia lo que se guarda: así el catálogo guardado con la forma anterior se rearma solo. */
const TOPE_PUBLICO = 20, FORMATO = "f2";
export async function catalogo(env) {
  const g = await env.DB.prepare(`SELECT (SELECT valor FROM ajustes WHERE clave = 'catalogo_ver') AS ver,
      (SELECT valor FROM ajustes WHERE clave = 'catalogo_hecho') AS hecho, (SELECT valor FROM ajustes WHERE clave = 'catalogo') AS json`).first();
  if (g && g.json && g.hecho === `${g.ver}/${FORMATO}`) return g.json;
  const [ver, prod, vars, ocu] = await env.DB.batch([
    env.DB.prepare("SELECT valor FROM ajustes WHERE clave = 'catalogo_ver'"),
    env.DB.prepare("SELECT slug, precio, precio_antes, estado FROM productos"),
    env.DB.prepare("SELECT slug, color, talla, stock, fisico FROM variantes WHERE stock IS NOT NULL OR fisico > 0"),
    env.DB.prepare("SELECT slug, color FROM colores_ocultos"),
  ]);
  const v = ver.results[0]?.valor || "0", out = { v, p: {} };
  for (const r of prod.results) out.p[r.slug] = { precio: r.precio, antes: r.precio_antes, estado: r.estado, stock: {} };
  for (const r of vars.results) {
    const s = out.p[r.slug]; if (!s) continue;
    if (r.stock != null) (s.stock[r.color] ||= {})[r.talla] = Math.min(r.stock, TOPE_PUBLICO);
    // Stock físico (almacén de Chimbote): la tienda lo usa para la fecha de entrega
    if (r.fisico > 0) ((s.fisico ||= {})[r.color] ||= {})[r.talla] = Math.min(r.fisico, TOPE_PUBLICO);
  }
  // Colores apagados en el panel (Stock): la página no los muestra
  for (const r of ocu.results) { const s = out.p[r.slug]; if (s) (s.ocultos ||= []).push(r.color); }
  const txt = JSON.stringify(out);
  // Solo se guarda si nadie cambió nada mientras se armaba (si cambió, el siguiente lo rearma)
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO ajustes (clave, valor) SELECT 'catalogo', ? WHERE (SELECT valor FROM ajustes WHERE clave = 'catalogo_ver') = ?
      ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor`).bind(txt, v),
    env.DB.prepare(`INSERT INTO ajustes (clave, valor) SELECT 'catalogo_hecho', ? WHERE (SELECT valor FROM ajustes WHERE clave = 'catalogo_ver') = ?
      ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor`).bind(`${v}/${FORMATO}`, v),
  ]);
  return txt;
}

/* Contexto de un cambio de stock: lo lee el disparador que llena el historial (va dentro del mismo batch) */
export const ctxStock = (env, motivo, { pedido = null, admin = null, costo = null, proveedor = null, nota = null } = {}) => [
  env.DB.prepare(`INSERT INTO ajustes (clave, valor) VALUES ('ctx_motivo', ?), ('ctx_pedido', ?), ('ctx_admin', ?), ('ctx_costo', ?), ('ctx_proveedor', ?), ('ctx_nota', ?)
      ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor`)
    .bind(motivo, pedido == null ? null : String(pedido), admin == null ? null : String(admin), costo == null ? null : String(costo), proveedor, nota),
];
export const ctxFin = env => [env.DB.prepare("DELETE FROM ajustes WHERE clave IN ('ctx_motivo', 'ctx_pedido', 'ctx_admin', 'ctx_costo', 'ctx_proveedor', 'ctx_nota')")];

/* Máximo de puntos que se pueden usar en un pedido (un cupón por pedido: ninguna recompensa puede costar más).
   Se cambia en el panel → Recompensas. Si nunca se cambió: 500. */
export const TOPE_PUNTOS_INICIAL = 500;
export async function topePuntos(env) {
  const r = await env.DB.prepare("SELECT valor FROM ajustes WHERE clave = 'puntos_tope'").first();
  const n = r ? Math.trunc(+r.valor) : 0;
  return n >= 1 ? n : TOPE_PUNTOS_INICIAL;
}

/* Reglas de entrega (especificación V2.1): se cambian en el panel → Entregas. Si nunca se cambiaron, las iniciales
   (las mismas que trae datos.js en CONFIG.reglas, por si la página no alcanza a leer la base).
   Horas "HH:MM" (24 horas, hora de Perú) · días de la semana: 0 = domingo … 6 = sábado.
   Se guardan en ajustes con la clave 'entrega_v2' (la anterior, 'entrega', ya no se usa). */
export const REGLAS_ENTREGA_INICIAL = {
  v: 2, repartoDesde: "16:00", repartoHasta: "20:00", corteLocal: "16:00", cierre: "20:00", repartoDias: [0, 1, 2, 3, 4, 5, 6],
  corte: "15:00", ezzetaDias: [1, 2, 3, 4, 5, 6], remision: "17:00", shalomSale: "20:00", diasTransito: 1,
  llegaDesde: "12:00", llegaHasta: "15:00", shalomDias: [1, 2, 3, 4, 5, 6], diasProvincia: 2,
  // Fase 2: cupos de reparto (sumando stock en tienda, por pedido y mixtos), bloques de hora y preparación mínima
  cuposDia: 10, cuposBloque: 3, bloqueMin: 60, prepMin: 60, hoyCoordinado: true,
  // Horarios que elige el cliente al pedir: la jornada en tramos de franjaMin minutos (de 8 a. m. a 8 p. m. en 240 → 3 horarios)
  franjaMin: 240,
};
const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
export const minutosDe = h => { const [a, b] = String(h).split(":"); return (+a || 0) * 60 + (+b || 0); };
/* Bloques de la jornada: ["16:00", "17:00", "18:00", "19:00"] */
export const bloquesDe = r => {
  const l = [];
  for (let m = minutosDe(r.repartoDesde); m + r.bloqueMin <= minutosDe(r.repartoHasta); m += r.bloqueMin) l.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return l;
};
const HORAS_REGLA = ["repartoDesde", "repartoHasta", "corteLocal", "cierre", "corte", "remision", "shalomSale", "llegaDesde", "llegaHasta"];
const DIAS_REGLA = ["repartoDias", "ezzetaDias", "shalomDias"];
/* { reglas } si están bien, o { error, campo } con lo que no cuadra */
export function validarReglas(b) {
  if (!b || typeof b !== "object") return { error: "reglas_invalidas" };
  const r = { v: 2 };
  for (const k of HORAS_REGLA) { if (typeof b[k] !== "string" || !HORA_RE.test(b[k])) return { error: "hora_invalida", campo: k }; r[k] = b[k]; }
  for (const k of DIAS_REGLA) {
    const d = b[k];
    if (!Array.isArray(d) || !d.length || d.some(x => !Number.isInteger(x) || x < 0 || x > 6)) return { error: "semana_invalida", campo: k };
    r[k] = [...new Set(d)].sort((a, c) => a - c);
  }
  for (const k of ["diasTransito", "diasProvincia"]) {
    const n = Number(b[k]);
    if (!Number.isInteger(n) || n < 1 || n > 10) return { error: "dias_invalidos", campo: k };
    r[k] = n;
  }
  if (r.repartoDesde >= r.repartoHasta) return { error: "reparto_invalido" };
  if (r.corteLocal >= r.cierre) return { error: "cierre_invalido" };
  if (!(r.corte < r.remision && r.remision <= r.shalomSale)) return { error: "ezzeta_invalido" }; // corte → remisión → salida
  if (r.llegaDesde >= r.llegaHasta) return { error: "llegada_invalida" };
  for (const [k, min, max] of [["cuposDia", 0, 200], ["cuposBloque", 1, 100], ["bloqueMin", 15, 240], ["prepMin", 0, 480]]) {
    const n = Number(b[k]);
    if (!Number.isInteger(n) || n < min || n > max) return { error: "cupos_invalidos", campo: k };
    r[k] = n;
  }
  // Los bloques tienen que caber justos en la jornada de reparto (por ejemplo, de 4 a 8 p. m. en bloques de 60 minutos)
  const jornada = minutosDe(r.repartoHasta) - minutosDe(r.repartoDesde);
  if (jornada % r.bloqueMin) return { error: "bloques_invalidos" };
  // Horarios del cliente: caben justos en la jornada y cada uno tiene bloques enteros (sin dato: 240, o toda la jornada si no cabe)
  const fm = b.franjaMin == null ? (jornada % 240 ? jornada : 240) : Number(b.franjaMin);
  if (!Number.isInteger(fm) || fm < r.bloqueMin || fm > jornada || jornada % fm || fm % r.bloqueMin) return { error: "franjas_invalidas", campo: "franjaMin" };
  r.franjaMin = fm;
  r.hoyCoordinado = b.hoyCoordinado !== false && b.hoyCoordinado !== 0 && b.hoyCoordinado !== "0";
  const ordenadas = {}; // siempre en el mismo orden que las iniciales (el historial se lee mejor)
  for (const k of Object.keys(REGLAS_ENTREGA_INICIAL)) ordenadas[k] = r[k];
  return { reglas: ordenadas };
}
/* Reglas vigentes + los feriados de los próximos días (para calcular fechas). diasFeriados = cuántos días hacia adelante */
export async function reglasEntrega(env, diasFeriados = 75) {
  const [g, fer] = await env.DB.batch([
    env.DB.prepare("SELECT valor FROM ajustes WHERE clave = 'entrega_v2'"),
    env.DB.prepare(`SELECT fecha AS f, ezzeta, shalom, reparto FROM feriados
      WHERE fecha >= date('now', '-5 hours', '-1 day') AND fecha <= date('now', '-5 hours', ?) ORDER BY fecha`).bind(`+${Math.trunc(diasFeriados)} days`),
  ]);
  let v = null; try { v = g.results[0] ? JSON.parse(g.results[0].valor) : null; } catch (_) { v = null; }
  const r = (v && validarReglas({ ...REGLAS_ENTREGA_INICIAL, ...v }).reglas) || { ...REGLAS_ENTREGA_INICIAL };
  return { ...r, feriados: fer.results };
}

/* Ocupación de los próximos días (para la tienda y el panel): { "2026-12-07": { cupos, bloqueados, total, r: { "16:00": 2 } } } */
export async function ocupacion(env, dias = 21) {
  const hasta = `+${Math.trunc(dias)} days`;
  const [c, r] = await env.DB.batch([
    env.DB.prepare("SELECT fecha, cupos, bloqueados FROM cupos_fecha WHERE fecha >= date('now', '-5 hours') AND fecha <= date('now', '-5 hours', ?)").bind(hasta),
    env.DB.prepare(`SELECT fecha, bloque, COUNT(*) AS n FROM reservas WHERE fecha >= date('now', '-5 hours') AND fecha <= date('now', '-5 hours', ?)
      GROUP BY fecha, bloque`).bind(hasta),
  ]);
  const o = {};
  for (const x of c.results) {
    let bl = []; try { bl = JSON.parse(x.bloqueados); } catch (_) { bl = []; }
    o[x.fecha] = { ...(o[x.fecha] || {}), cupos: x.cupos, bloqueados: Array.isArray(bl) ? bl : [] };
  }
  for (const x of r.results) { const d = (o[x.fecha] ||= {}); (d.r ||= {})[x.bloque] = x.n; d.total = (d.total || 0) + x.n; }
  return o;
}
/* Pasos de un pedido confirmado según de dónde sale y cómo se entrega (los mismos están en datos.js para la tienda y el panel) */
export const FLUJOS = {
  almacen: ["confirmado", "preparacion", "ruta", "entregado"],
  proveedor: ["confirmado", "abastecimiento", "recibido", "preparacion", "ruta", "entregado"],
  almacenProv: ["confirmado", "preparacion", "ruta", "entregado"],
  proveedorProv: ["confirmado", "abastecimiento", "preparacion", "ruta", "entregado"],
};
export const flujoDe = (origen, entrega) => FLUJOS[(origen === "almacen" ? "almacen" : "proveedor") + (entrega === "provincia" ? "Prov" : "")];
/* Hoy en Perú: { fecha: "2026-12-07", min: minutos del día } */
export const ahoraPeru = () => { const d = new Date(Date.now() - 5 * 36e5); return { fecha: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() }; };
const FECHA_OK = /^\d{4}-\d{2}-\d{2}$/;
export const fechaReal = f => FECHA_OK.test(f || "") && new Date(f + "T12:00:00Z").toISOString().slice(0, 10) === f;
/* Horario que eligió el cliente: "ya" o "AAAA-MM-DD HH:MM" (día real, de hoy a 30 días, a una hora de inicio de franja de la
   jornada). Cualquier otra cosa → null (el pedido se guarda igual; el horario es solo su preferencia) */
export function revisarHorario(h, reglas) {
  if (h === "ya") return "ya";
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})$/.exec(String(h || ""));
  if (!m || !fechaReal(m[1]) || !HORA_RE.test(m[2])) return null;
  const hoy = ahoraPeru().fecha, max = new Date(Date.parse(hoy + "T12:00:00Z") + 30 * 864e5).toISOString().slice(0, 10);
  if (m[1] < hoy || m[1] > max) return null;
  const a = minutosDe(reglas.repartoDesde), b = minutosDe(reglas.repartoHasta), f = +reglas.franjaMin || b - a, x = minutosDe(m[2]);
  return x >= a && x < b && (x - a) % f === 0 ? `${m[1]} ${m[2]}` : null;
}
/* Revisa un día y bloque de entrega: { fecha, bloque } o { error }. Los cupos los revisa la base al guardar (SIN_CUPO). */
export function revisarReserva(e, reglas) {
  if (!e || typeof e !== "object") return { error: "reserva_invalida" };
  if (!fechaReal(e.fecha)) return { error: "reserva_invalida" };
  if (!bloquesDe(reglas).includes(e.bloque)) return { error: "bloque_invalido" };
  const hoy = ahoraPeru(), coordinada = !!e.excepcion && e.fecha === hoy.fecha;
  // Entrega hoy coordinada («Lo quiero ya»): vale también el bloque que está en curso; si no, con la preparación mínima
  if (e.fecha < hoy.fecha || (e.fecha === hoy.fecha && (coordinada ? minutosDe(e.bloque) + reglas.bloqueMin <= hoy.min : minutosDe(e.bloque) < hoy.min + reglas.prepMin)))
    return { error: "bloque_pasado" };
  return { fecha: e.fecha, bloque: e.bloque, excepcion: e.excepcion ? 1 : 0 };
}

export async function config(env) {
  const r = await env.DB.prepare("SELECT valor FROM ajustes WHERE clave = 'config'").first();
  return r ? JSON.parse(r.valor) : { envio: 10, gratisPrendas: 2, packDescuento: 0.2, packPasos: 3 };
}
/* Envío a domicilio gratis llevando cfg.gratisPrendas prendas o más (cada unidad cuenta). Si la base aún guarda la
   regla antigua por monto (gratisDesde), vale la nueva: 2 prendas, igual que la página */
export const envioGratis = (cfg, prendas) => prendas >= (+cfg.gratisPrendas || 2);

/* Fecha de la base (UTC "AAAA-MM-DD HH:MM:SS") → ISO para el navegador */
export const iso = f => (f ? f.replace(" ", "T") + "Z" : null);
