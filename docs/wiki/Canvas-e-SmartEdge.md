# Canvas e SmartEdge

Edição de fluxogramas na aba **Criação**: nós customizados, formas, containers, histórico e o sistema de arestas **SmartEdge**.

## Canvas

| Recurso | Onde |
|---------|------|
| Adicionar formas | Sidebar — clique coloca no centro do viewport |
| Seleção múltipla | Área de seleção + teclado |
| Undo / redo | `useCanvasHistory` |
| Atalhos | `useCanvasKeyboard` — ver painel de instruções na UI |
| Limpar / alinhar conexões | Painel de instruções (`InstructionsPanel`) |
| Reconexão de extremidade | Modo destacável — arrastar ponta da aresta para outro handle |

Nós principais: `CustomNode`, containers com lógica em hooks `useContainerLogic*`.

## SmartEdge

Componente: [`SmartEdge.tsx`](https://github.com/davidpestilli/flow_maker/blob/main/src/components/edges/SmartEdge.tsx).

| Aspecto | Comportamento |
|---------|----------------|
| Pontos de controle | **P1, P2, P3** arrastáveis |
| Roteamento | Vários modos automáticos (lateral, topo, direto, etc.) |
| Validação de conexão | Handles **verde** (permitido) / **vermelho** (bloqueado) via `isValidConnection` |
| Foco | Edge focada responde a **Delete** |
| Tipo único | `type: 'smartEdge'` em todas as edges ao carregar/salvar |

Utilitários:

- [`pathCalculation.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/utils/edge/pathCalculation.ts) — polylines, snap na borda do nó
- [`handleCalculation.ts`](https://github.com/davidpestilli/flow_maker/blob/main/src/utils/edge/handleCalculation.ts) — geometria de handles

## Sandbox legado

[`public/sandbox-edge-v2/`](https://github.com/davidpestilli/flow_maker/tree/main/public/sandbox-edge-v2) — protótipo HTML usado no estudo de migração ([`ESTUDO_MIGRACAO_SISTEMA_CONEXOES.md`](https://github.com/davidpestilli/flow_maker/blob/main/ESTUDO_MIGRACAO_SISTEMA_CONEXOES.md)). O app de produção usa a implementação em React, não o sandbox.

## Dicas de operação

1. Após conectar, arraste **P2** para ajustar o caminho sem quebrar o tipo da aresta (correção v2.0).
2. Use **Alinhar conexões** para recalcular rotas em lote.
3. Evite misturar JSON manual antigo com `draggableStep` — o carregador força `smartEdge`.

## Scripts de layout (Mermaid)

Em `scripts/`:

- `test-layout-nape.mjs` — teste de layout a partir de Mermaid (cenário NAPE)
- `lib/mermaidFlowLayout.mjs` — biblioteca de posicionamento
- `create-teste-v2-flow.mjs` — seed de fluxo de teste no Supabase (requer service role local)

Úteis para reproduzir diagramas grandes fora da UI.