-- 🔧 Queries úteis para sistema de folders com autenticação
-- Ajustadas para trabalhar com user_id e políticas RLS

-- ===============================================
-- CONSULTAS BÁSICAS (por usuário)
-- ===============================================

-- 1. Ver todas as pastas do usuário atual com hierarquia
SELECT * FROM get_user_folders() ORDER BY level, name;

-- 2. Ver pastas raiz do usuário atual
SELECT * FROM public.folders 
WHERE parent_id IS NULL 
AND user_id = auth.uid()
ORDER BY name;

-- 3. Ver subpastas de uma pasta específica (do usuário atual)
SELECT 
    f.*,
    parent.name as parent_name,
    (SELECT COUNT(*) FROM public.flows WHERE folder_id = f.id AND user_id = f.user_id) as flow_count
FROM public.folders f
LEFT JOIN public.folders parent ON f.parent_id = parent.id
WHERE f.parent_id = 'SEU_FOLDER_ID_AQUI'
AND f.user_id = auth.uid()
ORDER BY f.name;

-- 4. Contar flows por pasta (usuário atual)
SELECT 
    f.name as folder_name,
    f.id as folder_id,
    COUNT(fl.id) as flow_count
FROM public.folders f
LEFT JOIN public.flows fl ON f.id = fl.folder_id AND fl.user_id = f.user_id
WHERE f.user_id = auth.uid()
GROUP BY f.id, f.name
ORDER BY flow_count DESC;

-- 5. Ver flows do usuário sem pasta (na raiz)
SELECT 
    id,
    title,
    created_at,
    is_public
FROM public.flows 
WHERE folder_id IS NULL 
AND user_id = auth.uid()
ORDER BY created_at DESC;

-- 6. Ver todos os flows do usuário organizados por pasta
SELECT 
    COALESCE(f.name, 'Raiz') as folder_name,
    fl.title as flow_title,
    fl.created_at,
    fl.is_public
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
WHERE fl.user_id = auth.uid()
ORDER BY f.name NULLS FIRST, fl.title;

-- ===============================================
-- OPERAÇÕES DE ADMINISTRAÇÃO (usuário atual)
-- ===============================================

-- 7. Criar uma nova pasta na raiz
INSERT INTO public.folders (name, parent_id, user_id)
VALUES ('Nova Pasta', NULL, auth.uid());

-- 8. Criar subpasta
INSERT INTO public.folders (name, parent_id, user_id)
VALUES ('Subpasta', 'PARENT_FOLDER_ID', auth.uid());

-- 9. Mover todos os flows de uma pasta para outra
UPDATE public.flows 
SET folder_id = 'NOVA_PASTA_ID'
WHERE folder_id = 'PASTA_ORIGEM_ID'
AND user_id = auth.uid();

-- 10. Mover flows da raiz para uma pasta específica
UPDATE public.flows 
SET folder_id = 'PASTA_DESTINO_ID'
WHERE folder_id IS NULL
AND user_id = auth.uid();

-- 11. Reorganizar hierarquia - mover pasta para outro pai
UPDATE public.folders 
SET parent_id = 'NOVO_PAI_ID', updated_at = NOW()
WHERE id = 'PASTA_A_MOVER_ID'
AND user_id = auth.uid();

-- 12. Renomear pasta
UPDATE public.folders 
SET name = 'Novo Nome', updated_at = NOW()
WHERE id = 'PASTA_ID'
AND user_id = auth.uid();

-- 13. Deletar pasta vazia (sem flows e sem subpastas)
DELETE FROM public.folders 
WHERE id = 'PASTA_ID' 
AND user_id = auth.uid()
AND NOT EXISTS (SELECT 1 FROM public.flows WHERE folder_id = 'PASTA_ID')
AND NOT EXISTS (SELECT 1 FROM public.folders WHERE parent_id = 'PASTA_ID');

-- ===============================================
-- CONSULTAS DE DIAGNÓSTICO POR USUÁRIO
-- ===============================================

-- 14. Verificar integridade da hierarquia do usuário
WITH RECURSIVE hierarchy_check AS (
    SELECT id, name, parent_id, user_id, ARRAY[id] as path, 0 as depth
    FROM public.folders 
    WHERE parent_id IS NULL AND user_id = auth.uid()
    
    UNION ALL
    
    SELECT f.id, f.name, f.parent_id, f.user_id, hc.path || f.id, hc.depth + 1
    FROM public.folders f
    JOIN hierarchy_check hc ON f.parent_id = hc.id
    WHERE NOT f.id = ANY(hc.path) -- Evitar loops
    AND hc.depth < 50 -- Limite de segurança
    AND f.user_id = auth.uid()
)
SELECT 
    name,
    depth,
    array_length(path, 1) as path_length,
    CASE WHEN depth > 10 THEN '⚠️ Muito profundo' ELSE '✅ OK' END as status
FROM hierarchy_check
ORDER BY depth DESC, name;

-- 15. Encontrar possíveis orphans do usuário
SELECT f.* 
FROM public.folders f
WHERE f.parent_id IS NOT NULL 
AND f.user_id = auth.uid()
AND NOT EXISTS (
    SELECT 1 FROM public.folders parent 
    WHERE parent.id = f.parent_id
    AND parent.user_id = f.user_id
);

-- 16. Estatísticas do sistema do usuário atual
SELECT 
    'Total de pastas' as metric,
    COUNT(*)::text as value
FROM public.folders WHERE user_id = auth.uid()
UNION ALL
SELECT 
    'Pastas raiz',
    COUNT(*)::text
FROM public.folders 
WHERE parent_id IS NULL AND user_id = auth.uid()
UNION ALL
SELECT 
    'Pastas com subpastas',
    COUNT(DISTINCT parent_id)::text
FROM public.folders 
WHERE parent_id IS NOT NULL AND user_id = auth.uid()
UNION ALL
SELECT 
    'Profundidade máxima',
    COALESCE(MAX(level)::text, '0')
FROM user_folder_hierarchy 
WHERE user_id = auth.uid()
UNION ALL
SELECT 
    'Total de flows',
    COUNT(*)::text
FROM public.flows WHERE user_id = auth.uid()
UNION ALL
SELECT 
    'Flows com pasta',
    COUNT(*)::text
FROM public.flows 
WHERE folder_id IS NOT NULL AND user_id = auth.uid()
UNION ALL
SELECT 
    'Flows na raiz',
    COUNT(*)::text
FROM public.flows 
WHERE folder_id IS NULL AND user_id = auth.uid();

-- ===============================================
-- QUERIES PARA API/FRONTEND
-- ===============================================

-- 17. Buscar estrutura completa para o frontend (usuário atual)
SELECT 
    json_build_object(
        'id', id::text,
        'name', name,
        'parentId', parent_id::text,
        'createdAt', created_at,
        'updatedAt', updated_at,
        'flowCount', flow_count
    ) as folder_data
FROM get_user_folders()
ORDER BY level, name;

-- 18. Buscar pastas com contagem de flows para dropdown
SELECT 
    f.id::text,
    f.name,
    f.parent_id::text,
    COUNT(fl.id) as flow_count,
    string_agg(fl.title, ', ' ORDER BY fl.title) as flow_titles
FROM public.folders f
LEFT JOIN public.flows fl ON f.id = fl.folder_id
WHERE f.user_id = auth.uid()
GROUP BY f.id, f.name, f.parent_id
ORDER BY f.name;

-- 19. Buscar flows de uma pasta específica
SELECT 
    fl.id::text,
    fl.title,
    fl.description,
    fl.created_at,
    fl.updated_at,
    fl.is_public,
    f.name as folder_name
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
WHERE fl.folder_id = 'FOLDER_ID_AQUI'
AND fl.user_id = auth.uid()
ORDER BY fl.title;

-- 20. Buscar breadcrumbs de uma pasta
WITH RECURSIVE breadcrumb_path AS (
    -- Pasta inicial
    SELECT id, name, parent_id, 0 as level
    FROM public.folders
    WHERE id = 'FOLDER_ID_AQUI' AND user_id = auth.uid()
    
    UNION ALL
    
    -- Pais recursivamente
    SELECT f.id, f.name, f.parent_id, bp.level + 1
    FROM public.folders f
    INNER JOIN breadcrumb_path bp ON f.id = bp.parent_id
    WHERE f.user_id = auth.uid()
)
SELECT 
    id::text,
    name,
    level
FROM breadcrumb_path
ORDER BY level DESC;

-- ===============================================
-- BACKUP E SINCRONIZAÇÃO
-- ===============================================

-- 21. Export completo da estrutura do usuário
SELECT 
    json_build_object(
        'folders', (
            SELECT json_agg(
                json_build_object(
                    'id', id::text,
                    'name', name,
                    'parentId', parent_id::text,
                    'createdAt', created_at,
                    'updatedAt', updated_at
                )
            )
            FROM public.folders 
            WHERE user_id = auth.uid()
        ),
        'flows', (
            SELECT json_agg(
                json_build_object(
                    'id', id::text,
                    'title', title,
                    'folderId', folder_id::text,
                    'isPublic', is_public,
                    'createdAt', created_at
                )
            )
            FROM public.flows 
            WHERE user_id = auth.uid()
        )
    ) as backup_data;

-- ===============================================
-- FUNÇÕES AUXILIARES PARA FRONTEND
-- ===============================================

-- 22. Função para mover flow para pasta
CREATE OR REPLACE FUNCTION move_flow_to_folder(
    flow_id_param UUID,
    folder_id_param UUID DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result json;
BEGIN
    -- Verificar se o flow pertence ao usuário
    IF NOT EXISTS (
        SELECT 1 FROM public.flows 
        WHERE id = flow_id_param AND user_id = auth.uid()
    ) THEN
        RETURN json_build_object('success', false, 'error', 'Flow não encontrado');
    END IF;
    
    -- Se folder_id não é null, verificar se a pasta pertence ao usuário
    IF folder_id_param IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.folders 
        WHERE id = folder_id_param AND user_id = auth.uid()
    ) THEN
        RETURN json_build_object('success', false, 'error', 'Pasta não encontrada');
    END IF;
    
    -- Atualizar o flow
    UPDATE public.flows 
    SET folder_id = folder_id_param
    WHERE id = flow_id_param AND user_id = auth.uid();
    
    RETURN json_build_object('success', true, 'message', 'Flow movido com sucesso');
END;
$$;

-- 23. Função para criar pasta
CREATE OR REPLACE FUNCTION create_folder(
    folder_name VARCHAR(255),
    parent_folder_id UUID DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    new_folder_id UUID;
    result json;
BEGIN
    -- Validar nome
    IF folder_name IS NULL OR LENGTH(TRIM(folder_name)) = 0 THEN
        RETURN json_build_object('success', false, 'error', 'Nome da pasta é obrigatório');
    END IF;
    
    -- Verificar se já existe pasta com mesmo nome no mesmo local
    IF EXISTS (
        SELECT 1 FROM public.folders 
        WHERE name = TRIM(folder_name) 
        AND parent_id IS NOT DISTINCT FROM parent_folder_id
        AND user_id = auth.uid()
    ) THEN
        RETURN json_build_object('success', false, 'error', 'Já existe uma pasta com este nome neste local');
    END IF;
    
    -- Se parent_id não é null, verificar se existe e pertence ao usuário
    IF parent_folder_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.folders 
        WHERE id = parent_folder_id AND user_id = auth.uid()
    ) THEN
        RETURN json_build_object('success', false, 'error', 'Pasta pai não encontrada');
    END IF;
    
    -- Criar a pasta
    INSERT INTO public.folders (name, parent_id, user_id)
    VALUES (TRIM(folder_name), parent_folder_id, auth.uid())
    RETURNING id INTO new_folder_id;
    
    RETURN json_build_object(
        'success', true, 
        'folderId', new_folder_id::text,
        'message', 'Pasta criada com sucesso'
    );
END;
$$;

-- ===============================================
-- EXEMPLOS DE USO DAS FUNÇÕES
-- ===============================================

-- Mover flow para pasta:
-- SELECT move_flow_to_folder('flow-uuid-aqui', 'folder-uuid-aqui');

-- Mover flow para raiz:
-- SELECT move_flow_to_folder('flow-uuid-aqui', NULL);

-- Criar pasta na raiz:
-- SELECT create_folder('Nova Pasta');

-- Criar subpasta:
-- SELECT create_folder('Subpasta', 'parent-folder-uuid');

-- ===============================================
-- NOTAS IMPORTANTES:
-- ===============================================
-- 1. Todas as queries respeitam o isolamento por usuário via RLS
-- 2. auth.uid() retorna o ID do usuário autenticado
-- 3. Sempre verificar se o usuário está autenticado antes de usar
-- 4. As funções incluem validações de segurança
-- 5. Usar transações para operações críticas
-- ===============================================
