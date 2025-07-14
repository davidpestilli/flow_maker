// AppTsx/appStateModule.tsx - Gerenciamento de Estado Principal
import { useState, useRef } from "react";
import type { Node, Edge } from "reactflow";
import { useAppState } from "../hooks/useAppState";
import { useTemplateLogic } from "../hooks/useTemplateLogic";
import { useRouteHandlers } from "../hooks/useRouteHandlers";
import type { PublishedFlow } from "../hooks/useAppState";

export const AppStateModule = () => {
  // =============== ESTADO PRINCIPAL ===============
  const {
    // Estados de roteamento
    currentRoute,
    setCurrentRoute,
    publicFlowId,
    setPublicFlowId,
    activeTab,
    setActiveTab,
    
    // Estados de seleção
    selectedNode,
    setSelectedNode,
    selectedEdge,
    setSelectedEdge,
    selectedNodes,
    setSelectedNodes,
    selectedEdges,
    setSelectedEdges,
    
    // Estados de dados
    flowTitle,
    setFlowTitle,
    publishedFlows,
    setPublishedFlows,
    currentNodes,
    setCurrentNodes,
    currentEdges,
    setCurrentEdges,
    editingFlowId,
    setEditingFlowId,

    // NOVO: Estado para destacar fluxo
    highlightedFlowId,
    setHighlightedFlowId,
  
    // Estados do template global
    globalTemplate,
    setGlobalTemplate,
    
    // Referências
    updateNodeFuncRef,
    updateEdgeFuncRef,
    loadCanvasDataFuncRef,
    currentSidebarNodeDataRef,
    currentSidebarEdgeDataRef
  } = useAppState();

  // =============== LÓGICA DE TEMPLATES ===============
  const {
    showTemplateSuccess,
    copyNodeTemplate,
    copyEdgeTemplate,
    applyNodeTemplate,
    applyEdgeTemplate,
    clearTemplate,
    updateCurrentSidebarData
  } = useTemplateLogic({
    selectedNode,
    selectedEdge,
    currentSidebarNodeDataRef,
    currentSidebarEdgeDataRef,
    updateNodeFuncRef,
    updateEdgeFuncRef,
    globalTemplate,
    setGlobalTemplate
  });

  // =============== HANDLERS DE ROTA ===============
  const {
    handleBackFromPublicView,
    handleTabChange: routeHandleTabChange
  } = useRouteHandlers({
    setCurrentRoute,
    setPublicFlowId,
    setActiveTab,
    setSelectedNode,
    setSelectedEdge,
    setSelectedNodes,
    setSelectedEdges,
    currentNodes,
    editingFlowId,
    currentRoute
  });

  // Estados específicos para feedback de salvamento
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);
  const [publishMessage, setPublishMessage] = useState("");
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [pendingFlowData, setPendingFlowData] = useState<{nodes: Node[], edges: Edge[]} | null>(null);

  return {
    // Estados de roteamento
    currentRoute,
    setCurrentRoute,
    publicFlowId,
    setPublicFlowId,
    activeTab,
    setActiveTab,
    
    // Estados de seleção
    selectedNode,
    setSelectedNode,
    selectedEdge,
    setSelectedEdge,
    selectedNodes,
    setSelectedNodes,
    selectedEdges,
    setSelectedEdges,
    
    // Estados de dados
    flowTitle,
    setFlowTitle,
    publishedFlows,
    setPublishedFlows,
    currentNodes,
    setCurrentNodes,
    currentEdges,
    setCurrentEdges,
    editingFlowId,
    setEditingFlowId,

    // NOVO: Estado para destacar fluxo
    highlightedFlowId,
    setHighlightedFlowId,
  
    // Estados do template global
    globalTemplate,
    setGlobalTemplate,
    
    // Referências
    updateNodeFuncRef,
    updateEdgeFuncRef,
    loadCanvasDataFuncRef,
    currentSidebarNodeDataRef,
    currentSidebarEdgeDataRef,

    // Template logic
    showTemplateSuccess,
    copyNodeTemplate,
    copyEdgeTemplate,
    applyNodeTemplate,
    applyEdgeTemplate,
    clearTemplate,
    updateCurrentSidebarData,

    // Route handlers
    handleBackFromPublicView,
    routeHandleTabChange,

    // Estados específicos
    showPublishSuccess,
    setShowPublishSuccess,
    publishMessage,
    setPublishMessage,
    supabaseConnected,
    setSupabaseConnected,
    pendingFlowData,
    setPendingFlowData
  };
};