-- ===============================================
-- ESQUEMA SQL PARA HTMLDOCUMENT STUDIO
-- Sistema de Documentos HTML Ricos
-- ===============================================

-- ===============================================
-- 1. CRIAR TABELA html_documents
-- ===============================================
CREATE TABLE IF NOT EXISTS public.html_documents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL, -- HTML content completo
    description TEXT,
    tags TEXT[], -- Array de tags para categorização
    template_id VARCHAR(100), -- ID do template usado (blank, article, report, etc.)
    
    -- Metadados de publicação
    is_public BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    
    -- Organização
    folder_id UUID REFERENCES public.folders(id) ON DELETE SET NULL,
    
    -- Auditoria e controle
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Estatísticas do documento
    word_count INTEGER DEFAULT 0,
    character_count INTEGER DEFAULT 0,
    reading_time_minutes INTEGER DEFAULT 0,
    
    -- Configurações de apresentação
    settings JSONB DEFAULT '{}', -- Fonte, tema, layout, etc.
    
    -- Validações
    CONSTRAINT html_documents_title_length CHECK (char_length(title) >= 1 AND char_length(title) <= 500),
    CONSTRAINT html_documents_content_not_empty CHECK (char_length(content) > 0),
    CONSTRAINT html_documents_reading_time_positive CHECK (reading_time_minutes >= 0)
);

-- ===============================================
-- 2. CRIAR ÍNDICES PARA PERFORMANCE
-- ===============================================
CREATE INDEX IF NOT EXISTS idx_html_documents_user_id ON public.html_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_html_documents_folder_id ON public.html_documents(folder_id);
CREATE INDEX IF NOT EXISTS idx_html_documents_created_at ON public.html_documents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_html_documents_updated_at ON public.html_documents(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_html_documents_published_at ON public.html_documents(published_at DESC) WHERE published_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_html_documents_is_public ON public.html_documents(is_public) WHERE is_public = TRUE;
CREATE INDEX IF NOT EXISTS idx_html_documents_template_id ON public.html_documents(template_id);

-- Índice para busca de texto completo nos títulos e descrições
CREATE INDEX IF NOT EXISTS idx_html_documents_search ON public.html_documents 
USING gin(to_tsvector('portuguese', COALESCE(title,'') || ' ' || COALESCE(description,'')));

-- Índice para tags
CREATE INDEX IF NOT EXISTS idx_html_documents_tags ON public.html_documents USING GIN(tags);

-- ===============================================
-- 3. GARANTIR COMPATIBILIDADE COM TABELA FOLDERS EXISTENTE
-- ===============================================
-- Esta seção garante que a tabela folders existe e tem as colunas necessárias

-- Criar tabela folders se não existir
CREATE TABLE IF NOT EXISTS public.folders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES public.folders(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints básicos
    CONSTRAINT folders_name_length CHECK (char_length(name) >= 1 AND char_length(name) <= 255),
    CONSTRAINT folders_no_self_reference CHECK (id != parent_id)
);

-- Adicionar coluna user_id se não existir (compatibilidade com versões antigas)
DO $$
BEGIN
    -- Tentar adicionar a coluna user_id se ela não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'folders' 
        AND column_name = 'user_id'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.folders 
        ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
        
        -- Como a coluna pode ser NULL para dados existentes, vamos permitir NULL temporariamente
        -- Em produção, você pode querer atualizar os registros existentes com um user_id padrão
    END IF;
END
$$;

-- Índices básicos para folders se não existirem
CREATE INDEX IF NOT EXISTS idx_folders_user_id ON public.folders(user_id);
CREATE INDEX IF NOT EXISTS idx_folders_parent_id ON public.folders(parent_id);
CREATE INDEX IF NOT EXISTS idx_folders_name ON public.folders(name);

-- Habilitar RLS na tabela folders e criar políticas permissivas
ALTER TABLE public.folders ENABLE ROW LEVEL SECURITY;

-- Políticas totalmente permissivas para folders (consistente com html_documents)
DROP POLICY IF EXISTS "All users can view all folders" ON public.folders;
CREATE POLICY "All users can view all folders" 
ON public.folders FOR SELECT
USING (true);

DROP POLICY IF EXISTS "All users can create any folder" ON public.folders;
CREATE POLICY "All users can create any folder" 
ON public.folders FOR INSERT
WITH CHECK (true);

DROP POLICY IF EXISTS "All users can update any folder" ON public.folders;
CREATE POLICY "All users can update any folder" 
ON public.folders FOR UPDATE
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "All users can delete any folder" ON public.folders;
CREATE POLICY "All users can delete any folder" 
ON public.folders FOR DELETE
USING (true);

-- ===============================================
-- 4. HABILITAR ROW LEVEL SECURITY
-- ===============================================
ALTER TABLE public.html_documents ENABLE ROW LEVEL SECURITY;

-- ===============================================
-- 5. CRIAR POLÍTICAS RLS (TOTALMENTE PERMISSIVAS)
-- ===============================================

-- Remover políticas existentes antes de criar novas (evita conflitos)
DROP POLICY IF EXISTS "All users can view all documents" ON public.html_documents;
DROP POLICY IF EXISTS "All users can create any document" ON public.html_documents;
DROP POLICY IF EXISTS "All users can update any document" ON public.html_documents;
DROP POLICY IF EXISTS "All users can delete any document" ON public.html_documents;

-- Política de SELECT: Todos os usuários podem ver TODOS os documentos
CREATE POLICY "All users can view all documents" 
ON public.html_documents FOR SELECT
USING (true);

-- Política de INSERT: Todos os usuários podem criar documentos
CREATE POLICY "All users can create any document" 
ON public.html_documents FOR INSERT
WITH CHECK (true);

-- Política de UPDATE: Todos os usuários podem atualizar QUALQUER documento
CREATE POLICY "All users can update any document" 
ON public.html_documents FOR UPDATE
USING (true)
WITH CHECK (true);

-- Política de DELETE: Todos os usuários podem deletar QUALQUER documento
CREATE POLICY "All users can delete any document" 
ON public.html_documents FOR DELETE
USING (true);

-- ===============================================
-- 6. FUNÇÃO PARA CALCULAR ESTATÍSTICAS DO DOCUMENTO
-- ===============================================
-- NOTA: Esta função é usada pela função update_document_stats, então deve ser criada primeiro
DROP FUNCTION IF EXISTS calculate_document_stats(TEXT);
CREATE OR REPLACE FUNCTION calculate_document_stats(html_content TEXT)
RETURNS JSON AS $$
DECLARE
    plain_text TEXT;
    word_count INTEGER;
    char_count INTEGER;
    reading_time INTEGER;
BEGIN
    -- Extrair texto limpo do HTML (remover tags)
    plain_text := regexp_replace(html_content, '<[^>]*>', '', 'g');
    plain_text := regexp_replace(plain_text, '\s+', ' ', 'g');
    plain_text := trim(plain_text);
    
    -- Contar caracteres
    char_count := char_length(plain_text);
    
    -- Contar palavras (aproximado)
    IF char_length(plain_text) = 0 THEN
        word_count := 0;
    ELSE
        word_count := array_length(string_to_array(plain_text, ' '), 1);
    END IF;
    
    -- Calcular tempo de leitura (assumindo 200 palavras por minuto)
    reading_time := GREATEST(1, CEIL(word_count::DECIMAL / 200));
    
    RETURN json_build_object(
        'word_count', word_count,
        'character_count', char_count,
        'reading_time_minutes', reading_time
    );
END;
$$ LANGUAGE plpgsql;

-- ===============================================
-- 7. TRIGGER PARA ATUALIZAR ESTATÍSTICAS AUTOMATICAMENTE
-- ===============================================

-- ORDEM IMPORTANTE: Remover dependências primeiro!
-- 1. Remover trigger (depende da função)
-- 2. Remover função
-- 3. Criar função
-- 4. Criar trigger
DROP TRIGGER IF EXISTS update_html_document_stats ON public.html_documents;
DROP FUNCTION IF EXISTS update_document_stats();

-- Criar função para estatísticas
CREATE OR REPLACE FUNCTION update_document_stats()
RETURNS TRIGGER AS $$
DECLARE
    stats JSON;
BEGIN
    -- Calcular estatísticas do conteúdo
    stats := calculate_document_stats(NEW.content);
    
    -- Atualizar campos de estatísticas
    NEW.word_count := (stats->>'word_count')::INTEGER;
    NEW.character_count := (stats->>'character_count')::INTEGER;
    NEW.reading_time_minutes := (stats->>'reading_time_minutes')::INTEGER;
    
    -- Atualizar timestamp
    NEW.updated_at := NOW();
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger (depois da função)
CREATE TRIGGER update_html_document_stats
    BEFORE INSERT OR UPDATE OF content ON public.html_documents
    FOR EACH ROW
    EXECUTE FUNCTION update_document_stats();

-- ===============================================
-- 8. TRIGGER PARA VALIDAR FOLDER OWNERSHIP (REMOVIDO)
-- ===============================================
-- NOTA: Validação de propriedade de pastas removida para máxima permissividade
-- Qualquer usuário pode colocar documentos em qualquer pasta

-- Função removida para permitir acesso total
-- CREATE OR REPLACE FUNCTION validate_html_document_folder_ownership()

-- Trigger removido para permitir acesso total
-- DROP TRIGGER IF EXISTS validate_html_document_folder_ownership_trigger ON public.html_documents;

-- ===============================================
-- 9. VIEW PARA DOCUMENTOS COM ESTATÍSTICAS DETALHADAS
-- ===============================================
DROP VIEW IF EXISTS html_documents_detailed;
CREATE OR REPLACE VIEW html_documents_detailed AS
SELECT 
    d.*,
    f.name as folder_name,
    -- Calculando path da pasta diretamente (sem dependência de user_folder_hierarchy)
    CASE 
        WHEN f.parent_id IS NULL THEN f.name
        ELSE COALESCE(pf.name || ' > ' || f.name, f.name)
    END as folder_path,
    u.email as author_email,
    -- Estatísticas derivadas
    CASE 
        WHEN d.reading_time_minutes <= 2 THEN 'quick'
        WHEN d.reading_time_minutes <= 10 THEN 'medium'
        ELSE 'long'
    END as reading_difficulty,
    -- Status de publicação
    CASE 
        WHEN d.is_public AND d.published_at IS NOT NULL THEN 'published'
        WHEN d.is_public AND d.published_at IS NULL THEN 'pending_publish'
        ELSE 'private'
    END as publication_status
FROM public.html_documents d
LEFT JOIN public.folders f ON d.folder_id = f.id
LEFT JOIN public.folders pf ON f.parent_id = pf.id -- Para path da pasta pai
LEFT JOIN auth.users u ON d.user_id = u.id;

-- ===============================================
-- 10. FUNÇÃO PARA BUSCAR TODOS OS DOCUMENTOS (SEM RESTRIÇÕES)
-- ===============================================
DROP FUNCTION IF EXISTS get_all_html_documents(UUID, TEXT[], TEXT, INTEGER, INTEGER);
CREATE OR REPLACE FUNCTION get_all_html_documents(
    folder_filter UUID DEFAULT NULL,
    tag_filter TEXT[] DEFAULT NULL,
    search_query TEXT DEFAULT NULL,
    limit_count INTEGER DEFAULT 50,
    offset_count INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    title VARCHAR(500),
    description TEXT,
    tags TEXT[],
    template_id VARCHAR(100),
    is_public BOOLEAN,
    published_at TIMESTAMPTZ,
    folder_id UUID,
    folder_name VARCHAR(255),
    user_id UUID,
    created_at TIMESTAMPTZ,
    updated_at TIMESTAMPTZ,
    word_count INTEGER,
    character_count INTEGER,
    reading_time_minutes INTEGER,
    publication_status TEXT
) 
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT 
        d.id,
        d.title,
        d.description,
        d.tags,
        d.template_id,
        d.is_public,
        d.published_at,
        d.folder_id,
        f.name as folder_name,
        d.user_id,
        d.created_at,
        d.updated_at,
        d.word_count,
        d.character_count,
        d.reading_time_minutes,
        CASE 
            WHEN d.is_public AND d.published_at IS NOT NULL THEN 'published'
            WHEN d.is_public AND d.published_at IS NULL THEN 'pending_publish'
            ELSE 'private'
        END as publication_status
    FROM public.html_documents d
    LEFT JOIN public.folders f ON d.folder_id = f.id
    WHERE 
        -- TODOS OS DOCUMENTOS SÃO ACESSÍVEIS - sem filtro de usuário
        -- Filtro de pasta
        (folder_filter IS NULL OR d.folder_id = folder_filter)
        -- Filtro de tags
        AND (tag_filter IS NULL OR d.tags && tag_filter)
        -- Filtro de busca textual
        AND (
            search_query IS NULL OR 
            to_tsvector('portuguese', COALESCE(d.title,'') || ' ' || COALESCE(d.description,'')) 
            @@ plainto_tsquery('portuguese', search_query)
        )
    ORDER BY d.updated_at DESC
    LIMIT limit_count
    OFFSET offset_count;
END;
$$;

-- ===============================================
-- 11. FUNÇÃO PARA ESTATÍSTICAS GLOBAIS (TODOS OS DOCUMENTOS)
-- ===============================================
DROP FUNCTION IF EXISTS get_all_documents_stats();
CREATE OR REPLACE FUNCTION get_all_documents_stats()
RETURNS JSON AS $$
DECLARE
    total_documents INTEGER;
    public_documents INTEGER;
    total_words INTEGER;
    total_reading_time INTEGER;
    templates_used TEXT[];
    most_used_template TEXT;
    total_users INTEGER;
BEGIN
    SELECT 
        COUNT(*),
        COUNT(*) FILTER (WHERE is_public = TRUE AND published_at IS NOT NULL),
        COALESCE(SUM(word_count), 0),
        COALESCE(SUM(reading_time_minutes), 0),
        array_agg(DISTINCT template_id) FILTER (WHERE template_id IS NOT NULL),
        COUNT(DISTINCT user_id)
    INTO 
        total_documents,
        public_documents,
        total_words,
        total_reading_time,
        templates_used,
        total_users
    FROM public.html_documents;
    
    -- Encontrar template mais usado globalmente
    SELECT template_id INTO most_used_template
    FROM public.html_documents
    WHERE template_id IS NOT NULL
    GROUP BY template_id
    ORDER BY COUNT(*) DESC
    LIMIT 1;
    
    RETURN json_build_object(
        'total_documents', COALESCE(total_documents, 0),
        'public_documents', COALESCE(public_documents, 0),
        'private_documents', COALESCE(total_documents - public_documents, 0),
        'total_words', COALESCE(total_words, 0),
        'total_reading_time_hours', ROUND(COALESCE(total_reading_time, 0)::DECIMAL / 60, 1),
        'templates_used', COALESCE(templates_used, ARRAY[]::TEXT[]),
        'most_used_template', most_used_template,
        'total_users', COALESCE(total_users, 0),
        'avg_words_per_document', CASE 
            WHEN total_documents > 0 THEN ROUND(total_words::DECIMAL / total_documents)
            ELSE 0
        END,
        'avg_documents_per_user', CASE 
            WHEN total_users > 0 THEN ROUND(total_documents::DECIMAL / total_users, 1)
            ELSE 0
        END
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ===============================================
-- 12. VERIFICAÇÃO DE CRIAÇÃO
-- ===============================================
SELECT 
    'Esquema HtmlDocument criado com sucesso!' as status,
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_name = 'html_documents') as html_documents_table,
    (SELECT COUNT(*) FROM information_schema.views WHERE table_name = 'html_documents_detailed') as detailed_view,
    (SELECT COUNT(*) FROM pg_policies WHERE tablename = 'html_documents') as document_policies;

-- ===============================================
-- RESUMO DO QUE FOI CRIADO (TOTALMENTE PERMISSIVO):
-- ===============================================
-- ✅ Tabela 'html_documents' com todos os campos necessários
-- ✅ Políticas RLS TOTALMENTE PERMISSIVAS - qualquer usuário pode tudo
-- ✅ SEM validação de propriedade - qualquer usuário pode usar qualquer pasta
-- ✅ Cálculo automático de estatísticas (palavras, tempo de leitura)
-- ✅ Triggers para updated_at automático
-- ✅ View detalhada com informações de pastas e autores
-- ✅ Funções para busca de TODOS os documentos (sem restrições)
-- ✅ Função para estatísticas globais (todos os usuários)
-- ✅ Índices otimizados para performance e busca textual
-- ✅ Suporte completo a tags e categorização
-- ✅ Sistema de publicação com timestamps
-- ===============================================
-- 🔓 ATENÇÃO: SISTEMA COMPLETAMENTE ABERTO
-- ⚠️ Todos os usuários podem:
--    - Ver qualquer documento de qualquer usuário
--    - Editar qualquer documento de qualquer usuário
--    - Deletar qualquer documento de qualquer usuário
--    - Colocar documentos em qualquer pasta
-- ===============================================

-- Para testar:
-- SELECT * FROM get_all_html_documents();
-- SELECT get_all_documents_stats();