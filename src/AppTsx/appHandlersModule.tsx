// AppTsx/appHandlersModule.tsx - Handlers e Lógica de Negócio
import { useCallback } from "react";
import type { Node, Edge } from "reactflow";
import { FlowService } from '../services/flowService';
import type { PublishedFlow } from "../hooks/useAppState";

export const AppHandlersModule = (appState: any) => {
  // =============== HANDLERS PRINCIPAIS ===============
  const handleNodeSelect = (node: Node | null) => {
    appState.setSelectedNode(node);
    if (node) {
      appState.setSelectedEdge(null);
    }
  };

  const handleEdgeSelect = (edge: Edge | null) => {
    appState.setSelectedEdge(edge);
    if (edge) {
      appState.setSelectedNode(null);
    }
  };

  const handleUpdateNode = (nodeId: string, updates: any) => {
    if (appState.updateNodeFuncRef.current) {
      appState.updateNodeFuncRef.current(nodeId, updates);
    }
  };

  const handleUpdateEdge = (edgeId: string, updates: any) => {
    if (appState.updateEdgeFuncRef.current) {
      appState.updateEdgeFuncRef.current(edgeId, updates);
    }
  };

  const setUpdateNodeFunc = (func: (nodeId: string, updates: any) => void) => {
    appState.updateNodeFuncRef.current = func;
  };

  const setUpdateEdgeFunc = (func: (edgeId: string, updates: any) => void) => {
    appState.updateEdgeFuncRef.current = func;
  };

  const setLoadCanvasDataFunc = (func: (nodes: Node[], edges: Edge[]) => void) => {
    appState.loadCanvasDataFuncRef.current = func;
    
    // Verificar se há dados pendentes para carregar
    if (appState.pendingFlowData && func) {
      func(appState.pendingFlowData.nodes, appState.pendingFlowData.edges);
      appState.setPendingFlowData(null);
    }
  };

  // =============== HANDLERS PARA TEMPLATES ===============
  const handleClearTemplate = () => {
    appState.clearTemplate();
    appState.setGlobalTemplate(null);
  };

  // =============== HANDLERS PARA ARQUIVOS ===============
  const handleFlowTitleChange = (title: string) => {
    appState.setFlowTitle(title);
  };

  // =============== FUNÇÃO DE PUBLICAÇÃO ===============
  const handlePublishFlow = async () => {
    let updatedFlowId: string | null = null;
    let newFlow: typeof appState.publishedFlows[0] | null = null;
    
// 1. PRIMEIRO: Publicação local (sempre funciona)
if (appState.editingFlowId) {
  // Se estamos editando, atualizar o fluxo existente
  updatedFlowId = appState.editingFlowId;
  
  appState.setPublishedFlows((prev: any[]) => {
    const updatedFlows = prev.map(flow => 
      flow.id === appState.editingFlowId 
        ? { ...flow, title: appState.flowTitle, nodes: appState.currentNodes, edges: appState.currentEdges }
        : flow
    );
    
    // NOVO: Reordenar para colocar o fluxo editado no topo
    const editedFlow = updatedFlows.find(flow => flow.id === appState.editingFlowId);
    const otherFlows = updatedFlows.filter(flow => flow.id !== appState.editingFlowId);
    
    return editedFlow ? [editedFlow, ...otherFlows] : updatedFlows;
  });
  
  appState.setEditingFlowId(null);
  newFlow = appState.publishedFlows.find((f: any) => f.id === updatedFlowId) || null;
  if (newFlow) {
    newFlow = { ...newFlow, title: appState.flowTitle, nodes: appState.currentNodes, edges: appState.currentEdges };
  }
} else {
  // Criar novo fluxo
  updatedFlowId = `flow-${Date.now()}`;
  newFlow = {
    id: updatedFlowId,
    title: appState.flowTitle,
    nodes: appState.currentNodes,
    edges: appState.currentEdges,
    publishedAt: new Date(),
    description: '',
    tags: [],
    category: 'general',
    isPublic: false,
    folderId: appState.currentFolderId // 🆕 Usar pasta atual em vez de sempre null
  };
  appState.setPublishedFlows((prev: any[]) => [newFlow!, ...prev]);
}

    // 2. SEGUNDO: Tentar salvamento automático no Supabase
    if (appState.supabaseConnected && newFlow) {
      try {
        const result = await FlowService.saveFlow(newFlow);
        
        if (result.success) {
          // ✅ SUCESSO COMPLETO
          appState.setPublishMessage("Fluxograma salvo e publicado com sucesso!");
          appState.setShowPublishSuccess(true);
        } else {
          // ❌ FALHA NO SALVAMENTO
          appState.setPublishMessage(
            "Fluxograma publicado localmente, mas não foi possível salvar no Supabase. " +
            "Tente salvar novamente pelo botão 'Salvar' no card do fluxo na aba Publisher."
          );
          appState.setShowPublishSuccess(true);
          console.warn('❌ Falha no salvamento Supabase:', result.error);
        }
      } catch (error) {
        // ❌ ERRO INESPERADO NO SALVAMENTO
        console.error('❌ Erro inesperado ao salvar no Supabase:', error);
        appState.setPublishMessage(
          "Fluxograma publicado localmente, mas ocorreu um erro ao salvar no Supabase. " +
          "Tente salvar novamente pelo botão 'Salvar' no card do fluxo na aba Publisher."
        );
        appState.setShowPublishSuccess(true);
      }
    } else {
      // 📋 SUPABASE NÃO CONECTADO
      if (!appState.supabaseConnected) {
        appState.setPublishMessage(
          "Fluxograma publicado localmente. Supabase não está conectado. " +
          "Configure a conexão e use o botão 'Salvar' no card do fluxo na aba Publisher para salvar na nuvem."
        );
      } else {
        appState.setPublishMessage("Fluxograma publicado com sucesso!");
      }
      appState.setShowPublishSuccess(true);
    }

    // 3. NOVO: COMPORTAMENTO APÓS SALVAR - Navegar para Publisher e destacar fluxo
if (appState.editingFlowId || updatedFlowId) {
  // Ir para aba Publisher
  appState.setActiveTab('publisher');
  appState.setCurrentRoute('publisher');
  
  // Destacar o fluxo atualizado
  appState.setHighlightedFlowId(updatedFlowId);
  
  // Remover destaque após 1 segundo
  setTimeout(() => {
    appState.setHighlightedFlowId(null);
  }, 1000);
}

// 4. LIMPAR FEEDBACK APÓS 5 SEGUNDOS
    setTimeout(() => {
      appState.setShowPublishSuccess(false);
      appState.setPublishMessage("");
    }, 5000);

    // 4. RESETAR TÍTULO
    appState.setFlowTitle("Novo Fluxograma");
  };

  // =============== FUNÇÕES PARA ATUALIZAÇÃO MÚLTIPLA ===============
  const handleUpdateMultipleNodes = (nodeIds: string[], updates: any) => {
    nodeIds.forEach(nodeId => {
      if (appState.updateNodeFuncRef.current) {
        appState.updateNodeFuncRef.current(nodeId, updates);
      }
    });
  };

  const handleUpdateMultipleEdges = (edgeIds: string[], updates: any) => {
    edgeIds.forEach(edgeId => {
      if (appState.updateEdgeFuncRef.current) {
        appState.updateEdgeFuncRef.current(edgeId, updates);
      }
    });
  };

  // =============== HANDLERS PARA SELEÇÃO MÚLTIPLA ===============
  const handleMultipleNodesSelect = (nodes: Node[]) => {
    appState.setSelectedNodes(nodes);
  };

  const handleMultipleEdgesSelect = (edges: Edge[]) => {
    appState.setSelectedEdges(edges);
  };

  // =============== HANDLER PARA MUDANÇA DE ABA ===============
  const handleTabChange = (tab: 'creator' | 'publisher') => {
    appState.routeHandleTabChange(tab);
  };

  // =============== HANDLER PARA ATUALIZAÇÃO DE DADOS DO CANVAS ===============
  const handleCanvasDataUpdate = (nodes: Node[], edges: Edge[]) => {
    appState.setCurrentNodes(nodes);
    appState.setCurrentEdges(edges);
  };

  // =============== HANDLERS PARA EDIÇÃO DE FLUXOS ===============
  const handleEditFlow = (flowId: string) => {
    const flow = appState.publishedFlows.find((f: any) => f.id === flowId);
    if (flow) {
      appState.setEditingFlowId(flowId);
      appState.setFlowTitle(flow.title);
      
      // Armazenar dados para carregar depois
      appState.setPendingFlowData({
        nodes: flow.nodes,
        edges: flow.edges
      });
      
      appState.setActiveTab('creator');
      appState.setCurrentRoute('creator');
    }
  };

  const handleCancelEdit = () => {
    if (window.confirm('Tem certeza que deseja cancelar a edição? Todas as alterações não salvas serão perdidas.')) {
      appState.setEditingFlowId(null);
      appState.setFlowTitle("Novo Fluxograma");
      if (appState.loadCanvasDataFuncRef.current) {
        appState.loadCanvasDataFuncRef.current([], []);
      }
    }
  };

  const handleDeleteFlow = (flowId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este fluxograma?')) {
      appState.setPublishedFlows((prev: any[]) => prev.filter(flow => flow.id !== flowId));
    }
  };

  const handleSyncWithSupabase = (flows: typeof appState.publishedFlows) => {
    appState.setPublishedFlows(flows);
  };

  const handleUpdateFlowPublicStatus = (flowId: string, isPublic: boolean) => {
    appState.setPublishedFlows((prev: any[]) => prev.map(flow => 
      flow.id === flowId ? { ...flow, isPublic } : flow
    ));
  };

  // =============== HANDLER PARA CLONAGEM ===============
  const handleCloneFlow = useCallback((clonedFlow: PublishedFlow) => {
    try {
      // Adicionar o flow clonado à lista de flows publicados
      appState.setPublishedFlows((prev: any[]) => {
        // Verificar se já existe um flow com este ID (para evitar duplicatas)
        const exists = prev.some(flow => flow.id === clonedFlow.id);
        if (exists) {
          console.warn('⚠️ Flow clonado já existe, atualizando...');
          return prev.map(flow => flow.id === clonedFlow.id ? clonedFlow : flow);
        }
        
        // Adicionar novo flow clonado no início da lista
        return [clonedFlow, ...prev];
      });
    } catch (error) {
      console.error('❌ Erro ao processar flow clonado:', error);
      alert('❌ Erro ao processar o flow clonado. Tente novamente.');
    }
  }, []);

  // =============== HANDLER PARA CRIAR FLUXOGRAMA ===============
  const handleCreateFlowchart = (nodes: Node[], edges: Edge[]) => {
    console.log('🎨 Criando fluxograma com', nodes.length, 'nós e', edges.length, 'conexões');
    
    // Carregar no canvas usando a referência existente
    if (appState.loadCanvasDataFuncRef.current) {
      appState.loadCanvasDataFuncRef.current(nodes, edges);
    }
    
    // Atualizar os dados atuais
    appState.setCurrentNodes(nodes);
    appState.setCurrentEdges(edges);
    
    // Garantir que estamos na aba creator
    if (appState.activeTab !== 'creator') {
      appState.setActiveTab('creator');
      appState.setCurrentRoute('creator');
    }
  };

  // =============== VERIFICAR CONEXÃO SUPABASE ===============
  const checkSupabaseConnection = async () => {
    try {
      const result = await FlowService.testConnection();
      appState.setSupabaseConnected(result.success);
      if (!result.success) {
        console.warn('Supabase não conectado:', result.error);
      }
    } catch (error) {
      console.error('Erro ao verificar conexão Supabase:', error);
      appState.setSupabaseConnected(false);
    }
  };

  return {
    handleNodeSelect,
    handleEdgeSelect,
    handleUpdateNode,
    handleUpdateEdge,
    setUpdateNodeFunc,
    setUpdateEdgeFunc,
    setLoadCanvasDataFunc,
    handleClearTemplate,
    handleFlowTitleChange,
    handlePublishFlow,
    handleUpdateMultipleNodes,
    handleUpdateMultipleEdges,
    handleMultipleNodesSelect,
    handleMultipleEdgesSelect,
    handleTabChange,
    handleCanvasDataUpdate,
    handleEditFlow,
    handleCancelEdit,
    handleDeleteFlow,
    handleSyncWithSupabase,
    handleUpdateFlowPublicStatus,
    handleCloneFlow,
    handleCreateFlowchart,
    checkSupabaseConnection
  };
};