-- 🔧 Queries úteis para gerenciamento do sistema de folders
-- Use essas queries para administrar e debugar o sistema

-- ===============================================
-- CONSULTAS BÁSICAS
-- ===============================================

-- 1. Ver todas as pastas com hierarquia
SELECT * FROM folder_hierarchy ORDER BY level, name;

-- 2. Ver pastas raiz (sem pai)
SELECT * FROM public.folders WHERE parent_id IS NULL ORDER BY name;

-- 3. Ver subpastas de uma pasta específica
SELECT 
    f.*,
    parent.name as parent_name
FROM public.folders f
LEFT JOIN public.folders parent ON f.parent_id = parent.id
WHERE f.parent_id = 'SEU_FOLDER_ID_AQUI'
ORDER BY f.name;

-- 4. Contar flows por pasta
SELECT 
    f.name as folder_name,
    COUNT(fl.id) as flow_count
FROM public.folders f
LEFT JOIN public.flows fl ON f.id = fl.folder_id  -- Ajuste nome da tabela
GROUP BY f.id, f.name
ORDER BY flow_count DESC;

-- 5. Ver flows sem pasta (na raiz)
SELECT * FROM public.flows WHERE folder_id IS NULL;  -- Ajuste nome da tabela

-- ===============================================
-- OPERAÇÕES DE MANUTENÇÃO
-- ===============================================

-- 6. Mover todos os flows de uma pasta para outra
UPDATE public.flows 
SET folder_id = 'NOVA_PASTA_ID'
WHERE folder_id = 'PASTA_ORIGEM_ID';

-- 7. Mover flows da raiz para uma pasta específica
UPDATE public.flows 
SET folder_id = 'PASTA_DESTINO_ID'
WHERE folder_id IS NULL;

-- 8. Reorganizar hierarquia - mover pasta para outro pai
UPDATE public.folders 
SET parent_id = 'NOVO_PAI_ID', updated_at = NOW()
WHERE id = 'PASTA_A_MOVER_ID';

-- 9. Deletar pasta vazia (sem flows e sem subpastas)
DELETE FROM public.folders 
WHERE id = 'PASTA_ID' 
  AND NOT EXISTS (SELECT 1 FROM public.flows WHERE folder_id = 'PASTA_ID')
  AND NOT EXISTS (SELECT 1 FROM public.folders WHERE parent_id = 'PASTA_ID');

-- ===============================================
-- CONSULTAS DE DIAGNÓSTICO
-- ===============================================

-- 10. Verificar integridade da hierarquia
WITH RECURSIVE hierarchy_check AS (
    SELECT id, name, parent_id, ARRAY[id] as path, 0 as depth
    FROM public.folders WHERE parent_id IS NULL
    
    UNION ALL
    
    SELECT f.id, f.name, f.parent_id, hc.path || f.id, hc.depth + 1
    FROM public.folders f
    JOIN hierarchy_check hc ON f.parent_id = hc.id
    WHERE NOT f.id = ANY(hc.path) -- Evitar loops
      AND hc.depth < 50 -- Limite de segurança
)
SELECT 
    name,
    depth,
    array_length(path, 1) as path_length,
    CASE WHEN depth > 10 THEN '⚠️ Muito profundo' ELSE '✅ OK' END as status
FROM hierarchy_check
ORDER BY depth DESC, name;

-- 11. Encontrar possíveis orphans (pastas com parent_id inválido)
SELECT f.* 
FROM public.folders f
WHERE f.parent_id IS NOT NULL 
  AND NOT EXISTS (
    SELECT 1 FROM public.folders parent 
    WHERE parent.id = f.parent_id
  );

-- 12. Estatísticas gerais do sistema
SELECT 
    'Total de pastas' as metric,
    COUNT(*) as value
FROM public.folders
UNION ALL
SELECT 
    'Pastas raiz',
    COUNT(*)
FROM public.folders WHERE parent_id IS NULL
UNION ALL
SELECT 
    'Pastas com subpastas',
    COUNT(DISTINCT parent_id)
FROM public.folders WHERE parent_id IS NOT NULL
UNION ALL
SELECT 
    'Profundidade máxima',
    MAX(level)
FROM folder_hierarchy
UNION ALL
SELECT 
    'Total de flows',
    COUNT(*)
FROM public.flows  -- Ajuste nome da tabela
UNION ALL
SELECT 
    'Flows com pasta',
    COUNT(*)
FROM public.flows WHERE folder_id IS NOT NULL
UNION ALL
SELECT 
    'Flows na raiz',
    COUNT(*)
FROM public.flows WHERE folder_id IS NULL;

-- ===============================================
-- BACKUP E RESTORE
-- ===============================================

-- 13. Backup da estrutura de pastas (export)
SELECT 
    id,
    name,
    parent_id,
    created_at,
    updated_at
FROM public.folders
ORDER BY created_at;

-- 14. Backup dos relacionamentos flow-folder
SELECT 
    id as flow_id,
    folder_id,
    title  -- Ajuste campos conforme sua tabela
FROM public.flows
WHERE folder_id IS NOT NULL
ORDER BY folder_id, title;

-- ===============================================
-- LIMPEZA E RESET (USE COM CUIDADO!)
-- ===============================================

-- 15. Remover todos os relacionamentos folder dos flows (reset para raiz)
-- UPDATE public.flows SET folder_id = NULL;

-- 16. Deletar todas as pastas (CUIDADO!)
-- DELETE FROM public.folders;

-- 17. Reset completo do sistema de folders
-- BEGIN;
-- UPDATE public.flows SET folder_id = NULL;
-- DELETE FROM public.folders;
-- -- Recriar pastas básicas se necessário
-- INSERT INTO public.folders (name) VALUES ('Projetos'), ('Arquivados');
-- COMMIT;

-- ===============================================
-- PERFORMANCE E MONITORAMENTO
-- ===============================================

-- 18. Verificar performance dos índices
SELECT 
    schemaname,
    tablename,
    indexname,
    idx_scan,
    idx_tup_read,
    idx_tup_fetch
FROM pg_stat_user_indexes 
WHERE tablename IN ('folders', 'flows')  -- Ajuste conforme necessário
ORDER BY idx_scan DESC;

-- 19. Tamanho das tabelas
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size
FROM pg_tables 
WHERE tablename IN ('folders', 'flows')  -- Ajuste conforme necessário
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- ===============================================
-- QUERIES PARA DESENVOLVIMENTO/DEBUG
-- ===============================================

-- 20. Simular estrutura TypeScript (para debug)
SELECT 
    json_build_object(
        'id', id::text,
        'name', name,
        'parentId', parent_id::text,
        'createdAt', created_at,
        'updatedAt', updated_at
    ) as folder_json
FROM public.folders
ORDER BY created_at;

-- 21. Simular resposta da API para front-end
SELECT 
    json_agg(
        json_build_object(
            'id', f.id::text,
            'name', f.name,
            'parentId', f.parent_id::text,
            'createdAt', f.created_at,
            'updatedAt', f.updated_at,
            'flowCount', COALESCE(flow_counts.count, 0)
        )
    ) as folders_with_counts
FROM public.folders f
LEFT JOIN (
    SELECT folder_id, COUNT(*) as count
    FROM public.flows  -- Ajuste nome da tabela
    GROUP BY folder_id
) flow_counts ON f.id = flow_counts.folder_id;

-- ===============================================
-- NOTAS IMPORTANTES:
-- ===============================================
-- 1. Substitua 'public.flows' pelo nome real da sua tabela de flows
-- 2. Ajuste os campos conforme sua estrutura atual
-- 3. Teste sempre em ambiente de desenvolvimento primeiro
-- 4. Faça backup antes de executar operações de limpeza
-- 5. Use transações (BEGIN/COMMIT) para operações críticas
-- ===============================================
