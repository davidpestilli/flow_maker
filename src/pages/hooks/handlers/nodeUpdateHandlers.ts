// handlers/nodeUpdateHandlers.ts - Responsável por todas as atualizações de nós e edges
import { useCallback } from "react";
import type { Node, Edge } from "reactflow";
import type { ContainerData } from '../../../types/containers';

export const useNodeUpdateHandlers = (
  setNodes: any, 
  setEdges: any,
  onNodeSelect?: (node: Node) => void, // ✅ Callback para re-seleção
  addToHistory?: () => void // ✅ Função para adicionar ao histórico
) => {
  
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

  // Handler para redimensionamento de TextBox
  const handleNodeResize = useCallback((nodeId: string, width: number, height: number) => {
    setNodes((nodes: Node[]) =>
      nodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              width,
              height,
              data: {
                ...node.data,
                width,
                height,
                lastUpdate: Date.now(), // Forçar re-render
              },
            }
          : node
      )
    );
  }, [setNodes]);

  // ✅ VERSÃO CORRIGIDA: handleContainerDataUpdate sem problemas de tipo
  const handleContainerDataUpdate = useCallback((nodeId: string, newContainerData: ContainerData) => {
    console.log('🔄 handleContainerDataUpdate:', { nodeId, newContainerData });
    
    // ✅ Usar closure para capturar o nó atualizado
    let nodeToReselect: Node | null = null;
    
    setNodes((prevNodes: Node[]) => {
      const updatedNodes = prevNodes.map((node) => {
        if (node.id === nodeId) {
          const updatedNode: Node = {
            ...node,
            ...(newContainerData.minWidth != null && { width: newContainerData.minWidth }),
            ...(newContainerData.minHeight != null && { height: newContainerData.minHeight }),
            data: {
              ...node.data,
              containerData: {
                ...(node.data.containerData || {}),
                ...newContainerData,
              },
              ...(newContainerData.minWidth != null && { width: newContainerData.minWidth }),
              ...(newContainerData.minHeight != null && { height: newContainerData.minHeight }),
              text: newContainerData.title !== undefined ? 
                newContainerData.title : 
                node.data.text,
              lastUpdate: Date.now(),
            },
          };
          
          // ✅ Capturar nó para re-seleção posterior
          nodeToReselect = updatedNode;
          return updatedNode;
        }
        return node;
      });
      
      console.log('✅ Nodes atualizados:', {
        nodeId,
        newLanesCount: nodeToReselect?.data.containerData?.lanes?.length || 0,
        timestamp: new Date().toISOString()
      });
      
      return updatedNodes;
    });

    // ✅ CRÍTICO: Re-selecionar o nó após atualização
    if (onNodeSelect && nodeToReselect) {
      setTimeout(() => {
        console.log('🎯 Forçando re-seleção do nó:', nodeToReselect?.id);
        onNodeSelect(nodeToReselect!);
      }, 50);
    }

  }, [setNodes, onNodeSelect]);

  // Função para atualizar nós (melhorada com tipos corretos)
  const handleUpdateNode = useCallback((nodeId: string, updates: any) => {
    // Adicionar ao histórico antes da mudança
    if (addToHistory) {
      addToHistory();
    }
    
    let nodeToReselect: Node | null = null;
    
    setNodes((prevNodes: Node[]) =>
      prevNodes.map((node) => {
        if (node.id === nodeId) {
          const updatedNode: Node = { 
            ...node, 
            data: { 
              ...node.data, 
              ...updates,
              lastUpdate: Date.now(), // ✅ Forçar re-render
            } 
          };
          
          // ✅ Capturar para re-seleção se necessário
          if (updatedNode.data.containerData) {
            nodeToReselect = updatedNode;
          }
          
          return updatedNode;
        }
        return node;
      })
    );

    // ✅ Re-selecionar se for um container
    if (onNodeSelect && nodeToReselect) {
      setTimeout(() => {
        console.log('🎯 Re-selecionando nó atualizado:', nodeToReselect?.id);
        onNodeSelect(nodeToReselect!);
      }, 50);
    }
  }, [setNodes, onNodeSelect]);

  // Função para atualizar edges (sem mudanças)
  const handleUpdateEdge = useCallback((edgeId: string, updates: any) => {
    // Adicionar ao histórico antes da mudança
    if (addToHistory) {
      addToHistory();
    }
    setEdges((prevEdges: Edge[]) =>
      prevEdges.map((edge) => {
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
              ...(updates.label !== undefined ? { label: updates.label } : {}),
              ...(updates.labelStyle ? {
                labelColor: typeof updates.labelStyle.fill === 'string'
                  ? updates.labelStyle.fill
                  : edge.data?.labelColor,
                labelFontSize: typeof updates.labelStyle.fontSize === 'number'
                  ? updates.labelStyle.fontSize
                  : edge.data?.labelFontSize,
                labelBold: updates.labelStyle.fontWeight !== undefined
                  ? updates.labelStyle.fontWeight === 'bold' || updates.labelStyle.fontWeight === 600
                  : edge.data?.labelBold,
                labelItalic: updates.labelStyle.fontStyle !== undefined
                  ? updates.labelStyle.fontStyle === 'italic'
                  : edge.data?.labelItalic,
                labelUnderline: updates.labelStyle.textDecoration !== undefined
                  ? updates.labelStyle.textDecoration === 'underline'
                  : edge.data?.labelUnderline,
              } : {}),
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
              lastUpdate: Date.now(), // ✅ Forçar re-render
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
    handleNodeResize,
    handleContainerDataUpdate,
    handleUpdateNode,
    handleUpdateEdge
  };
};