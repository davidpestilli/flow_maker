// handlers/selectionHandlers.ts - Responsável pela lógica de seleção múltipla e individual
import { useCallback } from "react";
import type { Node, Edge } from "reactflow";

export const useSelectionHandlers = (
  onNodeSelect: (node: Node | null) => void,
  onEdgeSelect: (edge: Edge | null) => void,
  onMultipleNodesSelect: ((nodes: Node[]) => void) | undefined,
  onMultipleEdgesSelect: ((edges: Edge[]) => void) | undefined
) => {
  const handleSelectionChange = useCallback((selectedElements: { nodes?: Node[]; edges?: Edge[] }) => {
    const selectedNodes = selectedElements.nodes || [];
    const selectedEdges = selectedElements.edges || [];

    if (typeof onMultipleNodesSelect === 'function') {
      onMultipleNodesSelect(selectedNodes);
    }
    if (typeof onMultipleEdgesSelect === 'function') {
      onMultipleEdgesSelect(selectedEdges);
    }

    if (selectedNodes.length === 1 && selectedEdges.length === 0) {
      onNodeSelect(selectedNodes[0]);
      onEdgeSelect(null);
    } else if (selectedEdges.length === 1 && selectedNodes.length === 0) {
      onEdgeSelect(selectedEdges[0]);
      onNodeSelect(null);
    } else if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      // Não limpar aqui: clique no pane (handlePaneClick) e Escape tratam deseleção.
      // Evita corrida com onNodeClick que zerava a seleção antes de abrir a edição.
    } else {
      onNodeSelect(null);
      onEdgeSelect(null);
    }
  }, [onNodeSelect, onEdgeSelect, onMultipleNodesSelect, onMultipleEdgesSelect]);

  return {
    handleSelectionChange
  };
};
