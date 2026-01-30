// handlers/canvasInteractionHandlers.ts - Responsável pelas interações com o canvas (cliques no fundo)
import { useCallback } from "react";
import type { Node, Edge } from "reactflow";

export const useCanvasInteractionHandlers = (
  draggedEdge: string | null,
  originalEdge: Edge | null,
  setEdges: any,
  setNodes: any,
  onNodeSelect: any,
  onEdgeSelect: any,
  setDraggedEdge: any,
  setOriginalEdge: any,
  setHoveredNode: any
) => {
  // Handler para cliques no pano de fundo
  const handlePaneClick = useCallback(() => {
    // Cancelar operação de reconexão se houver
    if (draggedEdge && originalEdge) {
      console.log('🚫 Cancelando reconexão via clique no canvas');
      setEdges((eds: Edge[]) => [...eds, originalEdge]);
      setDraggedEdge(null);
      setOriginalEdge(null);
      setHoveredNode(null);
      return;
    }

    // Limpar seleção individual
    onNodeSelect(null);
    onEdgeSelect(null);
    
    // Desselecionar todos os nós
    setNodes((nds: Node[]) =>
      nds.map((n) => ({
        ...n,
        selected: false,
      }))
    );
    
    // Desselecionar todos os edges e restaurar propriedades originais
    setEdges((eds: Edge[]) =>
      eds.map((edge) => {
        // Se a edge tem controlPoints, mantém como draggableStep para preservar a forma
        const hasControlPoints = edge.data?.controlPoints && edge.data.controlPoints.length > 0;
        
        return {
          ...edge,
          selected: false,
          type: hasControlPoints ? 'draggableStep' : (edge.data?.originalType || edge.type || 'smoothstep'),
          data: {
            ...edge.data,
            canBeDragged: hasControlPoints
          },
          animated: edge.data?.originalAnimated !== undefined ? edge.data.originalAnimated : edge.animated,
          style: {
            ...edge.style,
            stroke: edge.data?.originalStroke || edge.style?.stroke || '#374151',
            strokeWidth: edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2,
            opacity: edge.data?.originalOpacity || edge.style?.opacity || 1,
          },
          markerEnd: edge.markerEnd && typeof edge.markerEnd === 'object' ? {
            ...edge.markerEnd,
            color: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          } : edge.markerEnd,
          markerStart: edge.markerStart && typeof edge.markerStart === 'object' ? {
            ...edge.markerStart,
            color: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          } : edge.markerStart,
          labelStyle: edge.data?.originalLabelStyle || edge.labelStyle || { fill: '#374151' },
        };
      })
    );
  }, [draggedEdge, originalEdge, setEdges, onNodeSelect, onEdgeSelect, setNodes, setDraggedEdge, setOriginalEdge, setHoveredNode]);

  return {
    handlePaneClick
  };
};