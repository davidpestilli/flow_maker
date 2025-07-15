-- 🗂️ SISTEMA DE FOLDERS SEM AUTENTICAÇÃO - VERSÃO CORRIGIDA
-- Limpa completamente a versão anterior antes de criar a nova

-- ===============================================
-- 1. LIMPEZA COMPLETA DA VERSÃO ANTERIOR
-- ===============================================

-- Remover triggers que dependem da coluna folder_id
DROP TRIGGER IF EXISTS validate_folder_ownership_trigger ON public.flows;

-- Remover funções que podem estar em conflito
DROP FUNCTION IF EXISTS validate_folder_ownership() CASCADE;
DROP FUNCTION IF EXISTS check_folder_hierarchy() CASCADE;
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS get_user_folders(UUID) CASCADE;
DROP FUNCTION IF EXISTS create_folder(VARCHAR, UUID) CASCADE;
DROP FUNCTION IF EXISTS move_flow_to_folder(UUID, UUID) CASCADE;

-- Remover políticas RLS se existirem
DROP POLICY IF EXISTS "Users can view their own folders" ON public.folders;
DROP POLICY IF EXISTS "Users can create their own folders" ON public.folders;
DROP POLICY IF EXISTS "Users can update their own folders" ON public.folders;
DROP POLICY IF EXISTS "Users can delete their own folders" ON public.folders;

-- Remover view se existir
DROP VIEW IF EXISTS user_folder_hierarchy CASCADE;

-- Remover coluna folder_id com CASCADE para limpar dependências
ALTER TABLE public.flows DROP COLUMN IF EXISTS folder_id CASCADE;

-- Remover tabela folders completamente
DROP TABLE IF EXISTS public.folders CASCADE;

-- ===============================================
-- 2. CRIAR TABELA DE FOLDERS LIMPA (SEM AUTH)
-- ===============================================
CREATE TABLE public.folders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES public.folders(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT folders_name_length CHECK (char_length(name) >= 1 AND char_length(name) <= 255),
    CONSTRAINT folders_no_self_reference CHECK (id != parent_id)
);

-- ===============================================
-- 3. ADICIONAR COLUNA folder_id LIMPA NA TABELA flows
-- ===============================================
ALTER TABLE public.flows 
ADD COLUMN folder_id UUID REFERENCES public.folders(id) ON DELETE SET NULL;

-- ===============================================
-- 4. CRIAR ÍNDICES PARA PERFORMANCE
-- ===============================================
CREATE INDEX idx_folders_parent_id ON public.folders(parent_id);
CREATE INDEX idx_folders_name ON public.folders(name);
CREATE INDEX idx_folders_created_at ON public.folders(created_at);
CREATE INDEX idx_flows_folder_id ON public.flows(folder_id);

-- ===============================================
-- 5. FUNÇÃO PARA ATUALIZAR updated_at AUTOMATICAMENTE
-- ===============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para folders
CREATE TRIGGER update_folders_updated_at
    BEFORE UPDATE ON public.folders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ===============================================
-- 6. FUNÇÃO PARA PREVENIR LOOPS INFINITOS
-- ===============================================
CREATE OR REPLACE FUNCTION check_folder_hierarchy()
RETURNS TRIGGER AS $$
DECLARE
    current_parent_id UUID;
    depth_counter INTEGER := 0;
    max_depth INTEGER := 10;
BEGIN
    -- Se não há parent_id, está na raiz (OK)
    IF NEW.parent_id IS NULL THEN
        RETURN NEW;
    END IF;
    
    -- Verificar se está tentando ser pai de si mesmo
    IF NEW.id = NEW.parent_id THEN
        RAISE EXCEPTION 'Uma pasta não pode ser pai de si mesma';
    END IF;
    
    -- Verificar loops na hierarquia
    current_parent_id := NEW.parent_id;
    
    WHILE current_parent_id IS NOT NULL AND depth_counter < max_depth LOOP
        -- Se encontramos uma referência circular
        IF current_parent_id = NEW.id THEN
            RAISE EXCEPTION 'Detectado loop na hierarquia de pastas';
        END IF;
        
        -- Buscar o próximo pai na cadeia
        SELECT parent_id INTO current_parent_id 
        FROM public.folders 
        WHERE id = current_parent_id;
        
        depth_counter := depth_counter + 1;
    END LOOP;
    
    -- Se atingiu o máximo de profundidade
    IF depth_counter >= max_depth THEN
        RAISE EXCEPTION 'Hierarquia de pastas muito profunda (máximo % níveis)', max_depth;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para verificar hierarquia
CREATE TRIGGER check_folder_hierarchy_trigger
    BEFORE INSERT OR UPDATE ON public.folders
    FOR EACH ROW
    EXECUTE FUNCTION check_folder_hierarchy();

-- ===============================================
-- 7. FUNÇÃO PARA BUSCAR TODAS AS PASTAS
-- ===============================================
CREATE OR REPLACE FUNCTION get_all_folders()
RETURNS TABLE (
    id UUID,
    name VARCHAR(255),
    parent_id UUID,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    path TEXT,
    level INTEGER,
    flow_count BIGINT
) 
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE folder_tree AS (
        -- Pastas raiz
        SELECT 
            f.id,
            f.name,
            f.parent_id,
            f.created_at,
            f.updated_at,
            f.name::TEXT as path,
            0 as level
        FROM public.folders f
        WHERE f.parent_id IS NULL
        
        UNION ALL
        
        -- Pastas filhas
        SELECT 
            f.id,
            f.name,
            f.parent_id,
            f.created_at,
            f.updated_at,
            (ft.path || ' > ' || f.name)::TEXT as path,
            ft.level + 1 as level
        FROM public.folders f
        INNER JOIN folder_tree ft ON f.parent_id = ft.id
    ),
    folder_counts AS (
        SELECT 
            folder_id,
            COUNT(*) as count
        FROM public.flows
        WHERE folder_id IS NOT NULL
        GROUP BY folder_id
    )
    SELECT 
        ft.id,
        ft.name,
        ft.parent_id,
        ft.created_at,
        ft.updated_at,
        ft.path,
        ft.level,
        COALESCE(fc.count, 0) as flow_count
    FROM folder_tree ft
    LEFT JOIN folder_counts fc ON ft.id = fc.folder_id
    ORDER BY ft.path;
END;
$$;

-- ===============================================
-- 8. FUNÇÃO PARA CRIAR PASTA
-- ===============================================
CREATE OR REPLACE FUNCTION create_folder(
    folder_name VARCHAR(255),
    parent_folder_id UUID DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
AS $$
DECLARE
    new_folder_id UUID;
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
    ) THEN
        RETURN json_build_object('success', false, 'error', 'Já existe uma pasta com este nome neste local');
    END IF;
    
    -- Se parent_id não é null, verificar se existe
    IF parent_folder_id IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.folders WHERE id = parent_folder_id
    ) THEN
        RETURN json_build_object('success', false, 'error', 'Pasta pai não encontrada');
    END IF;
    
    -- Criar a pasta
    INSERT INTO public.folders (name, parent_id)
    VALUES (TRIM(folder_name), parent_folder_id)
    RETURNING id INTO new_folder_id;
    
    RETURN json_build_object(
        'success', true, 
        'folderId', new_folder_id::text,
        'message', 'Pasta criada com sucesso'
    );
END;
$$;

-- ===============================================
-- 9. FUNÇÃO PARA MOVER FLOW PARA PASTA
-- ===============================================
CREATE OR REPLACE FUNCTION move_flow_to_folder(
    flow_id_param UUID,
    folder_id_param UUID DEFAULT NULL
)
RETURNS json
LANGUAGE plpgsql
AS $$
BEGIN
    -- Verificar se o flow existe
    IF NOT EXISTS (SELECT 1 FROM public.flows WHERE id = flow_id_param) THEN
        RETURN json_build_object('success', false, 'error', 'Flow não encontrado');
    END IF;
    
    -- Se folder_id não é null, verificar se a pasta existe
    IF folder_id_param IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM public.folders WHERE id = folder_id_param
    ) THEN
        RETURN json_build_object('success', false, 'error', 'Pasta não encontrada');
    END IF;
    
    -- Atualizar o flow
    UPDATE public.flows 
    SET folder_id = folder_id_param
    WHERE id = flow_id_param;
    
    RETURN json_build_object('success', true, 'message', 'Flow movido com sucesso');
END;
$$;

-- ===============================================
-- 10. FUNÇÃO PARA DELETAR PASTA
-- ===============================================
CREATE OR REPLACE FUNCTION delete_folder(folder_id_param UUID)
RETURNS json
LANGUAGE plpgsql
AS $$
BEGIN
    -- Verificar se a pasta existe
    IF NOT EXISTS (SELECT 1 FROM public.folders WHERE id = folder_id_param) THEN
        RETURN json_build_object('success', false, 'error', 'Pasta não encontrada');
    END IF;
    
    -- Verificar se a pasta tem subpastas
    IF EXISTS (SELECT 1 FROM public.folders WHERE parent_id = folder_id_param) THEN
        RETURN json_build_object('success', false, 'error', 'Pasta contém subpastas');
    END IF;
    
    -- Verificar se a pasta tem flows
    IF EXISTS (SELECT 1 FROM public.flows WHERE folder_id = folder_id_param) THEN
        RETURN json_build_object('success', false, 'error', 'Pasta contém fluxogramas');
    END IF;
    
    -- Deletar a pasta
    DELETE FROM public.folders WHERE id = folder_id_param;
    
    RETURN json_build_object('success', true, 'message', 'Pasta deletada com sucesso');
END;
$$;

-- ===============================================
-- 11. FUNÇÃO PARA RENOMEAR PASTA
-- ===============================================
CREATE OR REPLACE FUNCTION rename_folder(
    folder_id_param UUID,
    new_name VARCHAR(255)
)
RETURNS json
LANGUAGE plpgsql
AS $$
BEGIN
    -- Validar nome
    IF new_name IS NULL OR LENGTH(TRIM(new_name)) = 0 THEN
        RETURN json_build_object('success', false, 'error', 'Nome da pasta é obrigatório');
    END IF;
    
    -- Verificar se a pasta existe
    IF NOT EXISTS (SELECT 1 FROM public.folders WHERE id = folder_id_param) THEN
        RETURN json_build_object('success', false, 'error', 'Pasta não encontrada');
    END IF;
    
    -- Verificar se já existe pasta com mesmo nome no mesmo local
    IF EXISTS (
        SELECT 1 FROM public.folders f1
        WHERE f1.name = TRIM(new_name) 
        AND f1.parent_id = (SELECT parent_id FROM public.folders WHERE id = folder_id_param)
        AND f1.id != folder_id_param
    ) THEN
        RETURN json_build_object('success', false, 'error', 'Já existe uma pasta com este nome neste local');
    END IF;
    
    -- Renomear a pasta
    UPDATE public.folders 
    SET name = TRIM(new_name)
    WHERE id = folder_id_param;
    
    RETURN json_build_object('success', true, 'message', 'Pasta renomeada com sucesso');
END;
$$;

-- ===============================================
-- 12. CRIAR ESTRUTURA INICIAL DE EXEMPLO
-- ===============================================
INSERT INTO public.folders (name, parent_id) 
VALUES 
    ('Projetos', NULL),
    ('Arquivados', NULL)
ON CONFLICT DO NOTHING;

-- Subpastas de exemplo
DO $$
DECLARE
    projetos_id UUID;
    arquivados_id UUID;
BEGIN
    SELECT id INTO projetos_id FROM public.folders WHERE name = 'Projetos' LIMIT 1;
    SELECT id INTO arquivados_id FROM public.folders WHERE name = 'Arquivados' LIMIT 1;
    
    IF projetos_id IS NOT NULL THEN
        INSERT INTO public.folders (name, parent_id) 
        VALUES 
            ('TJSP', projetos_id),
            ('Processos Cíveis', projetos_id)
        ON CONFLICT DO NOTHING;
    END IF;
    
    IF arquivados_id IS NOT NULL THEN
        INSERT INTO public.folders (name, parent_id) 
        VALUES ('Fluxos Antigos', arquivados_id)
        ON CONFLICT DO NOTHING;
    END IF;
END $$;

-- ===============================================
-- 13. VERIFICAÇÃO FINAL
-- ===============================================
SELECT 
    'Sistema limpo e recriado com sucesso!' as status,
    (SELECT COUNT(*) FROM public.folders) as total_folders,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'flows' AND column_name = 'folder_id') as folder_id_column,
    (SELECT COUNT(*) FROM information_schema.triggers WHERE event_object_table = 'folders') as triggers_count,
    (SELECT COUNT(*) FROM information_schema.routines WHERE routine_name LIKE '%folder%') as functions_count;

-- ===============================================
-- RESUMO DO QUE FOI CRIADO:
-- ===============================================
-- ✅ Limpeza completa da versão anterior
-- ✅ Tabela 'folders' SEM user_id
-- ✅ Coluna 'folder_id' na tabela 'flows' (limpa)
-- ✅ Proteção contra loops infinitos
-- ✅ Trigger para updated_at automático  
-- ✅ Função get_all_folders() para buscar estrutura
-- ✅ Funções create_folder(), move_flow_to_folder(), delete_folder(), rename_folder()
-- ✅ Índices otimizados para performance
-- ✅ Estrutura de exemplo criada automaticamente
-- ✅ SEM autenticação - funcionará imediatamente
-- ✅ SEM conflitos com versão anterior
-- ===============================================
