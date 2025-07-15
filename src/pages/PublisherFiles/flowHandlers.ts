// PainelResumo/flowHandlers.ts - Handlers de Fluxos CORRIGIDO
import { useCallback } from 'react';
// 🔧 CORRIGIDO - Import correto do PublishedFlow
import type { PublishedFlow } from '../../hooks/useAppState';

export interface FlowHandlersProps {
  setViewingFlow: (flow: PublishedFlow | null) => void;
  onEditFlow?: (flowId: string) => void;
  onCloneFlow?: (clonedFlow: PublishedFlow) => void;
  onDeleteFlow?: (flowId: string) => void;
  // 🔧 REMOVIDO publishedFlows para evitar erro
  onUpdateFlowPublicStatus?: (flowId: string, isPublic: boolean) => void;
}

export interface FlowHandlersHook {
  handleViewFlow: (flow: PublishedFlow) => void;
  handleEditFlow: (flowId: string) => void;
  handleCloneFlow: (originalFlow: PublishedFlow) => Promise<void>;
  handleDeleteLocalFlow: (flowId: string) => void;
  handleToggleFlowPublic: (flowId: string, isPublic: boolean) => void;
}

export const useFlowHandlers = ({
  setViewingFlow,
  onEditFlow,
  onCloneFlow,
  onDeleteFlow,
  onUpdateFlowPublicStatus
}: FlowHandlersProps): FlowHandlersHook => {

  const handleViewFlow = useCallback((flow: PublishedFlow) => {
    setViewingFlow(flow);
  }, [setViewingFlow]);

  const handleEditFlow = useCallback((flowId: string) => {
    console.log('📝 Publisher: Solicitando edição do fluxo:', flowId);
    
    if (!flowId) {
      console.error('❌ ID do fluxo inválido');
      return;
    }
    
    if (!onEditFlow) {
      console.error('❌ Função onEditFlow não disponível');
      alert('Erro: Função de edição não está disponível');
      return;
    }
    
    console.log('⚡ Chamando onEditFlow...');
    onEditFlow(flowId);
  }, [onEditFlow]);

  const handleCloneFlow = useCallback(async (originalFlow: PublishedFlow) => {
    console.log('📄 Publisher: Iniciando clonagem do fluxo:', originalFlow.id);
    
    try {
      // Gerar ID único para o clone
      const cloneId = `flow-${Date.now()}-clone`;
      
      // Criar cópia com novos IDs para nós e edges
      const clonedNodes = originalFlow.nodes.map(node => ({
        ...node,
        id: `${node.id}-clone-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        selected: false,
        dragging: false
      }));

      // Mapear edges para usar os novos IDs dos nós
      const nodeIdMap = new Map();
      originalFlow.nodes.forEach((node, index) => {
        nodeIdMap.set(node.id, clonedNodes[index].id);
      });

      const clonedEdges = originalFlow.edges.map(edge => ({
        ...edge,
        id: `${edge.id}-clone-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        source: nodeIdMap.get(edge.source) || edge.source,
        target: nodeIdMap.get(edge.target) || edge.target,
        selected: false
      }));

      // Criar o flow clonado
      const clonedFlow: PublishedFlow = {
        ...originalFlow,
        id: cloneId,
        title: `${originalFlow.title} (Cópia)`,
        nodes: clonedNodes,
        edges: clonedEdges,
        publishedAt: new Date(),
        isPublic: false, // Clones começam como privados
        folderId: null // 🆕 Clones vão para Raiz por padrão
      };

      console.log('✅ Flow clonado criado:', clonedFlow);

      // Notificar o componente pai
      if (onCloneFlow) {
        onCloneFlow(clonedFlow);
      }

      // Feedback visual
      alert(`✅ Fluxograma "${originalFlow.title}" clonado com sucesso!\n\n📝 O clone foi criado como "${clonedFlow.title}"`);
      
    } catch (error) {
      console.error('❌ Erro ao clonar flow:', error);
      alert('❌ Erro ao clonar o fluxograma. Tente novamente.');
    }
  }, [onCloneFlow]);

  const handleDeleteLocalFlow = useCallback((flowId: string) => {
    if (onDeleteFlow) {
      onDeleteFlow(flowId);
    }
  }, [onDeleteFlow]);

  const handleToggleFlowPublic = useCallback((flowId: string, isPublic: boolean) => {
    if (onUpdateFlowPublicStatus) {
      onUpdateFlowPublicStatus(flowId, isPublic);
    }
  }, [onUpdateFlowPublicStatus]);

  return {
    handleViewFlow,
    handleEditFlow,
    handleCloneFlow,
    handleDeleteLocalFlow,
    handleToggleFlowPublic
  };
};