-- ✅ TESTE CORRIGIDO PARA INSERÇÃO DE FLOW
-- Corrige o problema do campo ID obrigatório

-- ===============================================
-- 1. INSERIR FLOW DE TESTE COM ID GERADO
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
VALUES (
    gen_random_uuid(),  -- Gerar ID único
    'Flow de Teste', 
    '[]'::jsonb, 
    '[]'::jsonb, 
    false, 
    NOW(), 
    NOW()
)
ON CONFLICT (id) DO NOTHING;

-- ===============================================
-- 2. VERIFICAR SE O FLOW FOI CRIADO
-- ===============================================
SELECT 
    id::text,
    title,
    folder_id::text,
    is_public,
    created_at
FROM public.flows 
WHERE title = 'Flow de Teste';

-- ===============================================
-- 3. MOVER O FLOW PARA UMA PASTA
-- ===============================================
SELECT move_flow_to_folder(
    (SELECT id FROM public.flows WHERE title = 'Flow de Teste' LIMIT 1),
    (SELECT id FROM public.folders WHERE name = 'TJSP' LIMIT 1)
) as resultado_mover;

-- ===============================================
-- 4. VERIFICAR SE O FLOW FOI MOVIDO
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
-- 5. VERIFICAR CONTAGEM ATUALIZADA DE FLOWS POR PASTA
-- ===============================================
SELECT 
    name as pasta,
    flow_count
FROM get_all_folders()
WHERE flow_count > 0
ORDER BY flow_count DESC;

-- ===============================================
-- 6. TESTE ADICIONAL: Mover flow para raiz (folder_id = NULL)
-- ===============================================
SELECT move_flow_to_folder(
    (SELECT id FROM public.flows WHERE title = 'Flow de Teste' LIMIT 1),
    NULL  -- Mover para raiz
) as resultado_mover_raiz;

-- ===============================================
-- 7. VERIFICAR FLOW NA RAIZ
-- ===============================================
SELECT 
    fl.title,
    CASE 
        WHEN fl.folder_id IS NULL THEN 'Raiz'
        ELSE f.name
    END as localizacao
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
WHERE fl.title = 'Flow de Teste';

-- ===============================================
-- 8. CRIAR MAIS UM FLOW PARA TESTE COMPLETO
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
VALUES (
    gen_random_uuid(),
    'Segundo Flow de Teste', 
    '[{"id":"node1","type":"custom","position":{"x":100,"y":100},"data":{"label":"Teste"}}]'::jsonb, 
    '[]'::jsonb, 
    true,  -- Este será público
    NOW(), 
    NOW()
)
ON CONFLICT (id) DO NOTHING;

-- ===============================================
-- 9. DISTRIBUIR FLOWS EM DIFERENTES PASTAS
-- ===============================================
-- Mover segundo flow para pasta Processos Cíveis
SELECT move_flow_to_folder(
    (SELECT id FROM public.flows WHERE title = 'Segundo Flow de Teste' LIMIT 1),
    (SELECT id FROM public.folders WHERE name = 'Processos Cíveis' LIMIT 1)
) as resultado_segundo_flow;

-- ===============================================
-- 10. RESULTADO FINAL: Ver distribuição completa
-- ===============================================
SELECT 
    COALESCE(f.name, 'Raiz') as pasta,
    COUNT(fl.id) as quantidade_flows,
    string_agg(fl.title, ', ') as flows_na_pasta
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
GROUP BY f.id, f.name
ORDER BY quantidade_flows DESC;

-- ===============================================
-- 11. ESTRUTURA VISUAL COMPLETA COM FLOWS
-- ===============================================
SELECT 
    CASE 
        WHEN level = 0 THEN '📁 ' || name
        WHEN level = 1 THEN '  ├── 📁 ' || name
        WHEN level = 2 THEN '    ├── 📁 ' || name
        ELSE REPEAT('  ', level) || '├── 📁 ' || name
    END as estrutura_visual,
    flow_count || ' flows' as conteudo
FROM get_all_folders()
ORDER BY path;

-- ===============================================
-- LIMPEZA DOS TESTES (descomente se quiser limpar)
-- ===============================================
-- DELETE FROM public.flows WHERE title LIKE '%Teste%';

-- ===============================================
-- RESULTADO ESPERADO:
-- ===============================================
-- ✅ Flow de Teste criado com sucesso
-- ✅ Flow movido para pasta TJSP
-- ✅ Flow movido de volta para raiz
-- ✅ Segundo flow criado e movido para Processos Cíveis  
-- ✅ Contagem de flows por pasta atualizada corretamente
-- ✅ Estrutura visual mostrando distribuição
-- ===============================================
