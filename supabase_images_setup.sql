-- SQL para configurar bucket de imagens no Supabase Storage
-- Execute este script no SQL Editor do Supabase Dashboard

-- 1. Criar bucket para imagens
INSERT INTO storage.buckets (id, name, public)
VALUES ('flow-images', 'flow-images', true)
ON CONFLICT (id) DO NOTHING;

-- 2. Políticas para permitir upload de imagens (sem restrições)
-- Política para SELECT (visualizar imagens)
CREATE POLICY "Allow public read access on flow-images" ON storage.objects
FOR SELECT USING (bucket_id = 'flow-images');

-- Política para INSERT (upload de imagens)
CREATE POLICY "Allow public insert access on flow-images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'flow-images');

-- Política para UPDATE (atualizar metadados)
CREATE POLICY "Allow public update access on flow-images" ON storage.objects
FOR UPDATE WITH CHECK (bucket_id = 'flow-images');

-- Política para DELETE (remover imagens)
CREATE POLICY "Allow public delete access on flow-images" ON storage.objects
FOR DELETE USING (bucket_id = 'flow-images');

-- 3. Habilitar RLS (Row Level Security) se ainda não estiver habilitado
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 4. Configurar MIME types permitidos (opcional - configuração adicional)
-- Isso pode ser configurado no Supabase Dashboard em Storage > Settings
-- Tipos MIME suportados para imagens:
-- - image/jpeg
-- - image/png
-- - image/gif
-- - image/webp
-- - image/svg+xml
-- - image/bmp
-- - image/tiff

-- 5. Verificar se as políticas foram criadas corretamente
SELECT 
  schemaname, 
  tablename, 
  policyname, 
  permissive, 
  roles, 
  cmd, 
  qual, 
  with_check 
FROM pg_policies 
WHERE tablename = 'objects' 
AND schemaname = 'storage'
AND policyname LIKE '%flow-images%';

-- Comentários e Instruções:
-- 
-- 1. Este script cria um bucket público chamado 'flow-images'
-- 2. Define políticas permissivas para todas as operações (SELECT, INSERT, UPDATE, DELETE)
-- 3. Qualquer usuário pode fazer upload, visualizar, atualizar e deletar imagens
-- 4. Para production, considere adicionar restrições baseadas em autenticação
-- 
-- Exemplo de política mais restritiva (comentado):
-- CREATE POLICY "Authenticated users can manage flow-images" ON storage.objects
-- FOR ALL USING (bucket_id = 'flow-images' AND auth.role() = 'authenticated');
--
-- Para aplicar restrições de tamanho de arquivo, configure no Dashboard:
-- Storage > Settings > Upload restrictions
-- Recomendado: 10MB max por arquivo para imagens