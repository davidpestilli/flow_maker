-- 🔧 Script para resolver conflito de funções create_folder
-- Execute este script no Supabase SQL Editor para resolver o problema

-- 1. Remover todas as versões da função create_folder
DROP FUNCTION IF EXISTS public.create_folder(character varying, uuid);
DROP FUNCTION IF EXISTS public.create_folder(character varying, uuid, uuid);

-- 2. Recriar APENAS a versão sem force_user_id
CREATE OR REPLACE FUNCTION public.create_folder(
    folder_name character varying,
    parent_folder_id uuid DEFAULT NULL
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
    
EXCEPTION
    WHEN OTHERS THEN
        RETURN json_build_object(
            'success', false, 
            'error', 'Erro interno: ' || SQLERRM
        );
END;
$$;

-- 3. Verificar se a função foi criada corretamente
SELECT routine_name, routine_type, specific_name 
FROM information_schema.routines 
WHERE routine_name = 'create_folder' 
AND routine_schema = 'public';

-- 4. Testar a função
SELECT public.create_folder('Teste Conflito Resolvido', NULL);
