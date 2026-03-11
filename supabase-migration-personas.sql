-- Migración: Agregar columnas personas, prensa_detalle y mensaje_clave a la tabla contenidos
ALTER TABLE contenidos
ADD COLUMN IF NOT EXISTS personas text[] DEFAULT '{}';

ALTER TABLE contenidos
ADD COLUMN IF NOT EXISTS prensa_detalle jsonb DEFAULT '{}'::jsonb;

ALTER TABLE contenidos
ADD COLUMN IF NOT EXISTS mensaje_clave text DEFAULT '';
