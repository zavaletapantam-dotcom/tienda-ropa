-- =========================================================
-- Reglas de entrega editables desde el panel (hora de corte, salida y días de Shalom, franja a domicilio).
-- Las reglas vigentes viven en ajustes (clave 'entrega'); si no hay, se usan las de siempre.
-- Cada pedido guarda una copia de las reglas al APROBARSE: si después se cambian, su fecha estimada no se mueve.
-- Solo agrega una columna: no cambia el estado del pedido ni las reglas que ya existen.
-- =========================================================

ALTER TABLE pedidos ADD COLUMN reglas_entrega TEXT;
