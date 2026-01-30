import { useCallback } from "react";
import { addEdge, MarkerType } from "reactflow";
import type { Edge, Connection } from "reactflow";
import { DraggableStepEdge } from "../../components/edges/DraggableStepEdge";

// ✅ Mover edgeTypes para fora para evitar recriação
const EDGE_TYPES = {
  draggableStep: DraggableStepEdge,
};

export const edgeTypes = EDGE_TYPES;

export const initialEdges: Edge[] = [];

export const useEdgeUtils = (setEdges: any) => {
  // Função para conectar nós
  const onConnect = useCallback(
    (params: Edge | Connection) => {
      if (!params.source || !params.target) {
        console.error('Invalid connection params:', params);
        return;
      }

      const newEdge: Edge = {
        id: `edge-${+new Date()}`,
        source: params.source,
        target: params.target,
        sourceHandle: params.sourceHandle || null,
        targetHandle: params.targetHandle || null,
        type: 'draggableStep',
        animated: true,
        reconnectable: true,
        style: { 
          stroke: '#374151', 
          strokeWidth: 2,
          opacity: 1,
          cursor: 'pointer'
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          width: 20,
          height: 20,
          color: '#374151',
        },
        data: {
          controlPoints: [],
          canBeDragged: false,
          isDragging: false,
          originalStroke: '#374151',
          originalStrokeWidth: 2,
          originalOpacity: 1,
          originalType: 'smoothstep',
          originalAnimated: true,
          originalMarkerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#374151',
          }
        }
      };

      setEdges((edges: Edge[]) => addEdge(newEdge, edges));
    },
    [setEdges]
  );

  // Função personalizada para validar conexões
  const isValidConnection = useCallback(() => {
    return true;
  }, []);

  return {
    onConnect,
    isValidConnection
  };
};