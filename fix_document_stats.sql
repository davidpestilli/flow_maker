-- ===============================================
-- SCRIPT PARA CORRIGIR ESTATÍSTICAS DOS DOCUMENTOS
-- ===============================================
-- Este script recalcula word_count, character_count e reading_time_minutes
-- para todos os documentos existentes que possam ter valores incorretos

-- Atualizar todos os documentos forçando recálculo das estatísticas
UPDATE public.html_documents
SET
    content = content,  -- Força o trigger a executar
    updated_at = updated_at  -- Mantém o timestamp original
WHERE
    word_count IS NULL
    OR word_count = 0
    OR reading_time_minutes IS NULL
    OR reading_time_minutes = 0;

-- Verificar resultados
SELECT
    COUNT(*) as total_documentos,
    COUNT(*) FILTER (WHERE word_count > 0) as documentos_com_palavras,
    COUNT(*) FILTER (WHERE word_count IS NULL OR word_count = 0) as documentos_sem_contagem,
    SUM(word_count) as total_palavras,
    SUM(reading_time_minutes) as total_minutos_leitura
FROM public.html_documents;

-- Mostrar documentos atualizados
SELECT
    id,
    title,
    word_count,
    character_count,
    reading_time_minutes,
    updated_at
FROM public.html_documents
ORDER BY updated_at DESC
LIMIT 10;
