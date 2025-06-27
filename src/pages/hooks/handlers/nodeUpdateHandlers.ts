// handlers/nodeUpdateHandlers.ts - Responsável por todas as atualizações de nós e edges
import { useCallback } from "react";
import type { Node, Edge } from "reactflow";
import type { ContainerData } from '../../../types/containers';

export const useNodeUpdateHandlers = (setNodes: any, setEdges: any) => {
  // Callback para atualização de texto inline
  const handleNodeTextUpdate = useCallback((nodeId: string, newText: string) => {
    setNodes((nodes: Node[]) =>
      nodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                text: newText,
              },
            }
          : node
      )
    );
  }, [setNodes]);

  const handleContainerDataUpdate = useCallback((nodeId: string, newContainerData: ContainerData) => {
    setNodes((nodes: Node[]) =>
      nodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                containerData: newContainerData,
                text: newContainerData.title,
              },
            }
          : node
      )
    );
  }, [setNodes]);

  // Função para atualizar nós
  const handleUpdateNode = useCallback((nodeId: string, updates: any) => {
    setNodes((nds: Node[]) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          const updatedNode = { ...node, data: { ...node.data, ...updates } };
          return updatedNode;
        }
        return node;
      })
    );
  }, [setNodes]);

  // Função para atualizar edges
  const handleUpdateEdge = useCallback((edgeId: string, updates: any) => {
    setEdges((eds: Edge[]) =>
      eds.map((edge) => {
        if (edge.id === edgeId) {
          const updatedEdge = { 
            ...edge, 
            ...updates,
            style: edge.style ? { ...edge.style, ...updates.style } : updates.style,
            markerEnd: updates.markerEnd === null ? undefined : 
              (updates.markerEnd ? 
                (edge.markerEnd && typeof edge.markerEnd === 'object' && typeof updates.markerEnd === 'object' ? 
                  { ...edge.markerEnd, ...updates.markerEnd } : 
                  updates.markerEnd) 
                : edge.markerEnd),
            markerStart: updates.markerStart === null ? undefined :
              (updates.markerStart ? 
                (edge.markerStart && typeof edge.markerStart === 'object' && typeof updates.markerStart === 'object' ? 
                  { ...edge.markerStart, ...updates.markerStart } : 
                  updates.markerStart) 
                : edge.markerStart),
            data: {
              ...edge.data,
              controlPoints: updates.controlPoints !== undefined ? 
                updates.controlPoints : 
                edge.data?.controlPoints || [],
              canBeDragged: updates.canBeDragged !== undefined ? 
                updates.canBeDragged : 
                edge.data?.canBeDragged || false,
              isDragging: updates.isDragging !== undefined ? 
                updates.isDragging : 
                edge.data?.isDragging || false,
              originalStroke: updates.style?.stroke || edge.data?.originalStroke || edge.style?.stroke,
              originalStrokeWidth: updates.style?.strokeWidth || edge.data?.originalStrokeWidth || edge.style?.strokeWidth,
              originalOpacity: updates.style?.opacity || edge.data?.originalOpacity || edge.style?.opacity,
              originalType: updates.type || edge.data?.originalType || edge.type,
              originalAnimated: updates.animated !== undefined ? updates.animated : edge.data?.originalAnimated,
              originalMarkerEnd: updates.markerEnd === null ? null : 
                (updates.markerEnd ? 
                  { ...edge.data?.originalMarkerEnd, ...updates.markerEnd } :
                  edge.data?.originalMarkerEnd),
              originalMarkerStart: updates.markerStart === null ? null :
                (updates.markerStart !== undefined ? 
                  updates.markerStart : 
                  edge.data?.originalMarkerStart),
              originalLabelStyle: updates.labelStyle ? 
                { ...edge.data?.originalLabelStyle, ...updates.labelStyle } :
                edge.data?.originalLabelStyle,
            }
          };

          return updatedEdge;
        }
        return edge;
      })
    );
  }, [setEdges]);

  return {
    handleNodeTextUpdate,
    handleContainerDataUpdate,
    handleUpdateNode,
    handleUpdateEdge
  };
};