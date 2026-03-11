-- ================================================
-- Migration V2: Storage bucket + new columns
-- Run this in the Supabase SQL editor
-- ================================================

-- 1. Add alianzas_detalle (JSONB) column to store detail text per alliance
ALTER TABLE contenidos
ADD COLUMN IF NOT EXISTS alianzas_detalle JSONB DEFAULT '{}'::jsonb;

-- 2. Add archivos (text array) column to store file URLs
ALTER TABLE contenidos
ADD COLUMN IF NOT EXISTS archivos TEXT[] DEFAULT '{}';

-- 3. Create a storage bucket for content files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'contenido-archivos',
  'contenido-archivos',
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf', 'video/mp4', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO NOTHING;

-- 4. Storage policies: allow public read
CREATE POLICY "Public read access on contenido-archivos"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'contenido-archivos');

-- 5. Storage policies: allow authenticated and anon inserts
CREATE POLICY "Allow uploads to contenido-archivos"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'contenido-archivos');

-- 6. Storage policies: allow deletes
CREATE POLICY "Allow deletes from contenido-archivos"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'contenido-archivos');
