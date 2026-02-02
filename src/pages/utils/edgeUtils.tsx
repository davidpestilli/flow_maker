import { useCallback } from "react";
import { addEdge, MarkerType, useReactFlow } from "reactflow";
import type { Edge, Connection } from "reactflow";
import { edgeTypes as configEdgeTypes, defaultEdgeType } from "../../config/reactFlowConfig";
import { calculateBlockedHandles } from "../../utils/edge/handleCalculation";

// ✅ Re-exportar edgeTypes da configuração central
export const edgeTypes = configEdgeTypes;

export const initialEdges: Edge[] = [];

export const useEdgeUtils = (setEdges: any) => {
  const { getNode } = useReactFlow();
  // Função para conectar nós
  const onConnect = useCallback(
    (params: Edge | Connection) => {
      if (!params.source || !params.target) {
        console.error('Invalid connection params:', params);
        return;
      }

      // Usar o tipo de edge baseado na configuração (sempre smartEdge)
      const edgeType = defaultEdgeType;
      
      // SmartEdge: definir connectionSide inicial baseado nos handles
      const connectionData = {
        connectionSide: 'side' as const,
        // isFocused será controlado pela seleção da edge
      };

      const newEdge: Edge = {
        id: `edge-${+new Date()}`,
        source: params.source,
        target: params.target,
        sourceHandle: params.sourceHandle || 'right',
        targetHandle: params.targetHandle || 'left',
        type: edgeType,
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
          ...connectionData,
          originalStroke: '#374151',
          originalStrokeWidth: 2,
          originalOpacity: 1,
          originalType: edgeType,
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
  const isValidConnection = useCallback((connection: Connection) => {
    const { source, target, sourceHandle, targetHandle } = connection;
    
    // Não permitir auto-conexão
    if (source === target) return false;
    
    // Verificar se o targetHandle está bloqueado
    const sourceNode = getNode(source);
    const targetNode = getNode(target);
    
    if (!sourceNode || !targetNode) return false;
    
    const blockedHandles = calculateBlockedHandles(targetNode, sourceNode, false);
    return !blockedHandles.includes(targetHandle as any);
  }, [getNode]);

  return {
    onConnect,
    isValidConnection
  };
};