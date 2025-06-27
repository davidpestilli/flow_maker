// handlers/edgeInteractionHandlers.ts - Responsável por todas as interações com edges (cliques, seleção, desacoplamento)
import { useCallback } from "react";
import type { Node, Edge } from "reactflow";

export const useEdgeInteractionHandlers = (
  setNodes: any,
  setEdges: any,
  onNodeSelect: any,
  onEdgeSelect: any,
  detachableMode: boolean,
  draggedEdge: string | null,
  setDraggedEdge: any,
  setOriginalEdge: any,
  setMousePosition: any
) => {
  // Handler para cliques em edges
  const handleEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    console.log('🔗 Edge clicada - DEBUG:', {
      edgeId: edge.id,
      detachableMode,
      draggedEdge: !!draggedEdge
    });

    event.stopPropagation();

    // Processar desacoplamento se estiver em modo detachable
    if (detachableMode && !draggedEdge) {
      event.preventDefault();
      
      console.log('✅ Iniciando desacoplamento da edge:', edge.id);
      
      // Remover edge do canvas e iniciar modo de drag
      setEdges((eds: Edge[]) => {
        console.log('📝 Removendo edge do canvas');
        return eds.filter(e => e.id !== edge.id);
      });
      setDraggedEdge(edge.id);
      setOriginalEdge(edge);
      
      // Capturar posição inicial do mouse
      setMousePosition({
        x: event.clientX,
        y: event.clientY
      });
      
      return;
    }
    
    // Lógica original de seleção
    onEdgeSelect(edge);
    onNodeSelect(null);
    
    // Desselecionar todos os nós
    setNodes((nds: Node[]) =>
      nds.map((n) => ({
        ...n,
        selected: false,
      }))
    );
    
    setEdges((eds: Edge[]) =>
      eds.map((e) => ({
        ...e,
        selected: e.id === edge.id,
        type: e.id === edge.id ? e.type : (e.data?.originalType || e.type || 'smoothstep'),
        animated: e.id === edge.id ? e.animated : (e.data?.originalAnimated !== undefined ? e.data.originalAnimated : e.animated),
        style: {
          ...e.style,
          stroke: e.id === edge.id ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
          strokeWidth: e.id === edge.id ? 4 : (e.data?.originalStrokeWidth || e.style?.strokeWidth || 2),
          opacity: e.id === edge.id ? e.style?.opacity : (e.data?.originalOpacity || e.style?.opacity || 1),
        },
        markerEnd: e.markerEnd ? 
          (typeof e.markerEnd === 'object' ? {
            ...e.markerEnd,
            color: e.id === edge.id ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
          } : e.markerEnd)
          : e.markerEnd,
        markerStart: e.markerStart ? 
          (typeof e.markerStart === 'object' ? {
            ...e.markerStart,
            color: e.id === edge.id ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
          } : e.markerStart)
          : e.markerStart,
        labelStyle: e.id === edge.id ? 
          e.labelStyle : 
          (e.data?.originalLabelStyle || e.labelStyle || { fill: '#374151' }),
      }))
    );
  }, [detachableMode, draggedEdge, setEdges, onNodeSelect, onEdgeSelect, setNodes, setDraggedEdge, setOriginalEdge, setMousePosition]);

  return {
    handleEdgeClick
  };
};