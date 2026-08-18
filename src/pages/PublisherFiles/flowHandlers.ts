// PainelResumo/flowHandlers.ts - Handlers de Fluxos CORRIGIDO
import { useCallback } from 'react';
import type { PublishedFlow } from '../../hooks/useAppState';
import { HtmlDocumentService } from '../../services/htmlDocumentService';

export function clonePublishedFlow(originalFlow: PublishedFlow): PublishedFlow {
  const nodes = Array.isArray(originalFlow.nodes) ? originalFlow.nodes : [];
  const edges = Array.isArray(originalFlow.edges) ? originalFlow.edges : [];

  const clonedNodes = nodes.map(node => ({
    ...node,
    id: HtmlDocumentService.generateDocumentId(),
    selected: false,
    dragging: false,
  }));

  const nodeIdMap = new Map<string, string>();
  nodes.forEach((node, index) => {
    nodeIdMap.set(node.id, clonedNodes[index].id);
  });

  const clonedEdges = edges.map(edge => ({
    ...edge,
    id: HtmlDocumentService.generateDocumentId(),
    source: nodeIdMap.get(edge.source) || edge.source,
    target: nodeIdMap.get(edge.target) || edge.target,
    selected: false,
  }));

  return {
    ...originalFlow,
    id: HtmlDocumentService.generateDocumentId(),
    title: `${originalFlow.title} (Cópia)`,
    nodes: clonedNodes,
    edges: clonedEdges,
    publishedAt: new Date(),
    isPublic: false,
    folderId: null,
  };
}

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
    if (!flowId) {
      return;
    }
    
    if (!onEditFlow) {
      alert('Erro: Função de edição não está disponível');
      return;
    }
    
    onEditFlow(flowId);
  }, [onEditFlow]);

  const handleCloneFlow = useCallback(async (originalFlow: PublishedFlow) => {
    try {
      const clonedFlow = clonePublishedFlow(originalFlow);

      if (onCloneFlow) {
        onCloneFlow(clonedFlow);
      }

      alert(`✅ Fluxograma "${originalFlow.title}" clonado com sucesso!\n\n📝 O clone foi criado como "${clonedFlow.title}"`);
    } catch (error) {
      console.error('Erro ao clonar fluxograma:', error);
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