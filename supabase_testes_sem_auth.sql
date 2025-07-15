-- ✅ TESTES PARA SISTEMA SEM AUTENTICAÇÃO
-- Execute após rodar supabase_folders_sem_auth.sql

-- ===============================================
-- 1. VERIFICAR ESTRUTURA INICIAL CRIADA
-- ===============================================
SELECT * FROM get_all_folders() ORDER BY level, name;

-- ===============================================
-- 2. TESTE: Criar nova pasta
-- ===============================================
SELECT create_folder('Minha Pasta Teste') as resultado;

-- ===============================================
-- 3. TESTE: Criar subpasta
-- ===============================================
SELECT create_folder(
    'Subpasta Teste', 
    (SELECT id FROM public.folders WHERE name = 'Minha Pasta Teste' LIMIT 1)
) as resultado;

-- ===============================================
-- 4. VERIFICAR ESTRUTURA ATUALIZADA
-- ===============================================
SELECT 
    level,
    path,
    name,
    flow_count,
    id::text
FROM get_all_folders() 
ORDER BY level, path;

-- ===============================================
-- 5. TESTE: Tentar criar pasta duplicada (deve dar erro)
-- ===============================================
SELECT create_folder('Minha Pasta Teste') as teste_duplicado;

-- ===============================================
-- 6. TESTE: Renomear pasta
-- ===============================================
UPDATE public.folders 
SET name = 'Pasta Renomeada' 
WHERE name = 'Minha Pasta Teste';

-- Verificar se updated_at foi atualizado
SELECT 
    name,
    created_at,
    updated_at,
    (updated_at > created_at) as updated_automaticamente
FROM public.folders 
WHERE name = 'Pasta Renomeada';

-- ===============================================
-- 7. TESTE: Simular flows em pastas
-- ===============================================
-- Primeiro, vamos ver se existe algum flow na tabela
SELECT COUNT(*) as total_flows FROM public.flows;

-- Se houver flows, vamos mover um para uma pasta de teste
-- (descomente se houver flows na tabela)
/*
UPDATE public.flows 
SET folder_id = (SELECT id FROM public.folders WHERE name = 'TJSP' LIMIT 1)
WHERE id = (SELECT id FROM public.flows LIMIT 1);
*/

-- ===============================================
-- 8. VERIFICAR CONTAGEM DE FLOWS POR PASTA
-- ===============================================
SELECT 
    f.name as pasta,
    COUNT(fl.id) as quantidade_flows
FROM public.folders f
LEFT JOIN public.flows fl ON f.id = fl.folder_id
GROUP BY f.id, f.name
ORDER BY quantidade_flows DESC;

-- ===============================================
-- 9. TESTE: Mover flow para pasta (simulado)
-- ===============================================
-- Criar um flow de teste para demonstrar
INSERT INTO public.flows (title, nodes, edges, is_public, created_at, updated_at)
VALUES 
    ('Flow de Teste', '[]'::jsonb, '[]'::jsonb, false, NOW(), NOW())
ON CONFLICT DO NOTHING;

-- Mover o flow para uma pasta
SELECT move_flow_to_folder(
    (SELECT id FROM public.flows WHERE title = 'Flow de Teste' LIMIT 1),
    (SELECT id FROM public.folders WHERE name = 'TJSP' LIMIT 1)
) as resultado_mover;

-- ===============================================
-- 10. VERIFICAR FLOW MOVIDO
-- ===============================================
SELECT 
    fl.title,
    f.name as pasta,
    fl.created_at
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
WHERE fl.title = 'Flow de Teste';

-- ===============================================
-- 11. TESTE: Estrutura hierárquica completa
-- ===============================================
SELECT 
    CASE 
        WHEN level = 0 THEN name
        WHEN level = 1 THEN '├── ' || name
        WHEN level = 2 THEN '│   ├── ' || name
        ELSE REPEAT('│   ', level-1) || '├── ' || name
    END as estrutura_visual,
    flow_count,
    id::text
FROM get_all_folders()
ORDER BY path;

-- ===============================================
-- 12. TESTE: Tentar deletar pasta vazia
-- ===============================================
SELECT delete_folder(
    (SELECT id FROM public.folders WHERE name = 'Subpasta Teste' LIMIT 1)
) as resultado_delete;

-- ===============================================
-- 13. TESTE: Tentar deletar pasta com conteúdo (deve falhar)
-- ===============================================
SELECT delete_folder(
    (SELECT id FROM public.folders WHERE name = 'TJSP' LIMIT 1)
) as deve_falhar;

-- ===============================================
-- 14. VERIFICAR ÍNDICES CRIADOS
-- ===============================================
SELECT 
    indexname,
    indexdef
FROM pg_indexes 
WHERE tablename = 'folders'
ORDER BY indexname;

-- ===============================================
-- 15. RESULTADO FINAL: Estatísticas do sistema
-- ===============================================
SELECT 
    'ESTATÍSTICAS FINAIS' as resumo,
    (SELECT COUNT(*) FROM public.folders) as total_pastas,
    (SELECT COUNT(*) FROM public.folders WHERE parent_id IS NULL) as pastas_raiz,
    (SELECT MAX(level) FROM get_all_folders()) as profundidade_maxima,
    (SELECT COUNT(*) FROM public.flows WHERE folder_id IS NOT NULL) as flows_organizados,
    (SELECT COUNT(*) FROM public.flows WHERE folder_id IS NULL) as flows_na_raiz;

-- ===============================================
-- RESULTADOS ESPERADOS:
-- ===============================================
-- ✅ Estrutura inicial: Projetos, Arquivados + subpastas
-- ✅ Nova pasta criada: "Minha Pasta Teste" 
-- ✅ Subpasta criada: "Subpasta Teste"
-- ✅ Erro ao criar pasta duplicada
-- ✅ updated_at funcionando automaticamente
-- ✅ Flow movido para pasta TJSP
-- ✅ Pasta vazia deletada com sucesso
-- ✅ Erro ao deletar pasta com conteúdo
-- ✅ Índices criados e funcionando
-- ✅ Sistema completo funcionando sem auth
-- ===============================================

-- ===============================================
-- LIMPEZA (descomente se quiser limpar testes)
-- ===============================================
-- DELETE FROM public.flows WHERE title = 'Flow de Teste';
-- DELETE FROM public.folders WHERE name LIKE '%Teste%';
