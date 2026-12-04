-- =========================================================
-- Entregas (especificación V2.1 del 29/11/2026):
--  * feriados: calendario editable desde el panel. Por cada fecha: si EZZETA despacha desde Lima, si Shalom de
--    Nuevo Chimbote permite recoger (en feriado cierra a mediodía y la carga llega de 12 a 3 p. m.) y si MAISON reparte.
--    Se cargan los feriados nacionales del Perú de 2026 y 2027 (16 por año); el panel puede quitar, agregar o cambiar.
--  * reglas_historial: cada cambio de las reglas de entrega queda registrado (quién, cuándo, motivo, antes y después).
-- Solo agrega tablas nuevas: no cambia pedidos, stock ni las reglas que ya existen.
-- =========================================================

CREATE TABLE feriados (
  fecha TEXT PRIMARY KEY CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  nombre TEXT NOT NULL,
  ezzeta INTEGER NOT NULL DEFAULT 0 CHECK (ezzeta IN (0, 1)),   -- 1 = EZZETA despacha ese día
  shalom INTEGER NOT NULL DEFAULT 0 CHECK (shalom IN (0, 1)),   -- 1 = Shalom Nuevo Chimbote permite recoger ese día
  reparto INTEGER NOT NULL DEFAULT 1 CHECK (reparto IN (0, 1)), -- 1 = MAISON reparte ese día
  actualizado TEXT NOT NULL DEFAULT (datetime('now')),
  admin_id INTEGER REFERENCES admins(id)
);

INSERT INTO feriados (fecha, nombre) VALUES
  ('2026-01-01', 'Año Nuevo'),
  ('2026-04-02', 'Jueves Santo'),
  ('2026-04-03', 'Viernes Santo'),
  ('2026-05-01', 'Día del Trabajo'),
  ('2026-06-07', 'Batalla de Arica y Día de la Bandera'),
  ('2026-06-29', 'San Pedro y San Pablo'),
  ('2026-07-23', 'Día de la Fuerza Aérea del Perú'),
  ('2026-07-28', 'Fiestas Patrias'),
  ('2026-07-29', 'Fiestas Patrias'),
  ('2026-08-06', 'Batalla de Junín'),
  ('2026-08-30', 'Santa Rosa de Lima'),
  ('2026-10-08', 'Combate de Angamos'),
  ('2026-11-01', 'Día de Todos los Santos'),
  ('2026-12-08', 'Inmaculada Concepción'),
  ('2026-12-09', 'Batalla de Ayacucho'),
  ('2026-12-25', 'Navidad'),
  ('2027-01-01', 'Año Nuevo'),
  ('2027-03-25', 'Jueves Santo'),
  ('2027-03-26', 'Viernes Santo'),
  ('2027-05-01', 'Día del Trabajo'),
  ('2027-06-07', 'Batalla de Arica y Día de la Bandera'),
  ('2027-06-29', 'San Pedro y San Pablo'),
  ('2027-07-23', 'Día de la Fuerza Aérea del Perú'),
  ('2027-07-28', 'Fiestas Patrias'),
  ('2027-07-29', 'Fiestas Patrias'),
  ('2027-08-06', 'Batalla de Junín'),
  ('2027-08-30', 'Santa Rosa de Lima'),
  ('2027-10-08', 'Combate de Angamos'),
  ('2027-11-01', 'Día de Todos los Santos'),
  ('2027-12-08', 'Inmaculada Concepción'),
  ('2027-12-09', 'Batalla de Ayacucho'),
  ('2027-12-25', 'Navidad');

CREATE TABLE reglas_historial (
  id INTEGER PRIMARY KEY,
  fecha TEXT NOT NULL DEFAULT (datetime('now')),
  admin_id INTEGER REFERENCES admins(id),
  motivo TEXT NOT NULL,
  antes TEXT,
  despues TEXT NOT NULL
);
CREATE INDEX reglas_historial_fecha ON reglas_historial (fecha);
