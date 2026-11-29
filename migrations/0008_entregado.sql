-- =========================================================
-- Seguimiento del pedido: el panel marca cuándo se ENTREGÓ un pedido confirmado.
-- El cliente lo ve en Mi cuenta › Mis pedidos (los demás pasos se estiman con la hora de aprobación y las reglas de entrega).
-- Solo agrega columnas: no cambia el estado del pedido ni las reglas que ya existen.
-- =========================================================

ALTER TABLE pedidos ADD COLUMN entregado TEXT;
ALTER TABLE pedidos ADD COLUMN entregado_por INTEGER REFERENCES admins(id);
