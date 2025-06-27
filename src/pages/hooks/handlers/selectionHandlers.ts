// handlers/selectionHandlers.ts - Responsável pela lógica de seleção múltipla e individual
import { useCallback } from "react";
import type { Node } from "reactflow";

export const useSelectionHandlers = (
  nodes: Node[],
  setNodes: any,
  onNodeSelect: any,
  onEdgeSelect: any,
  onMultipleNodesSelect: any,
  onMultipleEdgesSelect: any
) => {
  // Handler para mudanças de seleção múltipla
  const handleSelectionChange = useCallback((selectedElements: any) => {
    const selectedNodes = selectedElements.nodes || [];
    const selectedEdges = selectedElements.edges || [];
    
    // Notificar callbacks se existirem
    if (typeof onMultipleNodesSelect === 'function') {
      onMultipleNodesSelect(selectedNodes);
    }
    if (typeof onMultipleEdgesSelect === 'function') {
      onMultipleEdgesSelect(selectedEdges);
    }
    
    // Lógica de seleção individual
    if (selectedNodes.length === 1 && selectedEdges.length === 0) {
      onNodeSelect(selectedNodes[0]);
      onEdgeSelect(null);
    } else if (selectedEdges.length === 1 && selectedNodes.length === 0) {
      onEdgeSelect(selectedEdges[0]);
      onNodeSelect(null);
    } else if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      onNodeSelect(null);
      onEdgeSelect(null);
    } else {
      // Múltiplos elementos selecionados - limpar seleção individual
      onNodeSelect(null);
      onEdgeSelect(null);
    }
  }, [onNodeSelect, onEdgeSelect, onMultipleNodesSelect, onMultipleEdgesSelect]);

  return {
    handleSelectionChange
  };
};