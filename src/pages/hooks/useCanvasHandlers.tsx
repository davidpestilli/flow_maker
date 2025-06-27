import { useCallback, useEffect } from "react";
import type { Node, Edge, NodeChange } from "reactflow";
import type { ContainerData } from '../../types/containers';

export const useCanvasHandlers = (
  nodes: Node[],
  edges: Edge[],
  setNodes: any,
  setEdges: any,
  onNodeSelect: any,
  onEdgeSelect: any,
  onMultipleNodesSelect: any,
  onMultipleEdgesSelect: any,
  onCanvasDataUpdate: any,
  detachableMode: boolean,
  draggedEdge: string | null,
  originalEdge: Edge | null,
  setDraggedEdge: any,
  setOriginalEdge: any,
  setHoveredNode: any,
  setMousePosition: any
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

  // Handler para cliques em nós
  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    event.stopPropagation();

    // Processar reconexão se estiver em modo de drag
    if (detachableMode && draggedEdge && originalEdge) {
      event.preventDefault();
      
      // Validar se pode reconectar (não pode conectar nó a ele mesmo)
      if (node.id === originalEdge.source) {
        console.log('❌ Não é possível conectar nó a ele mesmo');
        return;
      }
      
      // Verificar se já existe conexão
      const existingConnection = edges.find(e => 
        e.source === originalEdge.source && e.target === node.id
      );
      
      if (existingConnection) {
        console.log('❌ Já existe uma conexão entre estes nós');
        return;
      }

      // Detectar o handle mais próximo do clique
      const rect = event.currentTarget.getBoundingClientRect();
      const clickX = event.clientX - rect.left;
      const clickY = event.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Determinar qual handle está mais próximo do clique
      let targetHandle = null;
      const handleThreshold = 20; // pixels de tolerância
      
      // Calcular distâncias para cada handle
      const handles = {
        top: { x: centerX, y: 0, id: 'top' },
        right: { x: rect.width, y: centerY, id: 'right' }, 
        bottom: { x: centerX, y: rect.height, id: 'bottom' },
        left: { x: 0, y: centerY, id: 'left' }
      };
      
      let minDistance = Infinity;
      let closestHandle = null;
      
      Object.values(handles).forEach(handle => {
        const distance = Math.sqrt(
          Math.pow(clickX - handle.x, 2) + Math.pow(clickY - handle.y, 2)
        );
        
        if (distance < minDistance && distance <= handleThreshold) {
          minDistance = distance;
          closestHandle = handle.id;
        }
      });
      
      // Se não clicou próximo de um handle específico, usar conexão automática
      if (closestHandle) {
        targetHandle = closestHandle;
        console.log(`🎯 Conectando no handle específico: ${targetHandle}`);
      } else {
        console.log('🎯 Usando conexão automática (centro do nó)');
      }
      
      // Criar nova edge reconectada
      const reconnectedEdge: Edge = {
        ...originalEdge,
        target: node.id,
        targetHandle: targetHandle // null = automático, string = handle específico
      };
      
      console.log('✅ Reconectando edge:', {
        from: originalEdge.source,
        to: node.id,
        targetHandle: targetHandle,
        edgeId: draggedEdge,
        clickPosition: { x: clickX, y: clickY },
        detectedHandle: closestHandle
      });
      
      // Adicionar nova edge e limpar estado
      setEdges((eds: Edge[]) => [...eds, reconnectedEdge]);
      setDraggedEdge(null);
      setOriginalEdge(null);
      setHoveredNode(null);
      
      return;
    }
    
    onNodeSelect(node);
    onEdgeSelect(null);

    // Selecionar apenas o nó clicado
    setNodes((nds: Node[]) =>
      nds.map((n) => ({
        ...n,
        selected: n.id === node.id,
      }))
    );
    
    // Desselecionar todos os edges e restaurar propriedades originais
    setEdges((eds: Edge[]) =>
      eds.map((edge) => ({
        ...edge,
        selected: false,
        type: edge.data?.originalType || edge.type || 'smoothstep',
        animated: edge.data?.originalAnimated !== undefined ? edge.data.originalAnimated : edge.animated,
        style: {
          ...edge.style,
          stroke: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          strokeWidth: edge.data?.originalStrokeWidth || edge.style?.strokeWidth || 2,
          opacity: edge.data?.originalOpacity || edge.style?.opacity || 1,
        },
        markerEnd: edge.markerEnd ? 
          (typeof edge.markerEnd === 'object' && edge.markerEnd !== null ? {
            ...edge.markerEnd,
            color: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          } : edge.markerEnd)
          : edge.markerEnd,
        markerStart: edge.markerStart ? 
          (typeof edge.markerStart === 'object' && edge.markerStart !== null ? {
            ...edge.markerStart,
            color: edge.data?.originalStroke || edge.style?.stroke || '#374151',
          } : edge.markerStart)
          : edge.markerStart,
        labelStyle: edge.data?.originalLabelStyle || edge.labelStyle || { fill: '#374151' },
      }))
    );
  }, [detachableMode, draggedEdge, originalEdge, edges, setEdges, onNodeSelect, onEdgeSelect, setNodes, setDraggedEdge, setOriginalEdge, setHoveredNode]);

  // Handlers para hover em nós (modo desacoplável)
  const handleNodeMouseEnter = useCallback((event: React.MouseEvent, node: Node) => {
    if (detachableMode && draggedEdge && originalEdge) {
      // Validar se é um target válido
      if (node.id !== originalEdge.source) {
        setHoveredNode(node.id);
      }
    }
  }, [detachableMode, draggedEdge, originalEdge, setHoveredNode]);

  const handleNodeMouseLeave = useCallback(() => {
    if (detachableMode && draggedEdge) {
      setHoveredNode(null);
    }
  }, [detachableMode, draggedEdge, setHoveredNode]);

  // Handler para mudanças nos nós
  const handleNodesChange = useCallback((changes: NodeChange[]) => {
    setNodes((nds: Node[]) => {
      const updatedNodes = changes.reduce((acc, change) => {
        switch (change.type) {
          case 'position':
            return acc.map(node => 
              node.id === change.id 
                ? { ...node, position: change.position || node.position }
                : node
            );
          case 'dimensions':
            return acc.map(node => 
              node.id === change.id 
                ? { ...node, width: change.dimensions?.width, height: change.dimensions?.height }
                : node
            );
          case 'select':
            return acc.map(node => 
              node.id === change.id 
                ? { ...node, selected: change.selected }
                : node
            );
          case 'remove':
            return acc.filter(node => node.id !== change.id);
          default:
            return acc;
        }
      }, nds);
      return updatedNodes;
    });
    
    const selectionChange = changes.find(change => change.type === 'select');
    if (selectionChange && selectionChange.selected) {
      const selectedNode = nodes.find(n => n.id === selectionChange.id);
      if (selectedNode) {
        onNodeSelect(selectedNode);
      }
    }
  }, [setNodes, nodes, onNodeSelect]);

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
      eds.map((edge) => ({
        ...edge,
        selected: false,
        type: edge.data?.originalType || edge.type || 'smoothstep',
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
      }))
    );
  }, [draggedEdge, originalEdge, setEdges, onNodeSelect, onEdgeSelect, setNodes, setDraggedEdge, setOriginalEdge, setHoveredNode]);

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

  // Enviar dados do canvas para o App quando houver mudanças
  useEffect(() => {
    if (onCanvasDataUpdate) {
      onCanvasDataUpdate(nodes, edges);
    }
  }, [nodes, edges, onCanvasDataUpdate]);

  return {
    handleNodeTextUpdate,
    handleContainerDataUpdate,
    handleUpdateNode,
    handleUpdateEdge,
    handleNodeClick,
    handleNodeMouseEnter,
    handleNodeMouseLeave,
    handleNodesChange,
    handleEdgeClick,
    handlePaneClick,
    handleSelectionChange
  };
};