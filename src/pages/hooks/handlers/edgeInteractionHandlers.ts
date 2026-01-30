// handlers/edgeInteractionHandlers.ts - Responsável por todas as interações com edges (cliques, seleção, desacoplamento)
import { useCallback, useEffect } from "react";
import type { Node, Edge } from "reactflow";
import { ReconnectionMode } from '../../../types/detachableConnections';

export const useEdgeInteractionHandlers = (
  setNodes: any,
  setEdges: any,
  onNodeSelect: any,
  onEdgeSelect: any,
  detachableMode: boolean,
  reconnectionMode: ReconnectionMode,
  draggedEdge: string | null,
  setDraggedEdge: any,
  setOriginalEdge: any,
  setMousePosition: any
) => {
  // Handler para cliques em edges com modo específico
  const handleEdgeClickWithMode = useCallback((event: React.MouseEvent, edge: Edge, specificMode?: ReconnectionMode) => {
    const modeToUse = specificMode || reconnectionMode;
    console.log('🔗 Edge clicada com modo específico - DEBUG:', {
      edgeId: edge.id,
      detachableMode,
      reconnectionMode,
      specificMode,
      modeToUse,
      draggedEdge: !!draggedEdge
    });

    event.stopPropagation();

    // Processar desacoplamento se estiver em modo detachable
    if (detachableMode && !draggedEdge) {
      event.preventDefault();
      
      console.log('✅ Iniciando desacoplamento da edge:', edge.id, 'modo:', modeToUse);
      
      // Armazenar o modo específico na edge removida
      const edgeWithMode = { ...edge, reconnectionMode: modeToUse };
      
      // Remover edge do canvas e iniciar modo de drag
      setEdges((eds: Edge[]) => {
        console.log('📝 Removendo edge do canvas');
        return eds.filter(e => e.id !== edge.id);
      });
      setDraggedEdge(edge.id);
      setOriginalEdge(edgeWithMode);
      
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
      eds.map((e) => {
        const isSelected = e.id === edge.id;
        // Se a edge tem controlPoints, mantém como draggableStep para preservar a forma
        const hasControlPoints = e.data?.controlPoints && e.data.controlPoints.length > 0;
        const shouldBeDraggable = isSelected || hasControlPoints;

        return {
          ...e,
          selected: isSelected,
          type: shouldBeDraggable ? 'draggableStep' : (e.data?.originalType || e.type || 'smoothstep'),
          data: {
            ...e.data,
            controlPoints: e.data?.controlPoints || [],
            canBeDragged: shouldBeDraggable,
            originalType: e.data?.originalType || (e.type !== 'draggableStep' ? e.type : 'smoothstep')
          },
          animated: isSelected ? e.animated : (e.data?.originalAnimated !== undefined ? e.data.originalAnimated : e.animated),
          style: {
            ...e.style,
            stroke: isSelected ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
            strokeWidth: isSelected ? 4 : (e.data?.originalStrokeWidth || e.style?.strokeWidth || 2),
            opacity: isSelected ? e.style?.opacity : (e.data?.originalOpacity || e.style?.opacity || 1),
          },
          markerEnd: e.markerEnd ? 
            (typeof e.markerEnd === 'object' ? {
              ...e.markerEnd,
              color: isSelected ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
            } : e.markerEnd)
            : e.markerEnd,
          markerStart: e.markerStart ? 
            (typeof e.markerStart === 'object' ? {
              ...e.markerStart,
              color: isSelected ? '#3b82f6' : (e.data?.originalStroke || e.style?.stroke || '#374151'),
            } : e.markerStart)
            : e.markerStart,
          labelStyle: isSelected ? 
            e.labelStyle : 
            (e.data?.originalLabelStyle || e.labelStyle || { fill: '#374151' }),
        };
      })
    );
  }, [detachableMode, draggedEdge, setEdges, onNodeSelect, onEdgeSelect, setNodes, setDraggedEdge, setOriginalEdge, setMousePosition]);

  // Handler para cliques em edges (versão original que usa o modo global)
  const handleEdgeClick = useCallback((event: React.MouseEvent, edge: Edge) => {
    return handleEdgeClickWithMode(event, edge);
  }, [handleEdgeClickWithMode]);


  // Listener para auto-detach evento
  useEffect(() => {
    const handleAutoDetach = (event: CustomEvent) => {
      const { edgeId, mode } = event.detail;
      console.log('🎯 Auto-detach disparado:', { edgeId, mode });
      
      // Encontrar a edge pelo ID
      setEdges((currentEdges: Edge[]) => {
        const targetEdge = currentEdges.find(e => e.id === edgeId);
        if (targetEdge && detachableMode) {
          console.log('✅ Executando auto-detach para edge:', edgeId);
          
          // Simular o clique na edge
          const fakeEvent = {
            preventDefault: () => {},
            stopPropagation: () => {},
            clientX: window.innerWidth / 2,
            clientY: window.innerHeight / 2
          } as any;
          
          handleEdgeClick(fakeEvent, targetEdge);
        }
        return currentEdges;
      });
    };

    window.addEventListener('auto-detach-edge', handleAutoDetach as EventListener);
    
    return () => {
      window.removeEventListener('auto-detach-edge', handleAutoDetach as EventListener);
    };
  }, [detachableMode, handleEdgeClick, setEdges]);

  return {
    handleEdgeClick,
    handleEdgeClickWithMode
  };
};