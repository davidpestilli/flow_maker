-- ✅ TESTE CORRIGIDO COM CAST EXPLÍCITO PARA UUID
-- Corrige o problema de tipos na função move_flow_to_folder

-- ===============================================
-- 1. VERIFICAR SE AS FUNÇÕES EXISTEM
-- ===============================================
SELECT 
    routine_name,
    routine_type,
    data_type
FROM information_schema.routines 
WHERE routine_name LIKE '%folder%'
ORDER BY routine_name;

-- ===============================================
-- 2. VERIFICAR FLOWS EXISTENTES
-- ===============================================
SELECT 
    id::text as flow_id,
    title,
    folder_id::text as current_folder_id
FROM public.flows 
WHERE title LIKE '%Teste%';

-- ===============================================
-- 3. VERIFICAR PASTAS EXISTENTES
-- ===============================================
SELECT 
    id::text as folder_id,
    name,
    parent_id::text
FROM public.folders
ORDER BY name;

-- ===============================================
-- 4. MOVER FLOW COM CAST EXPLÍCITO
-- ===============================================
SELECT move_flow_to_folder(
    (SELECT id FROM public.flows WHERE title = 'Flow de Teste' LIMIT 1)::UUID,
    (SELECT id FROM public.folders WHERE name = 'TJSP' LIMIT 1)::UUID
) as resultado_mover;

-- ===============================================
-- 5. VERIFICAR SE O FLOW FOI MOVIDO
-- ===============================================
SELECT 
    fl.id::text as flow_id,
    fl.title as flow_title,
    f.name as pasta_nome,
    f.id::text as pasta_id
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
WHERE fl.title = 'Flow de Teste';

-- ===============================================
-- 6. TESTE ALTERNATIVO: Usar variáveis
-- ===============================================
DO $$
DECLARE
    flow_uuid UUID;
    folder_uuid UUID;
    resultado json;
BEGIN
    -- Buscar IDs
    SELECT id INTO flow_uuid FROM public.flows WHERE title = 'Flow de Teste' LIMIT 1;
    SELECT id INTO folder_uuid FROM public.folders WHERE name = 'TJSP' LIMIT 1;
    
    -- Verificar se encontrou ambos
    IF flow_uuid IS NULL THEN
        RAISE NOTICE 'Flow não encontrado';
        RETURN;
    END IF;
    
    IF folder_uuid IS NULL THEN
        RAISE NOTICE 'Pasta TJSP não encontrada';
        RETURN;
    END IF;
    
    -- Executar função
    SELECT move_flow_to_folder(flow_uuid, folder_uuid) INTO resultado;
    
    RAISE NOTICE 'Resultado: %', resultado;
END $$;

-- ===============================================
-- 7. TESTE: Mover flow para raiz (NULL)
-- ===============================================
SELECT move_flow_to_folder(
    (SELECT id FROM public.flows WHERE title = 'Flow de Teste' LIMIT 1)::UUID,
    NULL
) as resultado_mover_raiz;

-- ===============================================
-- 8. TESTE DIRETO COM UPDATE (alternativa)
-- ===============================================
-- Se a função ainda não funcionar, podemos usar UPDATE direto
UPDATE public.flows 
SET folder_id = (SELECT id FROM public.folders WHERE name = 'Processos Cíveis' LIMIT 1)
WHERE title = 'Flow de Teste';

-- Verificar resultado do UPDATE
SELECT 
    fl.title,
    f.name as nova_pasta
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
WHERE fl.title = 'Flow de Teste';

-- ===============================================
-- 9. CRIAR MAIS FLOWS PARA TESTE COMPLETO
-- ===============================================
INSERT INTO public.flows (
    id,
    title, 
    nodes, 
    edges, 
    is_public, 
    created_at, 
    updated_at
)
VALUES 
    (gen_random_uuid(), 'Flow TJSP 1', '[]'::jsonb, '[]'::jsonb, false, NOW(), NOW()),
    (gen_random_uuid(), 'Flow TJSP 2', '[]'::jsonb, '[]'::jsonb, true, NOW(), NOW()),
    (gen_random_uuid(), 'Flow Arquivado', '[]'::jsonb, '[]'::jsonb, false, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- ===============================================
-- 10. DISTRIBUIR FLOWS USANDO UPDATE (método alternativo)
-- ===============================================
-- Mover flows para TJSP
UPDATE public.flows 
SET folder_id = (SELECT id FROM public.folders WHERE name = 'TJSP' LIMIT 1)
WHERE title IN ('Flow TJSP 1', 'Flow TJSP 2');

-- Mover flow para Arquivados
UPDATE public.flows 
SET folder_id = (SELECT id FROM public.folders WHERE name = 'Arquivados' LIMIT 1)
WHERE title = 'Flow Arquivado';

-- ===============================================
-- 11. VERIFICAR DISTRIBUIÇÃO FINAL
-- ===============================================
SELECT 
    COALESCE(f.name, 'Raiz') as pasta,
    COUNT(fl.id) as quantidade_flows,
    array_agg(fl.title) as flows_na_pasta
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
GROUP BY f.id, f.name
ORDER BY quantidade_flows DESC;

-- ===============================================
-- 12. TESTAR FUNÇÃO create_folder
-- ===============================================
SELECT create_folder('Pasta Teste Função') as teste_create;

-- ===============================================
-- 13. TESTAR FUNÇÃO delete_folder
-- ===============================================
SELECT delete_folder(
    (SELECT id FROM public.folders WHERE name = 'Pasta Teste Função' LIMIT 1)::UUID
) as teste_delete;

-- ===============================================
-- 14. ESTRUTURA FINAL COM CONTAGEM
-- ===============================================
SELECT 
    level,
    REPEAT('  ', level) || '📁 ' || name as estrutura_visual,
    flow_count || ' flows' as conteudo,
    id::text
FROM get_all_folders()
ORDER BY path;

-- ===============================================
-- SOLUÇÕES ALTERNATIVAS SE A FUNÇÃO NÃO FUNCIONAR:
-- ===============================================

-- Opção 1: Recriar a função com tipos explícitos
/*
CREATE OR REPLACE FUNCTION move_flow_to_folder(
    flow_id_param UUID,
    folder_id_param UUID DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE public.flows 
    SET folder_id = folder_id_param
    WHERE id = flow_id_param;
    
    RETURN json_build_object('success', true, 'message', 'Flow movido com sucesso');
END;
$$;
*/

-- Opção 2: Usar UPDATE direto (sempre funciona)
-- UPDATE public.flows SET folder_id = 'PASTA_ID' WHERE id = 'FLOW_ID';

-- ===============================================
-- LIMPEZA (descomente se quiser limpar)
-- ===============================================
-- DELETE FROM public.flows WHERE title LIKE '%Teste%' OR title LIKE '%TJSP%' OR title LIKE '%Arquivado%';
