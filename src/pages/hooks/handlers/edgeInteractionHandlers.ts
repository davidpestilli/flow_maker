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

    if (detachableMode && !draggedEdge) {
      event.stopPropagation();
      event.preventDefault();

      const edgeWithMode = { ...edge, reconnectionMode: modeToUse };

      setEdges((eds: Edge[]) => eds.filter((e) => e.id !== edge.id));
      setDraggedEdge(edge.id);
      setOriginalEdge(edgeWithMode);
      setMousePosition({ x: event.clientX, y: event.clientY });
      return;
    }

    onEdgeSelect(edge);
    onNodeSelect(null);

    setNodes((nds: Node[]) => nds.map((n) => ({ ...n, selected: false })));
    setEdges((eds: Edge[]) =>
      eds.map((e) => ({
        ...e,
        selected: e.id === edge.id,
      }))
    );
  }, [
    detachableMode,
    draggedEdge,
    reconnectionMode,
    setEdges,
    onNodeSelect,
    onEdgeSelect,
    setNodes,
    setDraggedEdge,
    setOriginalEdge,
    setMousePosition,
  ]);

  // Handler para cliques em edges (versão original que usa o modo global)
  const handleEdgeClick = useCallback(
    (event: React.MouseEvent, edge: Edge) => handleEdgeClickWithMode(event, edge),
    [handleEdgeClickWithMode]
  );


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