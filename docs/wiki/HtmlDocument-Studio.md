# HtmlDocument Studio

Editor de **documentos HTML ricos** (Tiptap) integrado ao Flow Maker: templates, mídia no Supabase Storage, publicação e viewer público.

## Visão geral

| Recurso | Detalhe |
|---------|---------|
| Editor | Tiptap — headings, listas, código, cores, alinhamento |
| Mídia | Upload de imagem e vídeo para Storage |
| IA | Melhoria de texto via DeepSeek quando `VITE_DEEPSEEK_API_KEY` está definida |
| Publicação | Flag público/privado + estatísticas |
| Viewer | `#/view-document/<uuid>` |

Página principal: [`HtmlDocument.tsx`](https://github.com/davidpestilli/flow_maker/blob/main/src/pages/HtmlDocument.tsx).  
Serviço: [`htmlDocumentService.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/services/htmlDocumentService.ts).

## Especificação completa

No repositório: [`HTMLDOCUMENT_STUDIO_DOCUMENTATION.md`](https://github.com/davidpestilli/flow_maker/blob/main/HTMLDOCUMENT_STUDIO_DOCUMENTATION.md) — schema `html_documents`, fluxo com Publisher, troubleshooting.

SQL de referência: [`supabase_html_documents_schema.sql`](https://github.com/davidpestilli/flow_maker/blob/main/supabase_html_documents_schema.sql).

## Relação com fluxogramas

- Mesmo login Supabase e navbar do app.
- Documentos podem ser listados/abertos a partir do fluxo de trabalho no Publisher conforme integração na UI.
- Exportação (docx/PDF) e integrações avançadas descritas no doc técnico na raiz.

## Segurança

- Chaves de IA no frontend são **apenas** as prefixadas `VITE_` neste projeto — diferente do Gerenciador de Chamados, que centraliza LLM em Edge Functions.
- Não publique documentos com dados pessoais ou credenciais embutidas no HTML.