// hooks/useRouteHandlers.ts - Handlers para navegação e roteamento
import { useCallback } from "react";
import type { Node, Edge } from "reactflow";

interface RouteHandlersProps {
  setCurrentRoute: (route: 'creator' | 'publisher' | 'public-view') => void;
  setPublicFlowId: (id: string | null) => void;
  setActiveTab: (tab: 'creator' | 'publisher') => void;
  setSelectedNode: (node: Node | null) => void;
  setSelectedEdge: (edge: Edge | null) => void;
  setSelectedNodes: (nodes: Node[]) => void;
  setSelectedEdges: (edges: Edge[]) => void;
  setShowAIGenerator: (show: boolean) => void;
  setAiModalManuallyClosed: (closed: boolean) => void;
  currentNodes: Node[];
  editingFlowId: string | null;
  aiModalManuallyClosed: boolean;
  currentRoute: 'creator' | 'publisher' | 'public-view';
}

export const useRouteHandlers = ({
  setCurrentRoute,
  setPublicFlowId,
  setActiveTab,
  setSelectedNode,
  setSelectedEdge,
  setSelectedNodes,
  setSelectedEdges,
  setShowAIGenerator,
  setAiModalManuallyClosed,
  currentNodes,
  editingFlowId,
  aiModalManuallyClosed,
  currentRoute
}: RouteHandlersProps) => {

  // =============== FUNÇÃO PARA VOLTAR DO MODO PÚBLICO ===============
  const handleBackFromPublicView = useCallback(() => {
    setCurrentRoute('publisher');
    setPublicFlowId(null);
    // Limpar hash e atualizar URL
    window.location.hash = '';
    window.history.pushState({}, '', window.location.origin + window.location.pathname);
  }, [setCurrentRoute, setPublicFlowId]);

  // =============== HANDLER PARA MUDANÇA DE ABA ===============
  const handleTabChange = useCallback((tab: 'creator' | 'publisher') => {
    setActiveTab(tab);

    // Sincronizar currentRoute com activeTab (exceto public-view)
    if (currentRoute !== 'public-view') {
      setCurrentRoute(tab);
    }
    
    // Limpar seleções quando trocar de aba
    setSelectedNode(null);
    setSelectedEdge(null);
    setSelectedNodes([]);
    setSelectedEdges([]);

    // Só mostrar AI Generator se não foi fechado manualmente
    if (tab === 'creator' && currentNodes.length === 0 && !editingFlowId && !aiModalManuallyClosed) {
      setShowAIGenerator(true);
    }
    
    // Resetar AI modal quando mudar para Publisher
    if (tab === 'publisher') {
      setAiModalManuallyClosed(false);
    }
  }, [
    setActiveTab,
    currentRoute,
    setCurrentRoute,
    setSelectedNode,
    setSelectedEdge,
    setSelectedNodes,
    setSelectedEdges,
    currentNodes.length,
    editingFlowId,
    aiModalManuallyClosed,
    setShowAIGenerator
  ]);

  return {
    handleBackFromPublicView,
    handleTabChange
  };
};