# Pastas e fluxos

O **Publisher** organiza fluxos em **pastas hierárquicas** sincronizadas com Supabase, com navegação tipo explorador e operação por fluxo.

## Conceitos

| Conceito | Descrição |
|----------|-----------|
| **Folder** | Pasta com `id`, nome, pai opcional, ordem |
| **Flow** | Registro com `title`, `nodes`, `edges`, metadados, `folder_id` |
| **Pasta atual** | Contexto de navegação — novos fluxos nascem aqui |

Hooks principais: `useFolderState`, `useSupabaseFolderSync`, utilitários em `folderUtils.ts` e `foldersService.ts`.

## Operações típicas

| Ação | Efeito |
|------|--------|
| Criar pasta | Nova entrada na árvore |
| Mover fluxo | Atualiza `folder_id` |
| Duplicar | Copia nodes/edges com novo título |
| Abrir | Carrega fluxo no canvas Criação |
| Excluir | Remove do Supabase (confirmação na UI) |

## Persistência e cache

- Lista e árvore vêm do Supabase com políticas por usuário autenticado.
- Scripts SQL na raiz do repo (`supabase_folders_*.sql`) documentam evolução do schema — consulte [`SISTEMA_FOLDERS_SUPABASE_FINAL.md`](https://github.com/davidpestilli/flow_maker/blob/main/SISTEMA_FOLDERS_SUPABASE_FINAL.md) para o desenho final.

## Navegação “voltar”

O app mantém referência de pasta alvo ao voltar do modo edição para o Publisher (`useFlowNavigation`, `targetFolderRef` em `App.tsx`) para não perder o contexto na biblioteca.

## Metadados do fluxo

`FlowRecord.metadata` inclui contagem de nós, complexidade, formas usadas, flags de nós interativos e campos relacionados a containers — usados em listagens e filtros futuros.