-- ✅ TESTES DE VERIFICAÇÃO DO SISTEMA DE FOLDERS
-- Execute essas queries para confirmar que tudo está funcionando

-- ===============================================
-- 1. TESTE BÁSICO: Criar uma pasta de teste
-- ===============================================
SELECT create_folder('Pasta Teste') as resultado_criacao;

-- ===============================================
-- 2. VERIFICAR SE A PASTA FOI CRIADA
-- ===============================================
SELECT * FROM get_user_folders() as pastas_usuario;

-- ===============================================  
-- 3. TESTE: Criar uma subpasta
-- ===============================================
SELECT create_folder(
    'Subpasta Teste', 
    (SELECT id FROM public.folders WHERE name = 'Pasta Teste' AND user_id = auth.uid() LIMIT 1)
) as resultado_subpasta;

-- ===============================================
-- 4. VERIFICAR HIERARQUIA COMPLETA
-- ===============================================
SELECT 
    id::text,
    name,
    parent_id::text, 
    path,
    level,
    flow_count
FROM get_user_folders() 
ORDER BY level, name;

-- ===============================================
-- 5. TESTE DE INTEGRIDADE: Tentar criar pasta com nome duplicado
-- ===============================================
SELECT create_folder('Pasta Teste') as teste_duplicado;

-- ===============================================
-- 6. VERIFICAR POLÍTICAS RLS FUNCIONANDO
-- ===============================================
SELECT 
    tablename,
    policyname,
    cmd,
    permissive
FROM pg_policies 
WHERE tablename = 'folders'
ORDER BY policyname;

-- ===============================================
-- 7. VERIFICAR ÍNDICES CRIADOS
-- ===============================================
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'folders'
ORDER BY indexname;

-- ===============================================
-- 8. VERIFICAR TRIGGERS ATIVOS
-- ===============================================
SELECT 
    trigger_name,
    event_manipulation,
    action_timing,
    action_statement
FROM information_schema.triggers 
WHERE event_object_table = 'folders'
ORDER BY trigger_name;

-- ===============================================
-- 9. TESTE DE UPDATED_AT AUTOMÁTICO
-- ===============================================
-- Atualizar uma pasta e verificar se updated_at mudou
UPDATE public.folders 
SET name = 'Pasta Teste Atualizada'
WHERE name = 'Pasta Teste' AND user_id = auth.uid();

-- Verificar se updated_at foi atualizado
SELECT 
    name,
    created_at,
    updated_at,
    (updated_at > created_at) as updated_at_funcionando
FROM public.folders 
WHERE name = 'Pasta Teste Atualizada' AND user_id = auth.uid();

-- ===============================================
-- 10. VERIFICAR ESTRUTURA DA TABELA FLOWS
-- ===============================================
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'flows' 
AND column_name IN ('id', 'title', 'user_id', 'folder_id')
ORDER BY ordinal_position;

-- ===============================================
-- 11. TESTE COMPLETO DE FUNCIONALIDADES
-- ===============================================
-- Criar estrutura de teste completa
DO $$
DECLARE
    pasta_projetos_id UUID;
    pasta_tjsp_id UUID;
    pasta_arquivados_id UUID;
BEGIN
    -- Criar pastas principais
    INSERT INTO public.folders (name, parent_id, user_id)
    VALUES ('Projetos', NULL, auth.uid())
    RETURNING id INTO pasta_projetos_id;
    
    INSERT INTO public.folders (name, parent_id, user_id)
    VALUES ('Arquivados', NULL, auth.uid())
    RETURNING id INTO pasta_arquivados_id;
    
    -- Criar subpasta
    INSERT INTO public.folders (name, parent_id, user_id)
    VALUES ('TJSP', pasta_projetos_id, auth.uid())
    RETURNING id INTO pasta_tjsp_id;
    
    RAISE NOTICE 'Estrutura de teste criada com sucesso!';
    RAISE NOTICE 'Pasta Projetos ID: %', pasta_projetos_id;
    RAISE NOTICE 'Pasta TJSP ID: %', pasta_tjsp_id;
    RAISE NOTICE 'Pasta Arquivados ID: %', pasta_arquivados_id;
END
$$;

-- ===============================================
-- 12. RESULTADO FINAL: Estrutura completa criada
-- ===============================================
SELECT 
    'TESTE COMPLETO' as status,
    level,
    path,
    name,
    flow_count,
    created_at
FROM get_user_folders()
ORDER BY level, path;

-- ===============================================
-- 13. LIMPEZA (descomente se quiser limpar os testes)
-- ===============================================
-- DELETE FROM public.folders WHERE user_id = auth.uid();

-- ===============================================
-- RESULTADOS ESPERADOS:
-- ===============================================
-- ✅ Pasta de teste criada com sucesso
-- ✅ Subpasta criada corretamente  
-- ✅ Erro ao criar pasta duplicada
-- ✅ Políticas RLS ativas (4 políticas)
-- ✅ Índices criados (6 índices)
-- ✅ Triggers funcionando (2 triggers)
-- ✅ updated_at automático funcionando
-- ✅ Coluna folder_id na tabela flows
-- ✅ Estrutura hierárquica completa
-- ===============================================
