// hooks/useEditHandlers.ts - Corrigido
import React, { useCallback } from 'react';
import type { Node, Edge, OnConnect, Connection } from 'reactflow';
import { addEdge, MarkerType } from 'reactflow';
import { ContainerUtils, Z_INDEX_CONFIG } from '../types/containers';
import { defaultEdgeType } from '../config/reactFlowConfig';

interface UseEditHandlersProps {
  isEditMode: boolean;
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  setEdges: React.Dispatch<React.SetStateAction<Edge[]>>;
  containerLogic: any;
  reactFlowWrapper: React.RefObject<HTMLDivElement | null>; // ✅ CORRIGIDO: Aceitar null
}

export const useEditHandlers = ({
  isEditMode,
  setNodes,
  setEdges,
  containerLogic,
  reactFlowWrapper
}: UseEditHandlersProps) => {

  // NOVO: Handler para conexões (apenas no modo de edição)
  const onConnect: OnConnect = useCallback(
    (params: Edge | Connection) => {
      if (isEditMode) {
        // Criar nova edge com zIndex configurado
        const newEdge = {
          ...params,
          id: 'id' in params ? params.id : `edge-${Date.now()}`,
          type: defaultEdgeType,
          zIndex: 5, // ← ADICIONAR Z-INDEX AQUI
          style: { 
            stroke: '#374151', 
            strokeWidth: 2 
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
            color: '#374151',
          }
        };
        
        setEdges((eds) => addEdge(newEdge, eds));
      }
    },
    [isEditMode, setEdges]
  );

  // NOVO: Handler para drop (criação de novos nós, incluindo containers)
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!isEditMode) return; // Só permitir drop no modo de edição

      // ✅ CORRIGIDO: Verificação segura do ref
      const reactFlowBounds = reactFlowWrapper.current?.getBoundingClientRect();
      const nodeType = event.dataTransfer.getData('application/reactflow');

      if (!nodeType || !reactFlowBounds) return;

      const position = {
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      };

      // NOVO: Criar configuração do nó baseada no tipo (incluindo containers)
      let newNodeData: any = {
        label: nodeType,
        text: nodeType,
        backgroundColor: '#ffffff',
        borderColor: '#d1d5db',
        textColor: '#374151',
        fontSize: 14,
        fontWeight: 'normal',
        padding: 12,
        borderRadius: 8,
        borderWidth: 2,
        hasShadow: true,
        shadowOpacity: 0.1,
        nodeOpacity: 1,
        textAlign: 'center',
        width: 156,
        height: 156,
        resizable: true
      };

      // NOVO: Configurações específicas para containers
      if (ContainerUtils.isContainerType(nodeType)) {
        const containerData = ContainerUtils.createDefaultContainerData(nodeType);
        newNodeData = {
          ...newNodeData,
          containerData,
          width: containerData.minWidth,
          height: containerData.minHeight,
          zIndex: Z_INDEX_CONFIG.CONTAINERS
        };
      }

      const newNode: Node = {
        id: `${nodeType}-${Date.now()}`,
        type: ContainerUtils.isContainerType(nodeType) ? nodeType : 'custom',
        position,
        data: newNodeData,
        zIndex: ContainerUtils.isContainerType(nodeType) ? 
          Z_INDEX_CONFIG.CONTAINERS : Z_INDEX_CONFIG.NORMAL_NODES
      };

      setNodes((nds) => nds.concat(newNode));

      // NOVO: Auto-encaixe se for um nó normal sendo solto sobre um container
      if (!ContainerUtils.isContainerType(nodeType) && containerLogic) {
        // Aguardar um tick para garantir que o nó foi adicionado
        setTimeout(() => {
          containerLogic.autoSnapToContainer(newNode.id, position);
        }, 10);
      }
    },
    [isEditMode, setNodes, containerLogic, reactFlowWrapper] // ✅ ADICIONADO: reactFlowWrapper como dependência
  );

  // NOVO: Handler para drag over
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // NOVO: Handler para quando um nó é movido (para auto-encaixe)
  const handleNodeDragStop = useCallback((event: React.MouseEvent, node: Node) => {
    if (isEditMode && !ContainerUtils.isContainerType(node.data.label) && containerLogic) {
      
      // Podemos usar o event para modificar o comportamento com base em teclas de modificação
      const isShiftPressed = event.shiftKey;
      
      // Aplicar auto-encaixe quando nó é solto - comportamento modificado se Shift estiver pressionado
      containerLogic.autoSnapToContainer(
        node.id, 
        node.position,
        { snapToGrid: isShiftPressed } // exemplo de uso da informação do evento
      );
    }
  }, [isEditMode, containerLogic]);

  return {
    onConnect,
    onDrop,
    onDragOver,
    handleNodeDragStop
  };
};