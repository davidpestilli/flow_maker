import { useState, useEffect, useCallback } from "react";
import type { Edge } from "reactflow";

export const useDetachableConnections = (setEdges: any) => {
  const [detachableMode, setDetachableMode] = useState(false);
  const [draggedEdge, setDraggedEdge] = useState<string | null>(null);
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [originalEdge, setOriginalEdge] = useState<Edge | null>(null);

  // Eventos globais simples para drag
  useEffect(() => {
    if (!draggedEdge) return;

    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY
      });
    };

    const handleMouseUp = () => {
      // Auto-cancelar se não conectou em um nó
      if (draggedEdge && originalEdge && !hoveredNode) {
        console.log('🚫 Cancelando reconexão - não conectado');
        setEdges((eds: Edge[]) => [...eds, originalEdge]);
        setDraggedEdge(null);
        setOriginalEdge(null);
        setHoveredNode(null);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggedEdge, originalEdge, hoveredNode, setEdges]);

  // Handler para teclas (ESC para cancelar)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && draggedEdge && originalEdge) {
        console.log('🚫 Cancelando reconexão via ESC');
        setEdges((eds: Edge[]) => [...eds, originalEdge]);
        setDraggedEdge(null);
        setOriginalEdge(null);
        setHoveredNode(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [draggedEdge, originalEdge, setEdges]);

  const cancelDetachableOperation = useCallback(() => {
    if (draggedEdge && originalEdge) {
      setEdges((eds: Edge[]) => [...eds, originalEdge]);
      setDraggedEdge(null);
      setOriginalEdge(null);
      setHoveredNode(null);
    }
  }, [draggedEdge, originalEdge, setEdges]);

  return {
    detachableMode,
    setDetachableMode,
    draggedEdge,
    setDraggedEdge,
    hoveredNode,
    setHoveredNode,
    mousePosition,
    setMousePosition,
    originalEdge,
    setOriginalEdge,
    cancelDetachableOperation
  };
};
