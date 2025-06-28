// App.tsx - Orquestrador Principal
import type { Node, Edge } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";
import Publisher from "./pages/Publisher";
import PublicViewerPage from "./pages/PublicViewerPage";

// Importar os arquivos de conteúdo específico
import { useAppState } from "./hooks/useAppState";
import { useTemplateLogic } from "./hooks/useTemplateLogic";
import { useRouteHandlers } from "./hooks/useRouteHandlers";
import { useState, useEffect, useCallback } from "react";
import { FlowService } from './services/flowService';
import type { PublishedFlow } from "./hooks/useAppState";

import AIAssistantWindow from './components/AIAssistantWindow';

const App = () => {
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
  globalTemplate,        // ✅ PASSAR O ESTADO GLOBAL
  setGlobalTemplate      // ✅ PASSAR A FUNÇÃO SETTER
});

  // =============== HANDLERS ADICIONAIS PARA TEMPLATES ===============
  const handleClearTemplate = () => {
    clearTemplate();
    setGlobalTemplate(null); // Uso do setGlobalTemplate
  };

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

  // =============== HANDLERS PRINCIPAIS ===============
  const handleNodeSelect = (node: Node | null) => {

    setSelectedNode(node);
    if (node) {
      setSelectedEdge(null);
    }
  };
  
  const [pendingFlowData, setPendingFlowData] = useState<{nodes: Node[], edges: Edge[]} | null>(null);
  

  const handleEdgeSelect = (edge: Edge | null) => {

    setSelectedEdge(edge);
    if (edge) {
      setSelectedNode(null);
    }
  };

  const handleUpdateNode = (nodeId: string, updates: any) => {

    if (updateNodeFuncRef.current) {
      updateNodeFuncRef.current(nodeId, updates);
    }
  };

  const handleUpdateEdge = (edgeId: string, updates: any) => {

    if (updateEdgeFuncRef.current) {
      updateEdgeFuncRef.current(edgeId, updates);
    }
  };

  const setUpdateNodeFunc = (func: (nodeId: string, updates: any) => void) => {
    updateNodeFuncRef.current = func;
  };

  const setUpdateEdgeFunc = (func: (edgeId: string, updates: any) => void) => {
    updateEdgeFuncRef.current = func;
  };

const setLoadCanvasDataFunc = (func: (nodes: Node[], edges: Edge[]) => void) => {
  loadCanvasDataFuncRef.current = func;
  
  // Verificar se há dados pendentes para carregar
  if (pendingFlowData && func) {

    func(pendingFlowData.nodes, pendingFlowData.edges);
    setPendingFlowData(null);
  }
};

  // Estados específicos para feedback de salvamento
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);
  const [publishMessage, setPublishMessage] = useState("");
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);

  // Handlers para arquivos
  const handleFlowTitleChange = (title: string) => {
    setFlowTitle(title);
  };

  // =============== FUNÇÃO MODIFICADA: handlePublishFlow ===============
  const handlePublishFlow = async () => {
    let newFlow: typeof publishedFlows[0] | null = null;
    
    // 1. PRIMEIRO: Publicação local (sempre funciona)
    if (editingFlowId) {
      // Se estamos editando, atualizar o fluxo existente
      setPublishedFlows(prev => prev.map(flow => 
        flow.id === editingFlowId 
          ? { ...flow, title: flowTitle, nodes: currentNodes, edges: currentEdges }
          : flow
      ));
      setEditingFlowId(null);
      newFlow = publishedFlows.find(f => f.id === editingFlowId) || null;
      if (newFlow) {
        newFlow = { ...newFlow, title: flowTitle, nodes: currentNodes, edges: currentEdges };
      }
    } else {
      // Criar novo fluxo
      newFlow = {
        id: `flow-${Date.now()}`,
        title: flowTitle,
        nodes: currentNodes,
        edges: currentEdges,
        publishedAt: new Date(),
        description: '',
        tags: [],
        category: 'general',
        isPublic: false
      };
      setPublishedFlows(prev => [...prev, newFlow!]);
    }

    // 2. SEGUNDO: Tentar salvamento automático no Supabase
    if (supabaseConnected && newFlow) {
      try {

        const result = await FlowService.saveFlow(newFlow);
        
        if (result.success) {
          // ✅ SUCESSO COMPLETO
          setPublishMessage("Fluxograma salvo e publicado com sucesso!");
          setShowPublishSuccess(true);

        } else {
          // ❌ FALHA NO SALVAMENTO
          setPublishMessage(
            "Fluxograma publicado localmente, mas não foi possível salvar no Supabase. " +
            "Tente salvar novamente pelo botão 'Salvar' no card do fluxo na aba Publisher."
          );
          setShowPublishSuccess(true);
          console.warn('❌ Falha no salvamento Supabase:', result.error);
        }
      } catch (error) {
        // ❌ ERRO INESPERADO NO SALVAMENTO
        console.error('❌ Erro inesperado ao salvar no Supabase:', error);
        setPublishMessage(
          "Fluxograma publicado localmente, mas ocorreu um erro ao salvar no Supabase. " +
          "Tente salvar novamente pelo botão 'Salvar' no card do fluxo na aba Publisher."
        );
        setShowPublishSuccess(true);
      }
    } else {
      // 📋 SUPABASE NÃO CONECTADO
      if (!supabaseConnected) {
        setPublishMessage(
          "Fluxograma publicado localmente. Supabase não está conectado. " +
          "Configure a conexão e use o botão 'Salvar' no card do fluxo na aba Publisher para salvar na nuvem."
        );
      } else {
        setPublishMessage("Fluxograma publicado com sucesso!");
      }
      setShowPublishSuccess(true);
    }

    // 3. LIMPAR FEEDBACK APÓS 5 SEGUNDOS
    setTimeout(() => {
      setShowPublishSuccess(false);
      setPublishMessage("");
    }, 5000);

    // 4. RESETAR TÍTULO
    setFlowTitle("Novo Fluxograma");
  };

  // Funções para atualização múltipla
  const handleUpdateMultipleNodes = (nodeIds: string[], updates: any) => {
    nodeIds.forEach(nodeId => {
      if (updateNodeFuncRef.current) {
        updateNodeFuncRef.current(nodeId, updates);
      }
    });
  };


    // =============== MODIFICAR fileData PARA O SIDEBAR ===============
  const fileData = {
    localFlowTitle: flowTitle,
    showPublishSuccess,
    publishMessage, // NOVO: mensagem customizada
    handleFlowTitleChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      setFlowTitle(e.target.value);
    },
    handlePublishFlow,
    nodes: currentNodes,
    edges: currentEdges
  };


  const handleUpdateMultipleEdges = (edgeIds: string[], updates: any) => {
    edgeIds.forEach(edgeId => {
      if (updateEdgeFuncRef.current) {
        updateEdgeFuncRef.current(edgeId, updates);
      }
    });
  };

  // Handlers para seleção múltipla
  const handleMultipleNodesSelect = (nodes: Node[]) => {
    setSelectedNodes(nodes);
  };

  const handleMultipleEdgesSelect = (edges: Edge[]) => {
    setSelectedEdges(edges);
  };

  // Handler para mudança de aba
  const handleTabChange = (tab: 'creator' | 'publisher') => {
    routeHandleTabChange(tab);
  };

  // Handler para atualização de dados do canvas
  const handleCanvasDataUpdate = (nodes: Node[], edges: Edge[]) => {
    setCurrentNodes(nodes);
    setCurrentEdges(edges);
  };

  useEffect(() => {
  if (pendingFlowData && loadCanvasDataFuncRef.current) {

    loadCanvasDataFuncRef.current(pendingFlowData.nodes, pendingFlowData.edges);
    setPendingFlowData(null); // Limpar dados pendentes
  }
}, [pendingFlowData, loadCanvasDataFuncRef.current]);


  // Handlers para edição de fluxos
const handleEditFlow = (flowId: string) => {
  const flow = publishedFlows.find(f => f.id === flowId);
  if (flow) {
    
    setEditingFlowId(flowId);
    setFlowTitle(flow.title);
    
    // Armazenar dados para carregar depois
    setPendingFlowData({
      nodes: flow.nodes,
      edges: flow.edges
    });
    
    setActiveTab('creator');
    setCurrentRoute('creator');
  }
};

  const handleCancelEdit = () => {
    if (window.confirm('Tem certeza que deseja cancelar a edição? Todas as alterações não salvas serão perdidas.')) {
      setEditingFlowId(null);
      setFlowTitle("Novo Fluxograma");
      if (loadCanvasDataFuncRef.current) {
        loadCanvasDataFuncRef.current([], []);
      }
    }
  };

  const handleDeleteFlow = (flowId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este fluxograma?')) {
      setPublishedFlows(prev => prev.filter(flow => flow.id !== flowId));
    }
  };

  const handleSyncWithSupabase = (flows: typeof publishedFlows) => {
    setPublishedFlows(flows);
  };

  const handleUpdateFlowPublicStatus = (flowId: string, isPublic: boolean) => {
    setPublishedFlows(prev => prev.map(flow => 
      flow.id === flowId ? { ...flow, isPublic } : flow
    ));
  };

  // =============== NOVO HANDLER PARA CLONAGEM ===============
const handleCloneFlow = useCallback((clonedFlow: PublishedFlow) => {

  
  try {
    // Adicionar o flow clonado à lista de flows publicados
    setPublishedFlows(prev => {
      // Verificar se já existe um flow com este ID (para evitar duplicatas)
      const exists = prev.some(flow => flow.id === clonedFlow.id);
      if (exists) {
        console.warn('⚠️ Flow clonado já existe, atualizando...');
        return prev.map(flow => flow.id === clonedFlow.id ? clonedFlow : flow);
      }
      
      // Adicionar novo flow clonado no início da lista

      return [clonedFlow, ...prev];
    });

    // Feedback adicional opcional - pode ser removido se preferir

    
  } catch (error) {
    console.error('❌ Erro ao processar flow clonado:', error);
    alert('❌ Erro ao processar o flow clonado. Tente novamente.');
  }
}, []);

      // Verificar conexão com Supabase ao carregar
  useEffect(() => {
    checkSupabaseConnection();
  }, []);

  const checkSupabaseConnection = async () => {
    try {
      const result = await FlowService.testConnection();
      setSupabaseConnected(result.success);
      if (!result.success) {
        console.warn('Supabase não conectado:', result.error);
      }
    } catch (error) {
      console.error('Erro ao verificar conexão Supabase:', error);
      setSupabaseConnected(false);
    }
  };

  // =============== RENDERIZAÇÃO ===============
  if (currentRoute === 'public-view' && publicFlowId) {
    return (
      <PublicViewerPage 
        flowId={publicFlowId} 
        onClose={handleBackFromPublicView}
      />
    );
  }

const handleCreateFlowchart = (nodes: Node[], edges: Edge[]) => {
  console.log('🎨 Criando fluxograma com', nodes.length, 'nós e', edges.length, 'conexões');
  
  // Carregar no canvas usando a referência existente
  if (loadCanvasDataFuncRef.current) {
    loadCanvasDataFuncRef.current(nodes, edges);
  }
  
  // Atualizar os dados atuais
  setCurrentNodes(nodes);
  setCurrentEdges(edges);
  
  // Garantir que estamos na aba creator
  if (activeTab !== 'creator') {
    setActiveTab('creator');
    setCurrentRoute('creator');
  }
};

  return (
    <div className="h-screen flex flex-col">
      <Navbar activeTab={activeTab} onTabChange={handleTabChange} />
      
      <div className="flex-1 flex overflow-hidden">
        {currentRoute === 'creator' ? (
          <>
            {/* SIDEBAR - apenas na aba Creator */}
            <div className="w-80 flex-shrink-0 bg-white border-r border-gray-300 h-full">
              <Sidebar 
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                selectedNodes={selectedNodes}
                selectedEdges={selectedEdges}
                onUpdateNode={handleUpdateNode}
                onUpdateEdge={handleUpdateEdge}
                onUpdateMultipleNodes={handleUpdateMultipleNodes}
                onUpdateMultipleEdges={handleUpdateMultipleEdges}
                globalTemplate={globalTemplate}
                showTemplateSuccess={showTemplateSuccess}
                onCopyNodeTemplate={copyNodeTemplate}
                onCopyEdgeTemplate={copyEdgeTemplate}
                onApplyNodeTemplate={applyNodeTemplate}
                onApplyEdgeTemplate={applyEdgeTemplate}
                onClearTemplate={handleClearTemplate}
                flowTitle={flowTitle}
                onFlowTitleChange={handleFlowTitleChange}
                onPublishFlow={handlePublishFlow}
                nodes={currentNodes}
                edges={currentEdges}
                publishedFlows={publishedFlows}
                editingFlowId={editingFlowId}
                onCancelEdit={handleCancelEdit}
                onUpdateCurrentData={updateCurrentSidebarData}
                fileData={fileData}
              />
            </div>
            
            {/* CANVAS OCUPA O RESTO DO ESPAÇO */}
            <div className="flex-1 h-full">
              <Criacao 
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                onNodeSelect={handleNodeSelect}
                onEdgeSelect={handleEdgeSelect}
                setUpdateNodeFunc={setUpdateNodeFunc}
                setUpdateEdgeFunc={setUpdateEdgeFunc}
                onMultipleNodesSelect={handleMultipleNodesSelect}
                onMultipleEdgesSelect={handleMultipleEdgesSelect}
                onCanvasDataUpdate={handleCanvasDataUpdate}
                setLoadCanvasDataFunc={setLoadCanvasDataFunc}
              />
            </div>

          </>
        ) : currentRoute === 'publisher' ? (
          <div style={{ position: 'relative', flex: 1 }}>
            <Publisher 
              publishedFlows={publishedFlows}
              onEditFlow={handleEditFlow}
              onDeleteFlow={handleDeleteFlow}
              onSyncWithSupabase={handleSyncWithSupabase}
              onUpdateFlowPublicStatus={handleUpdateFlowPublicStatus}
              onCloneFlow={handleCloneFlow}
            />
          </div>
        ) : null}
      </div>

      {/* Assistente IA - Disponível apenas na aba Creator */}
      {activeTab === 'creator' && currentRoute === 'creator' && (
        <AIAssistantWindow onCreateFlowchart={handleCreateFlowchart} />
      )}

    </div>
  );
};

export default App;