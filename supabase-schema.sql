-- ============================================================
-- SQL para crear las tablas en Supabase
-- Ejecutar en: https://supabase.com/dashboard/project/hlnaondjcveactcdungk/sql/new
-- ============================================================

-- Tabla principal de contenidos planificados
CREATE TABLE IF NOT EXISTS contenidos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  descripcion TEXT DEFAULT '',
  fecha DATE NOT NULL,
  responsable TEXT DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'borrador' CHECK (estado IN ('borrador', 'en_revision', 'aprobado', 'publicado')),
  categoria TEXT NOT NULL CHECK (categoria IN ('roja', 'naranja', 'amarilla')),
  medios_propios TEXT[] DEFAULT '{}',
  alianzas TEXT[] DEFAULT '{}',
  materiales TEXT[] DEFAULT '{}',
  prensa TEXT[] DEFAULT '{}',
  mes INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
  anio INTEGER NOT NULL CHECK (anio >= 2024),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabla de opciones personalizadas (para agregar nuevos valores a los dropdowns)
CREATE TABLE IF NOT EXISTS opciones_personalizadas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo TEXT NOT NULL CHECK (tipo IN ('medios_propios', 'alianzas', 'materiales', 'prensa')),
  valor TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tipo, valor)
);

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_contenidos_updated_at
  BEFORE UPDATE ON contenidos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_contenidos_mes_anio ON contenidos(mes, anio);
CREATE INDEX IF NOT EXISTS idx_contenidos_categoria ON contenidos(categoria);
CREATE INDEX IF NOT EXISTS idx_opciones_tipo ON opciones_personalizadas(tipo);

-- Habilitar Row Level Security (permitir todo para anon por ahora)
ALTER TABLE contenidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE opciones_personalizadas ENABLE ROW LEVEL SECURITY;

-- Políticas permisivas (ajustar según necesidades de autenticación)
CREATE POLICY "Permitir lectura de contenidos" ON contenidos FOR SELECT USING (true);
CREATE POLICY "Permitir inserción de contenidos" ON contenidos FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir actualización de contenidos" ON contenidos FOR UPDATE USING (true);
CREATE POLICY "Permitir eliminación de contenidos" ON contenidos FOR DELETE USING (true);

CREATE POLICY "Permitir lectura de opciones" ON opciones_personalizadas FOR SELECT USING (true);
CREATE POLICY "Permitir inserción de opciones" ON opciones_personalizadas FOR INSERT WITH CHECK (true);
CREATE POLICY "Permitir eliminación de opciones" ON opciones_personalizadas FOR DELETE USING (true);
