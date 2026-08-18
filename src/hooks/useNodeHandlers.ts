// hooks/useNodeHandlers.ts
import React, { useCallback } from 'react';
import type { Node } from 'reactflow';
import { ContainerUtils } from '../types/containers';
import type { ContainerData } from '../types/containers';
import type { ModalContent } from '../types/InteractiveFlowViewerTypes';
import type { FlowNavEntry } from '../types/flowNavigation';
import { toFlowNavEntry } from '../types/flowNavigation';

interface UseNodeHandlersProps {
  setNodes: React.Dispatch<React.SetStateAction<Node[]>>;
  publishedFlows: any[];
  isEditMode: boolean;
  setModalContent: (content: ModalContent) => void;
  setShowContentModal: (show: boolean) => void;
  setSelectedSubFlow?: (flow: any) => void;
  setShowSubFlowModal?: (show: boolean) => void;
  onOpenSubFlow?: (flow: FlowNavEntry) => void;
}

export const useNodeHandlers = ({
  setNodes,
  publishedFlows,
  isEditMode,
  setModalContent,
  setShowContentModal,
  setSelectedSubFlow,
  setShowSubFlowModal,
  onOpenSubFlow,
}: UseNodeHandlersProps) => {
  
  // Callback para atualização de texto inline no modo visualização
  const handleNodeTextUpdate = useCallback((nodeId: string, newText: string) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                text: newText,
                label: newText, // NOVO: Manter consistência para containers
              },
            }
          : node
      )
    );
  }, [setNodes]);

  // ✨ NOVA FUNÇÃO: Callback para atualização de dados de containers
  const handleContainerDataUpdate = useCallback((nodeId: string, newContainerData: ContainerData) => {
    setNodes((currentNodes) =>
      currentNodes.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                containerData: newContainerData,
                // Atualizar também o label/text para consistência
                label: newContainerData.title,
                text: newContainerData.title,
              },
            }
          : node
      )
    );
  }, [setNodes]);

  // ✅ CORREÇÃO PRINCIPAL: Handler para cliques em nós - remover bloqueio de containers
  const handleNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    event.stopPropagation();
    
    console.log('🖱️ Clique detectado no nó:', {
      nodeId: node.id,
      isEditMode,
      nodeData: node.data
    });
    
    // CORREÇÃO: Não processar cliques apenas no modo de edição (removido bloqueio de containers)
    if (isEditMode) {
      console.log('🔧 Modo de edição ativo - clique ignorado');
      return;
    }
    
    const nodeData = node.data;

    // CORREÇÃO: Verificar se o nó é interativo independente do tipo
    if (!nodeData.isInteractive || nodeData.actionType === 'none') {
      console.log('🔍 Nó não é interativo:', {
        nodeId: node.id,
        isInteractive: nodeData.isInteractive,
        actionType: nodeData.actionType,
        nodeType: node.type,
        nodeLabel: nodeData.label
      });
      return; // Nó não é clicável
    }

    console.log('🎯 Clique em nó interativo:', {
      nodeId: node.id,
      actionType: nodeData.actionType,
      isContainer: ContainerUtils.isContainerType(nodeData.label)
    });

    if (nodeData.actionType === 'custom') {
      // Verificar se há um link configurado primeiro
      const content = nodeData.customContent || {};
      
      if (content.linkUrl) {
        // Se há um link, abrir em nova aba em vez do modal
        window.open(content.linkUrl, '_blank', 'noopener,noreferrer');
        return; // Não abrir o modal
      }
      
      // Se não há link, mostrar conteúdo personalizado no modal
      setModalContent(content);
      setShowContentModal(true);
    } else if (nodeData.actionType === 'subflow') {
      // Mostrar sub-fluxograma
      const linkedFlow = publishedFlows.find(f => f.id === nodeData.linkedFlowId);
      
      if (linkedFlow) {
        console.log('📊 Abrindo sub-fluxograma:', linkedFlow.title);
        if (onOpenSubFlow) {
          onOpenSubFlow(toFlowNavEntry(linkedFlow));
        } else if (setSelectedSubFlow && setShowSubFlowModal) {
          setSelectedSubFlow(linkedFlow);
          setShowSubFlowModal(true);
        }
      } else {
        console.warn('⚠️ Sub-fluxograma não encontrado:', nodeData.linkedFlowId);
        alert('Sub-fluxograma não encontrado. Verifique se o fluxograma ainda existe.');
      }
    }
  }, [publishedFlows, isEditMode, setModalContent, setShowContentModal, setSelectedSubFlow, setShowSubFlowModal, onOpenSubFlow]);

  return {
    handleNodeTextUpdate,
    handleContainerDataUpdate,
    handleNodeClick
  };
};