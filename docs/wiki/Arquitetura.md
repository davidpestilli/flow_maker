# Arquitetura

Visão em camadas: SPA React autenticada, React Flow no canvas, Supabase para dados e auth, deploy estático no GitHub Pages.

## Camadas

| Camada | Responsabilidade |
|--------|------------------|
| **`src/App.tsx`** | Auth, navbar, troca Criação / Publisher / HtmlDocument |
| **`src/pages/Criacao.tsx`** | Orquestra canvas, sidebar, persistência do fluxo ativo |
| **`src/pages/Publisher.tsx`** | Árvore de pastas e galeria de fluxos |
| **`src/pages/HtmlDocument.tsx`** | Editor Tiptap e metadados |
| **`src/hooks/`** | `useAppState`, pastas, histórico, teclado, reconexão |
| **`src/services/supabase.ts`** | Cliente, tipos `FlowRecord`, operações de fluxo |
| **`src/services/foldersService.ts`** | CRUD de pastas |
| **`src/components/edges/SmartEdge.tsx`** | Render e interação das arestas |
| **`src/utils/edge/`** | Cálculo de caminho e handles |

Configuração central de edges: [`src/config/reactFlowConfig.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/config/reactFlowConfig.ts).

## Rotas (hash router)

A aplicação usa rotas por **hash** (`#/...`) para compatibilidade com GitHub Pages:

| Rota | Página |
|------|--------|
| `#/` (após login) | Publisher ou última aba |
| Visualização pública fluxo | `#/view/<id>` |
| Visualização documento | `#/view-document/<id>` |

URLs públicas geradas em `ShareFlowModal` / `ShareDocumentModal` respeitam o prefixo `/flow_maker/` quando a app está em Pages.

## Fluxo de dados (edição)

```
Login (Supabase Auth)
  → Publisher: lista folders + flows (RLS por user_id)
  → Abrir fluxo: carrega nodes/edges JSON
  → Criação: React Flow + SmartEdge
  → Salvar: upsert em tabela flows + metadados
  → Compartilhar: flag/metadata de público + link hash
```

## SmartEdge (resumo)

Desde **v2.0** não existe mais `draggableStep` / feature flag — apenas `smartEdge`. Detalhes: [Canvas e SmartEdge](https://github.com/davidpestilli/flow_maker/wiki/Canvas-e-SmartEdge).

## Build e assets

- **Vite** com `base: '/flow_maker/'` ([`vite.config.ts`](https://github.com/davidpestilli/flow_maker/blob/main/vite.config.ts)).
- Chunks manuais: `vendor` (React), `reactflow`.

## Documentação técnica longa

| Arquivo no repo | Conteúdo |
|-----------------|----------|
| [`CHANGELOG.md`](https://github.com/davidpestilli/flow_maker/blob/main/CHANGELOG.md) | Releases SmartEdge |
| [`HTMLDOCUMENT_STUDIO_DOCUMENTATION.md`](https://github.com/davidpestilli/flow_maker/blob/main/HTMLDOCUMENT_STUDIO_DOCUMENTATION.md) | Schema e UI HtmlDocument |
| [`SISTEMA_FOLDERS_SUPABASE_FINAL.md`](https://github.com/davidpestilli/flow_maker/blob/main/SISTEMA_FOLDERS_SUPABASE_FINAL.md) | Histórico do sistema de pastas |

Regra: **wiki explica**; arquivos na raiz e em `src/` **especificam** comportamento pontual.