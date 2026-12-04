-- =========================================================
-- Entregas V2.1, fase 2: cupos de reparto y reservas.
--  * reservas: cada pedido a domicilio confirmado reserva un día y un bloque de hora (uno solo por pedido).
--  * cupos_fecha: excepciones por fecha (cupo del día distinto o bloques cerrados).
--  * La base no deja reservar de más: ni más del cupo del día, ni más del cupo del bloque, ni en un bloque cerrado
--    (aunque dos personas aprueben a la vez). Los cupos habituales salen de las reglas (ajustes 'entrega_v2');
--    si nunca se cambiaron: 10 al día y 3 por bloque.
--  * pedidos.eta_vista: el día de entrega que vio el cliente al hacer su pedido (para avisar si cambia al aprobar).
-- Solo agrega tablas y una columna: no cambia pedidos, stock ni las reglas que ya existen.
-- =========================================================

CREATE TABLE reservas (
  pedido_id INTEGER PRIMARY KEY REFERENCES pedidos(id) ON DELETE CASCADE,
  fecha TEXT NOT NULL CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  bloque TEXT NOT NULL CHECK (bloque GLOB '[0-2][0-9]:[0-5][0-9]'),
  excepcion INTEGER NOT NULL DEFAULT 0 CHECK (excepcion IN (0, 1)), -- 1 = «entrega hoy coordinada»
  creado TEXT NOT NULL DEFAULT (datetime('now')),
  admin_id INTEGER REFERENCES admins(id)
);
CREATE INDEX reservas_fecha ON reservas (fecha, bloque);

CREATE TABLE cupos_fecha (
  fecha TEXT PRIMARY KEY CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  cupos INTEGER CHECK (cupos IS NULL OR cupos BETWEEN 0 AND 200), -- cupo del día (vacío = el habitual)
  bloqueados TEXT NOT NULL DEFAULT '[]',                          -- bloques cerrados, por ejemplo ["16:00"]
  nota TEXT,
  actualizado TEXT NOT NULL DEFAULT (datetime('now')),
  admin_id INTEGER REFERENCES admins(id)
);

ALTER TABLE pedidos ADD COLUMN eta_vista TEXT;

-- Cupo del día y del bloque según las reglas guardadas (o los iniciales: 10 y 3)
CREATE VIEW cupos_vigentes AS
SELECT
  COALESCE((SELECT CASE WHEN json_valid(valor) THEN json_extract(valor, '$.cuposDia') END FROM ajustes WHERE clave = 'entrega_v2'), 10) AS dia,
  COALESCE((SELECT CASE WHEN json_valid(valor) THEN json_extract(valor, '$.cuposBloque') END FROM ajustes WHERE clave = 'entrega_v2'), 3) AS bloque;

CREATE TRIGGER reserva_cupo BEFORE INSERT ON reservas
BEGIN
  SELECT RAISE(ABORT, 'SIN_CUPO')
  WHERE (SELECT COUNT(*) FROM reservas WHERE fecha = NEW.fecha)
          >= COALESCE((SELECT cupos FROM cupos_fecha WHERE fecha = NEW.fecha), (SELECT dia FROM cupos_vigentes))
     OR (SELECT COUNT(*) FROM reservas WHERE fecha = NEW.fecha AND bloque = NEW.bloque) >= (SELECT bloque FROM cupos_vigentes)
     OR EXISTS (SELECT 1 FROM cupos_fecha c, json_each(CASE WHEN json_valid(c.bloqueados) THEN c.bloqueados ELSE '[]' END) j
                WHERE c.fecha = NEW.fecha AND j.value = NEW.bloque);
END;

-- Cambiar una reserva de día o bloque: las mismas reglas, sin contarse a sí misma
CREATE TRIGGER reserva_cupo_cambio BEFORE UPDATE OF fecha, bloque ON reservas
WHEN NEW.fecha <> OLD.fecha OR NEW.bloque <> OLD.bloque
BEGIN
  SELECT RAISE(ABORT, 'SIN_CUPO')
  WHERE (SELECT COUNT(*) FROM reservas WHERE fecha = NEW.fecha AND pedido_id <> OLD.pedido_id)
          >= COALESCE((SELECT cupos FROM cupos_fecha WHERE fecha = NEW.fecha), (SELECT dia FROM cupos_vigentes))
     OR (SELECT COUNT(*) FROM reservas WHERE fecha = NEW.fecha AND bloque = NEW.bloque AND pedido_id <> OLD.pedido_id) >= (SELECT bloque FROM cupos_vigentes)
     OR EXISTS (SELECT 1 FROM cupos_fecha c, json_each(CASE WHEN json_valid(c.bloqueados) THEN c.bloqueados ELSE '[]' END) j
                WHERE c.fecha = NEW.fecha AND j.value = NEW.bloque);
END;
