-- ✅ TESTE SIMPLIFICADO USANDO UPDATE DIRETO
-- Método garantido que sempre funciona

-- ===============================================
-- 1. CRIAR FLOWS DE TESTE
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
    (gen_random_uuid(), 'Flow Teste 1', '[]'::jsonb, '[]'::jsonb, false, NOW(), NOW()),
    (gen_random_uuid(), 'Flow Teste 2', '[]'::jsonb, '[]'::jsonb, true, NOW(), NOW()),
    (gen_random_uuid(), 'Flow Teste 3', '[]'::jsonb, '[]'::jsonb, false, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- ===============================================
-- 2. VERIFICAR FLOWS CRIADOS
-- ===============================================
SELECT 
    id::text,
    title,
    is_public,
    folder_id
FROM public.flows 
WHERE title LIKE 'Flow Teste%'
ORDER BY title;

-- ===============================================
-- 3. VERIFICAR PASTAS DISPONÍVEIS
-- ===============================================
SELECT 
    id::text,
    name,
    parent_id::text
FROM public.folders
ORDER BY name;

-- ===============================================
-- 4. MOVER FLOWS USANDO UPDATE (método direto)
-- ===============================================

-- Mover Flow Teste 1 para pasta TJSP
UPDATE public.flows 
SET folder_id = (SELECT id FROM public.folders WHERE name = 'TJSP' LIMIT 1)
WHERE title = 'Flow Teste 1';

-- Mover Flow Teste 2 para pasta Processos Cíveis
UPDATE public.flows 
SET folder_id = (SELECT id FROM public.folders WHERE name = 'Processos Cíveis' LIMIT 1)
WHERE title = 'Flow Teste 2';

-- Flow Teste 3 fica na raiz (folder_id = NULL)

-- ===============================================
-- 5. VERIFICAR RESULTADO DAS MOVIMENTAÇÕES
-- ===============================================
SELECT 
    fl.title,
    COALESCE(f.name, 'Raiz') as pasta,
    fl.is_public
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
WHERE fl.title LIKE 'Flow Teste%'
ORDER BY fl.title;

-- ===============================================
-- 6. TESTAR MOVIMENTAÇÃO: Mover flow de volta para raiz
-- ===============================================
UPDATE public.flows 
SET folder_id = NULL
WHERE title = 'Flow Teste 1';

-- Verificar mudança
SELECT 
    title,
    CASE WHEN folder_id IS NULL THEN 'Raiz' ELSE 'Em pasta' END as localizacao
FROM public.flows 
WHERE title = 'Flow Teste 1';

-- ===============================================
-- 7. DISTRIBUIR FLOWS EM TODAS AS PASTAS
-- ===============================================

-- Criar mais flows para popular todas as pastas
INSERT INTO public.flows (
    id, title, nodes, edges, is_public, created_at, updated_at
)
VALUES 
    (gen_random_uuid(), 'Projeto A', '[]'::jsonb, '[]'::jsonb, false, NOW(), NOW()),
    (gen_random_uuid(), 'Projeto B', '[]'::jsonb, '[]'::jsonb, true, NOW(), NOW()),
    (gen_random_uuid(), 'Fluxo Antigo 1', '[]'::jsonb, '[]'::jsonb, false, NOW(), NOW()),
    (gen_random_uuid(), 'Fluxo Antigo 2', '[]'::jsonb, '[]'::jsonb, false, NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- Distribuir flows
UPDATE public.flows SET folder_id = (SELECT id FROM public.folders WHERE name = 'Projetos' LIMIT 1) WHERE title = 'Projeto A';
UPDATE public.flows SET folder_id = (SELECT id FROM public.folders WHERE name = 'Projetos' LIMIT 1) WHERE title = 'Projeto B';
UPDATE public.flows SET folder_id = (SELECT id FROM public.folders WHERE name = 'Fluxos Antigos' LIMIT 1) WHERE title = 'Fluxo Antigo 1';
UPDATE public.flows SET folder_id = (SELECT id FROM public.folders WHERE name = 'Fluxos Antigos' LIMIT 1) WHERE title = 'Fluxo Antigo 2';

-- ===============================================
-- 8. RESULTADO FINAL: Ver estrutura completa
-- ===============================================
SELECT 
    COALESCE(f.name, 'Raiz') as pasta,
    COUNT(fl.id) as total_flows,
    array_agg(fl.title ORDER BY fl.title) as flows
FROM public.flows fl
LEFT JOIN public.folders f ON fl.folder_id = f.id
GROUP BY f.id, f.name
ORDER BY total_flows DESC;

-- ===============================================
-- 9. ESTRUTURA HIERÁRQUICA VISUAL
-- ===============================================
SELECT 
    CASE 
        WHEN level = 0 THEN '📁 ' || name || ' (' || flow_count || ' flows)'
        WHEN level = 1 THEN '  ├── 📁 ' || name || ' (' || flow_count || ' flows)'
        WHEN level = 2 THEN '    ├── 📁 ' || name || ' (' || flow_count || ' flows)'
        ELSE REPEAT('  ', level) || '├── 📁 ' || name || ' (' || flow_count || ' flows)'
    END as estrutura_completa
FROM get_all_folders()
ORDER BY path;

-- ===============================================
-- 10. ESTATÍSTICAS FINAIS
-- ===============================================
SELECT 
    'ESTATÍSTICAS DO SISTEMA' as titulo,
    (SELECT COUNT(*) FROM public.folders) as total_pastas,
    (SELECT COUNT(*) FROM public.flows) as total_flows,
    (SELECT COUNT(*) FROM public.flows WHERE folder_id IS NOT NULL) as flows_organizados,
    (SELECT COUNT(*) FROM public.flows WHERE folder_id IS NULL) as flows_na_raiz,
    (SELECT MAX(level) FROM get_all_folders()) as profundidade_maxima;

-- ===============================================
-- 11. TESTE DE FUNÇÕES (se funcionarem)
-- ===============================================

-- Tentar criar pasta via função
SELECT create_folder('Teste Via Função') as resultado_funcao;

-- Verificar se foi criada
SELECT name FROM public.folders WHERE name = 'Teste Via Função';

-- ===============================================
-- LIMPEZA COMPLETA (descomente para limpar tudo)
-- ===============================================
-- DELETE FROM public.flows WHERE title LIKE '%Teste%' OR title LIKE 'Projeto%' OR title LIKE 'Fluxo Antigo%';
-- DELETE FROM public.folders WHERE name = 'Teste Via Função';

-- ===============================================
-- RESULTADO ESPERADO:
-- ===============================================
-- ✅ Flows criados e distribuídos entre pastas
-- ✅ Movimentação entre pastas funcionando
-- ✅ Contagem correta de flows por pasta
-- ✅ Estrutura visual hierárquica
-- ✅ Estatísticas do sistema
-- ✅ Sistema funcionando completamente com UPDATE direto
-- ===============================================
