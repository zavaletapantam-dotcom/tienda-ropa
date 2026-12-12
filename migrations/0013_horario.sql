-- =========================================================
-- Horario que elige el cliente al pedir un envío a domicilio (12/12/2026).
--  * pedidos.horario: 'ya' = «Lo quiero ya» (hoy, lo antes posible, coordinado por WhatsApp)
--                     'AAAA-MM-DD HH:MM' = día y hora de inicio de la franja elegida (por ejemplo '2026-12-12 12:00' = de 12 m. a 4 p. m.)
--    Vacío en pedidos de antes, en los de provincia y en los que se piden desde la ficha (sin carrito).
--    Es la preferencia del cliente: el panel la propone al aprobar y la reserva (día y bloque) sigue en la tabla reservas.
-- Solo agrega una columna: no cambia pedidos, reservas ni stock que ya existen.
-- =========================================================

ALTER TABLE pedidos ADD COLUMN horario TEXT;
