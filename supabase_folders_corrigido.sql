-- 🗂️ SQL CORRIGIDO para integração com Supabase
-- Versão corrigida do problema de tipos na CTE recursiva

-- ===============================================
-- 1. CRIAR TABELA DE FOLDERS COM SISTEMA DE AUTH
-- ===============================================
CREATE TABLE IF NOT EXISTS public.folders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES public.folders(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT folders_name_length CHECK (char_length(name) >= 1 AND char_length(name) <= 255),
    CONSTRAINT folders_no_self_reference CHECK (id != parent_id)
);

-- ===============================================
-- 2. ADICIONAR COLUNA folder_id À TABELA flows EXISTENTE
-- ===============================================
ALTER TABLE public.flows 
ADD COLUMN IF NOT EXISTS folder_id UUID REFERENCES public.folders(id) ON DELETE SET NULL;

-- ===============================================
-- 3. CRIAR ÍNDICES PARA PERFORMANCE
-- ===============================================
CREATE INDEX IF NOT EXISTS idx_folders_user_id ON public.folders(user_id);
CREATE INDEX IF NOT EXISTS idx_folders_parent_id ON public.folders(parent_id);
CREATE INDEX IF NOT EXISTS idx_folders_name ON public.folders(name);
CREATE INDEX IF NOT EXISTS idx_folders_created_at ON public.folders(created_at);
CREATE INDEX IF NOT EXISTS idx_flows_folder_id ON public.flows(folder_id);
CREATE INDEX IF NOT EXISTS idx_folders_user_parent ON public.folders(user_id, parent_id);

-- ===============================================
-- 4. HABILITAR ROW LEVEL SECURITY
-- ===============================================
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;

-- ===============================================
-- 5. CRIAR POLÍTICAS RLS PARA FOLDERS
-- ===============================================

-- Política de SELECT: Usuários podem ver suas próprias pastas
CREATE POLICY "Users can view their own folders" 
ON public.folders FOR SELECT
USING (user_id = auth.uid());

-- Política de INSERT: Usuários podem criar suas próprias pastas
CREATE POLICY "Users can create their own folders" 
ON public.folders FOR INSERT
WITH CHECK (user_id = auth.uid());

-- Política de UPDATE: Usuários podem atualizar suas próprias pastas
CREATE POLICY "Users can update their own folders" 
ON public.folders FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Política de DELETE: Usuários podem deletar suas próprias pastas
CREATE POLICY "Users can delete their own folders" 
ON public.folders FOR DELETE
USING (user_id = auth.uid());

-- ===============================================
-- 6. FUNÇÃO PARA ATUALIZAR updated_at AUTOMATICAMENTE
-- ===============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para folders
DROP TRIGGER IF EXISTS update_folders_updated_at ON public.folders;
CREATE TRIGGER update_folders_updated_at
    BEFORE UPDATE ON public.folders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ===============================================
-- 7. FUNÇÃO PARA PREVENIR LOOPS INFINITOS NA HIERARQUIA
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
    
    -- Verificar se a pasta pai pertence ao mesmo usuário
    IF NOT EXISTS (
        SELECT 1 FROM public.folders 
        WHERE id = NEW.parent_id 
        AND user_id = NEW.user_id
    ) THEN
        RAISE EXCEPTION 'Pasta pai deve pertencer ao mesmo usuário';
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
        WHERE id = current_parent_id
        AND user_id = NEW.user_id;
        
        depth_counter := depth_counter + 1;
    END LOOP;
    
    -- Se atingiu o máximo de profundidade
    IF depth_counter >= max_depth THEN
        RAISE EXCEPTION 'Hierarquia de pastas muito profunda (máximo % níveis)', max_depth;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para verificar hierarquia
DROP TRIGGER IF EXISTS check_folder_hierarchy_trigger ON public.folders;
CREATE TRIGGER check_folder_hierarchy_trigger
    BEFORE INSERT OR UPDATE ON public.folders
    FOR EACH ROW
    EXECUTE FUNCTION check_folder_hierarchy();

-- ===============================================
-- 8. FUNÇÃO PARA VALIDAR PROPRIEDADE DE FOLDERS EM FLOWS
-- ===============================================
CREATE OR REPLACE FUNCTION validate_folder_ownership()
RETURNS TRIGGER AS $$
BEGIN
    -- Se folder_id é NULL, está na raiz (permitido)
    IF NEW.folder_id IS NULL THEN
        RETURN NEW;
    END IF;
    
    -- Verificar se a pasta pertence ao mesmo usuário do flow
    IF NOT EXISTS (
        SELECT 1 FROM public.folders 
        WHERE id = NEW.folder_id 
        AND user_id = NEW.user_id
    ) THEN
        RAISE EXCEPTION 'Pasta não pertence ao usuário do fluxo';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para validar propriedade da pasta ao inserir/atualizar flows
DROP TRIGGER IF EXISTS validate_folder_ownership_trigger ON public.flows;
CREATE TRIGGER validate_folder_ownership_trigger
    BEFORE INSERT OR UPDATE OF folder_id ON public.flows
    FOR EACH ROW
    EXECUTE FUNCTION validate_folder_ownership();

-- ===============================================
-- 9. FUNÇÃO AUXILIAR PARA BUSCAR PASTAS DO USUÁRIO (CORRIGIDA)
-- ===============================================
CREATE OR REPLACE FUNCTION get_user_folders(target_user_id UUID DEFAULT auth.uid())
RETURNS TABLE (
    id UUID,
    name VARCHAR(255),
    parent_id UUID,
    user_id UUID,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    path TEXT,
    level INTEGER,
    flow_count BIGINT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    WITH RECURSIVE folder_tree AS (
        -- Pastas raiz do usuário
        SELECT 
            f.id,
            f.name,
            f.parent_id,
            f.user_id,
            f.created_at,
            f.updated_at,
            f.name::TEXT as path,  -- Cast explícito para TEXT
            0 as level
        FROM public.folders f
        WHERE f.parent_id IS NULL 
        AND f.user_id = target_user_id
        
        UNION ALL
        
        -- Pastas filhas
        SELECT 
            f.id,
            f.name,
            f.parent_id,
            f.user_id,
            f.created_at,
            f.updated_at,
            (ft.path || ' > ' || f.name)::TEXT as path,  -- Cast explícito para TEXT
            ft.level + 1 as level
        FROM public.folders f
        INNER JOIN folder_tree ft ON f.parent_id = ft.id
        WHERE f.user_id = target_user_id
    ),
    folder_counts AS (
        SELECT 
            folder_id,
            COUNT(*) as count
        FROM public.flows
        WHERE user_id = target_user_id
        AND folder_id IS NOT NULL
        GROUP BY folder_id
    )
    SELECT 
        ft.id,
        ft.name,
        ft.parent_id,
        ft.user_id,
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
-- 10. FUNÇÕES AUXILIARES PARA FRONTEND
-- ===============================================

-- Função para mover flow para pasta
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

-- Função para criar pasta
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
-- 11. VERIFICAÇÃO DE CRIAÇÃO
-- ===============================================
SELECT 
    'Estrutura criada com sucesso!' as status,
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'folders') as folders_table,
    (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'flows' AND column_name = 'folder_id') as folder_id_column,
    (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'folders') as folder_policies;

-- ===============================================
-- TESTE BÁSICO (descomente para testar)
-- ===============================================
-- SELECT create_folder('Pasta Teste');
-- SELECT * FROM get_user_folders();

-- ===============================================
-- RESUMO DO QUE FOI CRIADO:
-- ===============================================
-- ✅ Tabela 'folders' com user_id para isolamento por usuário
-- ✅ Coluna 'folder_id' adicionada à tabela 'flows'  
-- ✅ Políticas RLS para segurança por usuário
-- ✅ Validação de propriedade entre flows e folders
-- ✅ Proteção contra loops infinitos
-- ✅ Trigger para updated_at automático
-- ✅ Função auxiliar para buscar pastas do usuário
-- ✅ Funções para criar pasta e mover flows
-- ✅ Índices otimizados para performance
-- ✅ CORRIGIDO: Problema de tipos na CTE recursiva
-- ===============================================
