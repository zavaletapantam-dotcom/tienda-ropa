/* =========================================================
   CONSTRUIR — arma la carpeta ./dist con solo lo que se publica
   Uso:  node tools/construir.js
   (nunca se publica la raíz: tiene las fotos originales, los .zip y node_modules)

   El panel admin NO va en ./dist: si fuera un archivo, cualquiera lo abriría escribiendo maison.pe/admin.
   Su página, estilos y código van dentro de servidor/generado.js, y functions/_middleware.js los entrega solo
   en la dirección secreta (ADMIN_RUTA). servidor/generado.js se rehace en cada publicación y no se sube a git.
   ========================================================= */
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const ROOT = path.join(__dirname, ".."), DIST = path.join(ROOT, "dist");
const FIJOS = ["_headers", "_redirects", "_routes.json", "favicon.svg", "apple-touch-icon.png"];
const CARPETAS = ["assets", "img"];
const DEL_PANEL = ["admin.html", "assets/js/admin.js", "assets/css/admin.css"]; // no se publican como archivos

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST);
const html = fs.readdirSync(ROOT).filter(f => f.endsWith(".html") && !DEL_PANEL.includes(f));
for (const f of [...html, ...FIJOS]) fs.copyFileSync(path.join(ROOT, f), path.join(DIST, f));
for (const d of CARPETAS)
  fs.cpSync(path.join(ROOT, d), path.join(DIST, d), { recursive: true, filter: src => !DEL_PANEL.includes(path.relative(ROOT, src).split(path.sep).join("/")) });

// El panel: sus archivos apuntan a /__PANEL__/…, que el middleware cambia por la dirección secreta al entregarlo.
// admin.css se entrega desde /<ruta>/admin.css: sus letras (../fonts/…) pasan a dirección completa.
const leer = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const panelCss = leer("assets/css/admin.css").replace(/url\((["']?)\.\.\/fonts\//g, "url($1/assets/fonts/");
if (/url\((["']?)\.\.?\//.test(panelCss)) throw new Error("admin.css tiene otra dirección relativa (../ o ./) que no funcionaría desde el panel");
const panelJs = leer("assets/js/admin.js");
// ?v= = resumen de lo que de verdad se entrega (el navegador los guarda un año)
const ver = s => crypto.createHash("md5").update(s).digest("hex").slice(0, 8);
const panelHtml = leer("admin.html")
  .replace(/assets\/css\/admin\.css(\?v=[a-f0-9]+)?/g, `/__PANEL__/admin.css?v=${ver(panelCss)}`)
  .replace(/assets\/js\/admin\.js(\?v=[a-f0-9]+)?/g, `/__PANEL__/admin.js?v=${ver(panelJs)}`);
if (!panelHtml.includes("/__PANEL__/admin.js") || !panelHtml.includes("/__PANEL__/admin.css")) throw new Error("admin.html ya no carga admin.js/admin.css como antes");
if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(panelHtml)) throw new Error("admin.html no puede tener <script> en línea (la CSP no lo dejaría correr)");

// Resumen SHA-256 de cada <script> en línea de las páginas publicadas: la CSP solo deja correr esos.
// El navegador lee los saltos de línea de Windows (CRLF) como LF antes de calcular el resumen: aquí se hace igual.
const enLinea = new Set();
for (const f of html)
  for (const m of fs.readFileSync(path.join(DIST, f), "utf8").matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi))
    enLinea.add("sha256-" + crypto.createHash("sha256").update(m[1].replace(/\r\n?/g, "\n"), "utf8").digest("base64"));

fs.writeFileSync(path.join(ROOT, "servidor", "generado.js"),
  "/* Generado por tools/construir.js en cada publicación. No editar a mano ni subir a git. */\n" +
  `export const PANEL = ${JSON.stringify({ html: panelHtml, css: panelCss, js: panelJs })};\n` +
  `export const SCRIPTS_EN_LINEA = ${JSON.stringify([...enLinea].sort())};\n`);

const contar = d => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? contar(path.join(d, e.name)) : 1), 0);
console.log(`dist listo: ${contar(DIST)} archivos (${html.length} páginas) · panel y ${enLinea.size} script(s) en línea en servidor/generado.js`);
