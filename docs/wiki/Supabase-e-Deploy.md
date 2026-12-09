# Supabase e deploy

Persistência de fluxos, pastas, documentos HTML e autenticação via **Supabase**; hospedagem estática no **GitHub Pages**.

## Cliente

[`src/services/supabase.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/services/supabase.ts) — `createClient` com sessão persistida, tratamento de refresh inválido.

Variáveis de build:

| Variável | Uso |
|----------|-----|
| `VITE_SUPABASE_URL` | Endpoint do projeto |
| `VITE_SUPABASE_ANON_KEY` | Chave pública no browser |
| `VITE_DEEPSEEK_API_KEY` | IA (opcional) |
| `VITE_OPENAI_API_KEY` | Apenas se algum recurso no build referenciar (workflow CI) |

## Schema (referência)

Scripts na raiz documentam iterações:

| Arquivo | Tópico |
|---------|--------|
| `supabase_folders_final.sql` | Pastas |
| `supabase_html_documents_schema.sql` | Documentos HTML |
| `supabase_images_setup.sql` | Storage imagens |
| `supabase_teste_flows_*.sql` | Testes de tabela `flows` |

Aplicar no SQL Editor do Supabase conforme o ambiente (dev vs produção). Ajuste **RLS** para `auth.uid()` = `user_id` nos registros.

## GitHub Actions

Workflow: [`.github/workflows/deploy.yml`](https://github.com/davidpestilli/flow_maker/blob/main/.github/workflows/deploy.yml)

Secrets necessários no repositório GitHub (Settings → Secrets and variables → Actions):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_DEEPSEEK_API_KEY` (se IA em produção)
- `VITE_OPENAI_API_KEY` (se usado no build)

## Pages manual

```powershell
npm run deploy
```

Usa `gh-pages` para publicar `dist/` — redundante se Actions na `main` já estiver ativo.

## Ambientes

| Ambiente | Supabase | URL |
|----------|----------|-----|
| Local dev | Projeto de desenvolvimento | `localhost:3000/flow_maker/` |
| Pages | Projeto de produção | `davidpestilli.github.io/flow_maker/` |

Mantenha projetos Supabase separados ou políticas RLS rigorosas se compartilhar o mesmo ref.