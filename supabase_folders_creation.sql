-- 🗂️ SQL para criar sistema de folders no Supabase
-- Execute após verificar a estrutura atual das tabelas

-- ===============================================
-- 1. CRIAR TABELA DE FOLDERS
-- ===============================================
CREATE TABLE IF NOT EXISTS public.folders (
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
-- 2. MODIFICAR TABELA DE FLOWS (assumindo que existe)
-- ===============================================
-- Adicionar coluna folder_id à tabela existente de flows
-- IMPORTANTE: Ajuste o nome da tabela conforme sua estrutura atual

-- Se a tabela se chama 'flows':
ALTER TABLE public.flows 
ADD COLUMN IF NOT EXISTS folder_id UUID REFERENCES public.folders(id) ON DELETE SET NULL;

-- Se a tabela se chama 'published_flows':
ALTER TABLE public.published_flows 
ADD COLUMN IF NOT EXISTS folder_id UUID REFERENCES public.folders(id) ON DELETE SET NULL;

-- Se a tabela tem outro nome, ajuste conforme necessário:
-- ALTER TABLE public.[SUA_TABELA_DE_FLOWS] 
-- ADD COLUMN IF NOT EXISTS folder_id UUID REFERENCES public.folders(id) ON DELETE SET NULL;

-- ===============================================
-- 3. CRIAR ÍNDICES PARA PERFORMANCE
-- ===============================================
CREATE INDEX IF NOT EXISTS idx_folders_parent_id ON public.folders(parent_id);
CREATE INDEX IF NOT EXISTS idx_folders_name ON public.folders(name);
CREATE INDEX IF NOT EXISTS idx_folders_created_at ON public.folders(created_at);

-- Índices para a relação folder_id (ajuste o nome da tabela conforme necessário)
CREATE INDEX IF NOT EXISTS idx_flows_folder_id ON public.flows(folder_id);
-- OU
-- CREATE INDEX IF NOT EXISTS idx_published_flows_folder_id ON public.published_flows(folder_id);

-- ===============================================
-- 4. FUNÇÃO PARA ATUALIZAR updated_at AUTOMATICAMENTE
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
-- 5. FUNÇÃO PARA PREVENIR LOOPS INFINITOS NA HIERARQUIA
-- ===============================================
CREATE OR REPLACE FUNCTION check_folder_hierarchy()
RETURNS TRIGGER AS $$
DECLARE
    current_parent_id UUID;
    depth_counter INTEGER := 0;
    max_depth INTEGER := 10; -- Máximo de 10 níveis de profundidade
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
DROP TRIGGER IF EXISTS check_folder_hierarchy_trigger ON public.folders;
CREATE TRIGGER check_folder_hierarchy_trigger
    BEFORE INSERT OR UPDATE ON public.folders
    FOR EACH ROW
    EXECUTE FUNCTION check_folder_hierarchy();

-- ===============================================
-- 6. POLÍTICAS RLS (ROW LEVEL SECURITY) - OPCIONAL
-- ===============================================
-- Habilitar RLS nas tabelas (descomente se necessário)
-- ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;

-- Política básica - todos podem ver e modificar (ajuste conforme necessário)
-- CREATE POLICY "Todos podem gerenciar folders" 
-- ON public.folders FOR ALL 
-- USING (true) 
-- WITH CHECK (true);

-- ===============================================
-- 7. INSERIR DADOS DE EXEMPLO (OPCIONAL)
-- ===============================================
-- Pasta raiz de exemplo
INSERT INTO public.folders (name, parent_id) 
VALUES ('Projetos', NULL)
ON CONFLICT DO NOTHING;

INSERT INTO public.folders (name, parent_id) 
VALUES ('Arquivados', NULL)
ON CONFLICT DO NOTHING;

-- Subpastas de exemplo
INSERT INTO public.folders (name, parent_id) 
VALUES 
    ('TJSP', (SELECT id FROM public.folders WHERE name = 'Projetos' LIMIT 1)),
    ('Processos Cíveis', (SELECT id FROM public.folders WHERE name = 'Projetos' LIMIT 1)),
    ('Fluxos Antigos', (SELECT id FROM public.folders WHERE name = 'Arquivados' LIMIT 1))
ON CONFLICT DO NOTHING;

-- ===============================================
-- 8. VIEW ÚTIL PARA CONSULTAR HIERARQUIA COMPLETA
-- ===============================================
CREATE OR REPLACE VIEW folder_hierarchy AS
WITH RECURSIVE folder_tree AS (
    -- Pastas raiz (sem pai)
    SELECT 
        id,
        name,
        parent_id,
        created_at,
        updated_at,
        name as path,
        0 as level
    FROM public.folders
    WHERE parent_id IS NULL
    
    UNION ALL
    
    -- Pastas filhas (recursivo)
    SELECT 
        f.id,
        f.name,
        f.parent_id,
        f.created_at,
        f.updated_at,
        ft.path || ' > ' || f.name as path,
        ft.level + 1 as level
    FROM public.folders f
    INNER JOIN folder_tree ft ON f.parent_id = ft.id
)
SELECT * FROM folder_tree
ORDER BY path;

-- ===============================================
-- RESUMO DO QUE FOI CRIADO:
-- ===============================================
-- ✅ Tabela 'folders' com hierarquia
-- ✅ Coluna 'folder_id' adicionada aos flows
-- ✅ Índices para performance
-- ✅ Trigger para updated_at automático
-- ✅ Função anti-loop infinito
-- ✅ View para consultar hierarquia
-- ✅ Dados de exemplo opcionais
-- ===============================================

-- Para verificar se tudo foi criado corretamente:
SELECT 'Folders criados:' as info, count(*) as total FROM public.folders
UNION ALL
SELECT 'View hierarchy criada:', CASE WHEN EXISTS(SELECT 1 FROM information_schema.views WHERE table_name = 'folder_hierarchy') THEN 'SIM' ELSE 'NÃO' END;
