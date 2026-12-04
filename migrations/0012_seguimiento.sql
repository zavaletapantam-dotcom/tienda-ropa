-- =========================================================
-- Entregas V2.1, fase 3: estados del pedido, reprogramaciones y reparto del día.
--  * pedidos.seguimiento: paso actual de un pedido confirmado (lo marca el panel):
--      confirmado → abastecimiento → recibido → preparacion → ruta → entregado (según el tipo de pedido)
--    Vacío = confirmado (pedidos de antes). «entregado» sigue guardando su fecha en pedidos.entregado.
--  * pedidos.reprogramado: 'pendiente' = nueva fecha propuesta, esperando que el cliente acepte · 'aceptado'.
--  * pedidos.recibio: quién recibió el pedido (nombre y parentesco); solo lo ve el panel.
--  * pedidos.orden_ruta: orden de entrega dentro del día (lo ajusta el panel en «Reparto»).
--  * pedido_eventos: historial de cada pedido (cambios de estado, reprogramaciones, demoras), con quién y cuándo.
-- Solo agrega columnas y una tabla: no cambia el estado de pago, el stock ni las reservas que ya existen.
-- =========================================================

ALTER TABLE pedidos ADD COLUMN seguimiento TEXT CHECK (seguimiento IS NULL OR seguimiento IN ('confirmado', 'abastecimiento', 'recibido', 'preparacion', 'ruta', 'entregado'));
ALTER TABLE pedidos ADD COLUMN reprogramado TEXT CHECK (reprogramado IS NULL OR reprogramado IN ('pendiente', 'aceptado'));
ALTER TABLE pedidos ADD COLUMN recibio TEXT;
ALTER TABLE pedidos ADD COLUMN orden_ruta INTEGER;

CREATE TABLE pedido_eventos (
  id INTEGER PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  fecha TEXT NOT NULL DEFAULT (datetime('now')),
  admin_id INTEGER REFERENCES admins(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('estado', 'reprograma', 'acepta', 'demora', 'reserva')),
  de TEXT,
  a TEXT,
  nota TEXT
);
CREATE INDEX pedido_eventos_pedido ON pedido_eventos (pedido_id, id);

-- Los pedidos que ya se marcaron como entregados quedan en ese paso
UPDATE pedidos SET seguimiento = 'entregado' WHERE estado = 'procede' AND entregado IS NOT NULL AND seguimiento IS NULL;
