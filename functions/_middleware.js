/* =========================================================
   Pasa por aquí todo lo que no es foto ni archivo de /img y /assets (ver _routes.json): páginas, API y panel.
   1. La tienda vive en maison.pe: lo que entra por maison-pe.pages.dev o www.maison.pe se manda a maison.pe con la
      misma ruta (las vistas previas *.maison-pe.pages.dev no se tocan).
   2. El panel admin no es un archivo público: solo se abre en maison.pe/<ADMIN_RUTA> (secreto de Cloudflare).
      maison.pe/admin da «página no encontrada», como cualquier dirección que no existe.
   3. Cabeceras de seguridad en todas las respuestas (las fotos y archivos de /assets e /img llevan las suyas en _headers).
   ========================================================= */
import { rutaPanel } from "../servidor/util.js";
// Lo arma tools/construir.js en cada publicación: el panel (página, estilos y código) y los resúmenes de los <script> en línea
import { PANEL, SCRIPTS_EN_LINEA } from "../servidor/generado.js";

const VIEJOS = ["maison-pe.pages.dev", "www.maison.pe"];

/* Donde estaba el panel antes. Cloudflare guarda unos días lo publicado antes y lo entrega si un archivo ya no está:
   dejarlas pasar mostraría el panel viejo. Se responde la «página no encontrada» de una dirección que nunca existió. */
const PANEL_VIEJO = /^\/admin(\.html)?(\/|$)/i;
const NUNCA_EXISTIO = "/__no-existe__";

/* Content-Security-Policy: el navegador solo ejecuta código de maison.pe (y los <script> en línea de las páginas,
   reconocidos por su resumen). Si alguien lograra meter código en un nombre o una dirección, no corre. */
const CSP = [
  "default-src 'self'",
  // + Web Analytics de Cloudflare: Cloudflare mete su script de visitas en cada página y lo envía a cloudflareinsights.com
  `script-src 'self'${SCRIPTS_EN_LINEA.map(h => ` '${h}'`).join("")} https://static.cloudflareinsights.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.googleusercontent.com", // fotos de perfil de Google
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const SEGURIDAD = {
  "Content-Security-Policy": CSP,
  "Strict-Transport-Security": "max-age=31536000", // el navegador ya no intenta entrar por http:// durante un año
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY", // nadie puede meter la tienda dentro de otra página (engaños de clics)
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
};

/* Pone las cabeceras que falten (si una respuesta ya trae la suya, como la foto de perfil con su CSP más estricta, se respeta)
   y las de «forzar» siempre */
function conSeguridad(r, forzar = {}) {
  const h = new Headers(r.headers);
  for (const [k, v] of Object.entries(SEGURIDAD)) if (!h.has(k)) h.set(k, v);
  for (const [k, v] of Object.entries(forzar)) h.set(k, v);
  h.delete("access-control-allow-origin"); // ninguna otra página necesita leer las nuestras
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

/* El panel: la página en /<ruta> y sus archivos en /<ruta>/admin.css y /<ruta>/admin.js */
function panel(url, ruta, metodo) {
  if (metodo !== "GET" && metodo !== "HEAD") return null;
  const base = "/" + ruta, p = url.pathname;
  const oculto = { "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer" };
  if (p === base + "/") return new Response(null, { status: 301, headers: { location: base, "cache-control": "no-store" } });
  if (p === base)
    return conSeguridad(new Response(PANEL.html.replaceAll("/__PANEL__", base), {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    }), oculto);
  const archivo = { [base + "/admin.js"]: [PANEL.js, "text/javascript; charset=utf-8"], [base + "/admin.css"]: [PANEL.css, "text/css; charset=utf-8"] }[p];
  if (archivo)
    return conSeguridad(new Response(archivo[0], {
      headers: { "content-type": archivo[1], "cache-control": "private, max-age=31536000, immutable" }, // llevan ?v= como los demás
    }), oculto);
  return null;
}

export async function onRequest({ request, next, env }) {
  const url = new URL(request.url);
  if (VIEJOS.includes(url.hostname)) {
    url.hostname = "maison.pe";
    return Response.redirect(url.toString(), 301);
  }
  if (PANEL_VIEJO.test(url.pathname))
    return conSeguridad(await next(new URL(NUNCA_EXISTIO, url).toString()), { "cache-control": "no-store" });
  const ruta = rutaPanel(env);
  const r = (ruta && url.pathname.startsWith("/" + ruta) && panel(url, ruta, request.method)) || conSeguridad(await next());
  return r;
}
