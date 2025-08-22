# Configuração do Supabase Storage para Vídeos

Este documento contém as instruções para configurar o bucket de vídeos no Supabase Storage com políticas liberais.

## 1. Criar o Bucket no Supabase Dashboard

1. Acesse o [Supabase Dashboard](https://app.supabase.com)
2. Selecione seu projeto
3. Vá para **Storage** no menu lateral
4. Clique em **New bucket**
5. Configure o bucket:
   - **Name**: `flow-videos`
   - **Public**: ✅ Marque como público
   - **File size limit**: 104857600 (100MB)
   - **Allowed MIME types**: `video/mp4,video/webm,video/ogg,video/quicktime,video/x-msvideo`

## 2. Configurar Políticas de Acesso (RLS)

Vá para **Storage** > **Policies** e configure as seguintes políticas para o bucket `flow-videos`:

### Política 1: Upload liberado (INSERT)
```sql
-- Nome: "Allow public upload"
-- Operação: INSERT
-- Target roles: public

CREATE POLICY "Allow public upload" ON storage.objects
FOR INSERT TO public
WITH CHECK (
  bucket_id = 'flow-videos'
);
```

### Política 2: Visualização liberada (SELECT)
```sql
-- Nome: "Allow public view"
-- Operação: SELECT
-- Target roles: public

CREATE POLICY "Allow public view" ON storage.objects
FOR SELECT TO public
USING (
  bucket_id = 'flow-videos'
);
```

### Política 3: Remoção liberada (DELETE)
```sql
-- Nome: "Allow public delete"
-- Operação: DELETE
-- Target roles: public

CREATE POLICY "Allow public delete" ON storage.objects
FOR DELETE TO public
USING (
  bucket_id = 'flow-videos'
);
```

### Política 4: Atualização liberada (UPDATE)
```sql
-- Nome: "Allow public update"
-- Operação: UPDATE
-- Target roles: public

CREATE POLICY "Allow public update" ON storage.objects
FOR UPDATE TO public
USING (
  bucket_id = 'flow-videos'
)
WITH CHECK (
  bucket_id = 'flow-videos'
);
```

## 3. SQL Completo para Configuração

Se preferir executar tudo via SQL, use este script no **SQL Editor**:

```sql
-- 1. Inserir bucket (se ainda não existir)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'flow-videos',
  'flow-videos',
  true,
  104857600,
  ARRAY['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime', 'video/x-msvideo']
)
ON CONFLICT (id) DO NOTHING;

-- 2. Configurar políticas liberais
DROP POLICY IF EXISTS "Allow public upload" ON storage.objects;
DROP POLICY IF EXISTS "Allow public view" ON storage.objects;
DROP POLICY IF EXISTS "Allow public delete" ON storage.objects;
DROP POLICY IF EXISTS "Allow public update" ON storage.objects;

CREATE POLICY "Allow public upload" ON storage.objects
FOR INSERT TO public
WITH CHECK (bucket_id = 'flow-videos');

CREATE POLICY "Allow public view" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'flow-videos');

CREATE POLICY "Allow public delete" ON storage.objects
FOR DELETE TO public
USING (bucket_id = 'flow-videos');

CREATE POLICY "Allow public update" ON storage.objects
FOR UPDATE TO public
USING (bucket_id = 'flow-videos')
WITH CHECK (bucket_id = 'flow-videos');
```

## 4. Verificar Configuração

Após aplicar as configurações, você pode testar se está funcionando corretamente:

1. Execute no console do navegador:
```javascript
// Verificar bucket
const { data, error } = await window.supabase.storage.getBucket('flow-videos');
console.log('Bucket:', data, error);

// Testar upload de um arquivo pequeno
const file = new File(['test'], 'test.txt', { type: 'text/plain' });
const { data: uploadData, error: uploadError } = await window.supabase.storage
  .from('flow-videos')
  .upload('test/test.txt', file);
console.log('Upload test:', uploadData, uploadError);
```

## 5. URLs de Acesso

Os vídeos ficam acessíveis publicamente através de URLs no formato:
```
https://[project-id].supabase.co/storage/v1/object/public/flow-videos/[caminho-do-arquivo]
```

## 6. Estrutura de Pastas

O sistema organiza os vídeos na seguinte estrutura:
```
flow-videos/
└── videos/
    ├── nodeId1_timestamp_filename.mp4
    ├── nodeId2_timestamp_filename.webm
    └── ...
```

## 7. Limites e Considerações

- **Tamanho máximo**: 100MB por arquivo
- **Formatos suportados**: MP4, WebM, OGG, MOV, AVI
- **Plano pago**: Permite arquivos maiores e mais transferência
- **Bandwidth**: Monitore o uso de largura de banda no dashboard
- **Storage**: 8GB incluído no plano de $25/mês

## 8. Monitoramento

Para monitorar o uso do storage:
1. Vá para **Settings** > **Billing** no Supabase Dashboard
2. Verifique a seção **Storage** para uso atual
3. Configure alertas se necessário

## Troubleshooting

### Erro de permissão
- Verifique se as políticas RLS foram aplicadas corretamente
- Confirme que o bucket está marcado como público

### Erro de upload
- Verifique o tamanho do arquivo (máx 100MB)
- Confirme o tipo MIME do arquivo
- Verifique a conexão com internet

### Vídeo não carrega
- Confirme que a URL está correta
- Verifique se o arquivo não foi corrompido durante o upload
- Teste a URL diretamente no navegador