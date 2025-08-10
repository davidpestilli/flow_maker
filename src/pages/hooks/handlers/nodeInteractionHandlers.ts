// handlers/nodeInteractionHandlers.ts - Responsável por todas as interações com nós (cliques, hover, mudanças)
import { useCallback } from "react";
import type { Node, Edge, NodeChange } from "reactflow";

export const useNodeInteractionHandlers = (
  nodes: Node[],
  edges: Edge[],
  setNodes: any,
  setEdges: any,
  onNodeSelect: any,
  onEdgeSelect: any,
  detachableMode: boolean,
  draggedEdge: string | null,
  originalEdge: Edge | null,
  setDraggedEdge: any,
  setOriginalEdge: any,
  setHoveredNode: any,
  setMousePosition: any
) => {
  // Handler para cliques em nós
  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    event.stopPropagation();

    // Processar reconexão se estiver em modo de drag
    if (detachableMode && draggedEdge && originalEdge) {
      event.preventDefault();
      
      // Verificar o modo de reconexão primeiro
      const reconnectionMode = (originalEdge as any).reconnectionMode || 'target';
      
      console.log('🔍 Iniciando reconexão:', {
        edgeId: draggedEdge,
        modo: reconnectionMode,
        novoNo: node.id,
        originalSource: originalEdge.source,
        originalTarget: originalEdge.target
      });
      
      // Validação inteligente de auto-conexão baseada no modo
      let isInvalidConnection = false;
      let invalidReason = '';
      
      if (reconnectionMode === 'source') {
        // Reconectando origem: não pode conectar ao próprio target original
        if (node.id === originalEdge.target) {
          isInvalidConnection = true;
          invalidReason = 'Não é possível conectar a origem ao mesmo nó que já é o destino';
        }
      } else {
        // Reconectando destino: não pode conectar ao próprio source original  
        if (node.id === originalEdge.source) {
          isInvalidConnection = true;
          invalidReason = 'Não é possível conectar o destino ao mesmo nó que já é a origem';
        }
      }
      
      if (isInvalidConnection) {
        console.log('❌', invalidReason);
        return;
      }
      
      // Verificar se já existe conexão baseada no modo de reconexão
      let existingConnection;
      if (reconnectionMode === 'source') {
        // Verificar se já existe conexão do novo nó para o target original
        existingConnection = edges.find(e => 
          e.source === node.id && e.target === originalEdge.target
        );
      } else {
        // Verificar se já existe conexão do source original para o novo nó
        existingConnection = edges.find(e => 
          e.source === originalEdge.source && e.target === node.id
        );
      }
      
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
      const handleThreshold = 50; // Aumentado para melhor detecção
      
      // Calcular distâncias para cada handle (posicionamento baseado no CSS)
      const handles = {
        top: { x: centerX, y: -30, id: 'top' },      // Handle posicionado acima do nó
        right: { x: rect.width + 30, y: centerY, id: 'right' }, // Handle posicionado à direita
        bottom: { x: centerX, y: rect.height + 30, id: 'bottom' }, // Handle posicionado abaixo
        left: { x: -30, y: centerY, id: 'left' }     // Handle posicionado à esquerda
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
      
      // CORREÇÃO: Sempre permitir escolher qualquer handle, não apenas os próximos
      // Se não clicou próximo de um handle específico, determinar baseado na região do clique
      if (closestHandle) {
        targetHandle = closestHandle;
        console.log(`🎯 Conectando no handle específico: ${targetHandle}`);
      } else {
        // Determinar handle baseado na região do clique no nó
        const relativeX = (clickX - centerX) / centerX; // -1 a 1
        const relativeY = (clickY - centerY) / centerY; // -1 a 1
        
        // Determinar qual região teve o clique
        const absX = Math.abs(relativeX);
        const absY = Math.abs(relativeY);
        
        if (absX > absY) {
          // Clique mais horizontal
          targetHandle = relativeX > 0 ? 'right' : 'left';
        } else {
          // Clique mais vertical
          targetHandle = relativeY > 0 ? 'bottom' : 'top';
        }
        
        console.log(`🎯 Handle detectado pela região do clique: ${targetHandle} (x: ${relativeX.toFixed(2)}, y: ${relativeY.toFixed(2)})`);
      }
      
      // Validar se o handle escolhido é válido para este tipo de nó
      const validHandles = ['top', 'right', 'bottom', 'left'];
      if (!validHandles.includes(targetHandle)) {
        console.warn(`⚠️ Handle inválido: ${targetHandle}, usando 'left' como padrão`);
        targetHandle = 'left'; // Fallback seguro
      }
      
      console.log('🔄 Modo de reconexão detectado:', reconnectionMode);
      
      // Criar nova edge reconectada baseada no modo
      let reconnectedEdge: Edge;
      
      if (reconnectionMode === 'source') {
        // Reconectar a ORIGEM da edge
        reconnectedEdge = {
          ...originalEdge,
          source: node.id,
          sourceHandle: targetHandle // O handle onde o usuário clicou no novo nó
        };
        console.log('✅ Reconectando ORIGEM da edge:', {
          de: originalEdge.source,
          para: node.id,
          mantendoDestino: originalEdge.target,
          sourceHandle: targetHandle
        });
      } else {
        // Reconectar o DESTINO da edge (comportamento padrão)
        reconnectedEdge = {
          ...originalEdge,
          target: node.id,
          targetHandle: targetHandle // Handle específico escolhido pelo usuário
        };
        console.log('✅ Reconectando DESTINO da edge:', {
          mantendoOrigem: originalEdge.source,
          de: originalEdge.target,
          para: node.id,
          targetHandle: targetHandle
        });
      }
      
      // Limpar o modo de reconexão da edge
      delete (reconnectedEdge as any).reconnectionMode;
      
      console.log('✅ Edge reconectada:', {
        modo: reconnectionMode,
        edgeId: draggedEdge,
        novoNo: node.id,
        handle: targetHandle,
        originalSource: originalEdge.source,
        originalTarget: originalEdge.target,
        newSource: reconnectedEdge.source,
        newTarget: reconnectedEdge.target,
        clickPosition: { x: clickX, y: clickY }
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
      // Verificar modo de reconexão e validar target apropriado
      const reconnectionMode = (originalEdge as any).reconnectionMode || 'target';
      
      let isValidTarget = false;
      
      if (reconnectionMode === 'source') {
        // Para reconexão de origem: qualquer nó exceto o destino atual
        isValidTarget = node.id !== originalEdge.target;
      } else {
        // Para reconexão de destino: qualquer nó exceto a origem atual
        isValidTarget = node.id !== originalEdge.source;
      }
      
      if (isValidTarget) {
        setHoveredNode(node.id);
        console.log('🎯 Hover válido:', { 
          modo: reconnectionMode, 
          novoNo: node.id, 
          original: reconnectionMode === 'source' ? originalEdge.target : originalEdge.source 
        });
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

  return {
    handleNodeClick,
    handleNodeMouseEnter,
    handleNodeMouseLeave,
    handleNodesChange
  };
};