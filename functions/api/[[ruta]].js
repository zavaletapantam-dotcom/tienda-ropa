/* =========================================================
   API de MAISON: todas las rutas /api/... pasan por aquí
   El código de cada ruta está en /servidor (tienda, google y admin).
   ========================================================= */
import { json, ErrorHttp, rutaPanel } from "../../servidor/util.js";
import * as tienda from "../../servidor/tienda.js";
import * as google from "../../servidor/google.js";
import * as admin from "../../servidor/admin.js";

const RUTAS = [
  ["GET", "/api/inicio", tienda.inicio],
  ["POST", "/api/pedidos", tienda.crearPedido],
  ["POST", "/api/reclamos", tienda.crearReclamo],
  ["GET", "/api/cuenta", tienda.cuenta],
  ["PATCH", "/api/cuenta", tienda.cambiarCuenta],
  ["DELETE", "/api/cuenta", tienda.eliminarCuenta],
  ["GET", "/api/cuenta/cupones", tienda.misCupones],
  ["POST", "/api/cuenta/canjear", tienda.canjear],
  ["GET", /^\/api\/foto\/([A-Za-z0-9_-]{16,64})$/, tienda.foto],
  ["GET", "/api/auth/google", google.empezar],
  ["GET", "/api/auth/google/callback", google.volver],
  ["POST", "/api/auth/salir", tienda.salirCliente],

  ["POST", "/api/admin/entrar", admin.entrar],
  ["POST", "/api/admin/salir", admin.salir],
  ["GET", "/api/admin/yo", admin.yo],
  ["POST", "/api/admin/invitacion", admin.invitacion],
  ["POST", "/api/admin/activar", admin.activar],
  ["GET", "/api/admin/resumen", admin.resumen],
  ["GET", "/api/admin/ventas", admin.ventasDias],
  ["GET", "/api/admin/pedidos", admin.pedidos],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})$/, admin.procesarPedido],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})\/editar$/, admin.editarPedido],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})\/eliminar$/, admin.eliminarPedido],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})\/entregado$/, admin.marcarEntregado],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})\/reserva$/, admin.cambiarReserva],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})\/estado$/, admin.cambiarEstado],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})\/reprogramar$/, admin.reprogramar],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})\/aceptado$/, admin.reprogramacionAceptada],
  ["POST", /^\/api\/admin\/pedidos\/(MS[A-Z0-9]{6})\/reto$/, admin.retoCumplido],
  ["POST", "/api/admin/demora", admin.demora],
  ["GET", "/api/admin/reparto", admin.reparto],
  ["POST", "/api/admin/ruta", admin.ordenRuta],
  ["GET", "/api/admin/cupos", admin.cupos],
  ["POST", "/api/admin/cupos", admin.guardarCupos],
  ["POST", /^\/api\/admin\/entrega$/, admin.guardarEntrega],
  ["GET", "/api/admin/entregas", admin.entregas],
  ["POST", "/api/admin/feriados", admin.guardarFeriado],
  ["POST", /^\/api\/admin\/feriados\/(\d{4}-\d{2}-\d{2})\/borrar$/, admin.borrarFeriado],
  ["GET", "/api/admin/inventario", admin.inventario],
  ["POST", "/api/admin/stock", admin.guardarStock],
  ["POST", "/api/admin/colores", admin.colorVisible],
  ["POST", /^\/api\/admin\/productos\/([a-z0-9-]+)$/, admin.guardarProducto],
  ["GET", "/api/admin/movimientos", admin.movimientos],
  ["POST", "/api/admin/fisico", admin.movimientoFisico],
  ["GET", "/api/admin/mayor", admin.ventasMayor],
  ["POST", "/api/admin/mayor", admin.crearVentaMayor],
  ["GET", "/api/admin/clientes", admin.clientes],
  ["GET", /^\/api\/admin\/clientes\/(\d+)$/, admin.cliente],
  ["POST", /^\/api\/admin\/clientes\/(\d+)\/puntos$/, admin.ajustarPuntos],
  ["POST", /^\/api\/admin\/clientes\/(\d+)\/cumple$/, admin.corregirCumple],
  ["POST", /^\/api\/admin\/cupones\/(MC[A-Z0-9]{6})\/anular$/, admin.anularCupon],
  ["GET", "/api/admin/recompensas", admin.recompensas],
  ["POST", "/api/admin/puntos-tope", admin.guardarTope],
  ["POST", "/api/admin/recompensas", admin.guardarRecompensa],
  ["POST", /^\/api\/admin\/recompensas\/(\d+)$/, admin.guardarRecompensa],
  ["GET", "/api/admin/reclamos", admin.reclamos],
  ["POST", /^\/api\/admin\/reclamos\/(\d{4}-\d{6})$/, admin.responderReclamo],
];

export async function onRequest(ctx) {
  const { request } = ctx, url = new URL(request.url);
  const NO_EXISTE = () => json({ ok: false, error: "no_existe" }, 404);
  // La API del panel solo existe para quien abrió el panel en su dirección secreta (la página la manda en la cabecera x-panel).
  // A cualquier otro se le contesta igual que a una ruta que no existe: ni siquiera se entera de que hay un panel.
  if (url.pathname.startsWith("/api/admin/")) {
    const ruta = rutaPanel(ctx.env);
    if (!ruta || request.headers.get("x-panel") !== ruta) return NO_EXISTE();
  }
  // Cambios (POST, PATCH, DELETE) solo desde la propia tienda; los del panel y la cuenta además llevan la cabecera x-maison
  if (request.method !== "GET") {
    const origen = request.headers.get("origin");
    if (origen && origen !== url.origin) return json({ ok: false, error: "origen_no_permitido" }, 403);
    if ((url.pathname.startsWith("/api/admin/") || url.pathname === "/api/cuenta" || url.pathname.startsWith("/api/cuenta/")) && request.headers.get("x-maison") !== "1")
      return json({ ok: false, error: "origen_no_permitido" }, 403);
  }
  if (!ctx.env.DB) return json({ ok: false, error: "sin_base" }, 503);
  for (const [metodo, ruta, fn] of RUTAS) {
    const m = typeof ruta === "string" ? (url.pathname === ruta ? [] : null) : url.pathname.match(ruta);
    if (!m) continue;
    if (metodo !== request.method) continue;
    try {
      return await fn({ ...ctx, url, params: m.slice(1) });
    } catch (e) {
      if (e instanceof ErrorHttp) return json({ ok: false, error: e.codigo, ...e.extra }, e.status);
      console.error(url.pathname, e && e.stack || e);
      return json({ ok: false, error: "error_interno" }, 500);
    }
  }
  return NO_EXISTE();
}
