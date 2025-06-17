// App.tsx - Orquestrador Principal
import type { Node, Edge } from "reactflow";
import { MarkerType } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";
import Publisher from "./pages/Publisher";
import PublicViewerPage from "./pages/PublicViewerPage";
import AIGeneratorModal from "./components/AIGeneratorModal";
import { AIFlowchartService, type GenerationOptions } from './services/aiService';

// Importar os arquivos de conteúdo específico
import { useAppState } from "./hooks/useAppState";
import { useTemplateLogic } from "./hooks/useTemplateLogic";
import { useRouteHandlers } from "./hooks/useRouteHandlers";
import { useState, useEffect, useCallback } from "react";
import { FlowService } from './services/flowService';
import type { PublishedFlow } from "./hooks/useAppState";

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
    
    // Estados do AI Generator
    showAIGenerator,
    setShowAIGenerator,
    aiGenerating,
    setAiGenerating,
    aiModalManuallyClosed,
    setAiModalManuallyClosed,
    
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
    setShowAIGenerator,
    setAiModalManuallyClosed,
    currentNodes,
    editingFlowId,
    aiModalManuallyClosed,
    currentRoute
  });

  // =============== HANDLERS PRINCIPAIS ===============
  const handleNodeSelect = (node: Node | null) => {
    console.log('App: Node selected:', node);
    setSelectedNode(node);
    if (node) {
      setSelectedEdge(null);
    }
  };
  
  const [pendingFlowData, setPendingFlowData] = useState<{nodes: Node[], edges: Edge[]} | null>(null);
  

  const handleEdgeSelect = (edge: Edge | null) => {
    console.log('App: Edge selected:', edge);
    setSelectedEdge(edge);
    if (edge) {
      setSelectedNode(null);
    }
  };

  const handleUpdateNode = (nodeId: string, updates: any) => {
    console.log('App: handleUpdateNode called with:', nodeId, updates);
    if (updateNodeFuncRef.current) {
      updateNodeFuncRef.current(nodeId, updates);
    }
  };

  const handleUpdateEdge = (edgeId: string, updates: any) => {
    console.log('App: handleUpdateEdge called with:', edgeId, updates);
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
    console.log('✅ Função registrada! Carregando dados pendentes...');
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
        console.log('🔄 Tentando salvar automaticamente no Supabase...');
        const result = await FlowService.saveFlow(newFlow);
        
        if (result.success) {
          // ✅ SUCESSO COMPLETO
          setPublishMessage("Fluxograma salvo e publicado com sucesso!");
          setShowPublishSuccess(true);
          console.log('✅ Fluxo salvo automaticamente no Supabase');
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
    console.log('✅ Carregando dados pendentes no canvas...');
    loadCanvasDataFuncRef.current(pendingFlowData.nodes, pendingFlowData.edges);
    setPendingFlowData(null); // Limpar dados pendentes
  }
}, [pendingFlowData, loadCanvasDataFuncRef.current]);

  // Handler para fechamento do AI Generator
  const handleCloseAIGenerator = () => {
    setShowAIGenerator(false);
    setAiModalManuallyClosed(true);
  };

  // Handler para geração com IA
const handleAIGeneration = async (prompt: string, options: GenerationOptions) => {
  console.log('=== 🚀 HANDLE AI GENERATION ===');
  console.log('Recebeu prompt:', prompt);
  console.log('Recebeu options:', options);
  
  setAiGenerating(true);
  console.log('=== ✅ setAiGenerating(true) ===');
  
  try {
    console.log('🤖 Gerando fluxograma com IA real:', { prompt, options });
    
    try {
      console.log('📡 Chamando AIFlowchartService.generateFlowchart...');
      const result = await AIFlowchartService.generateFlowchart(prompt, options);
      
      console.log('✅ Sucesso da API:', result);
      
      // Carregar no canvas
      if (loadCanvasDataFuncRef.current) {
        loadCanvasDataFuncRef.current(result.nodes, result.edges);
      }
      
      setFlowTitle(result.title);
      
      console.log('🔐 Fechando modal...');
      setShowAIGenerator(false);
      setAiModalManuallyClosed(false);
      
      setTimeout(() => {
        alert(`🚀 Fluxograma "${result.title}" gerado com IA real!`);
      }, 500);
      
    } catch (apiError) {
      console.warn('⚠️ API falhou, tentando fallback local:', apiError);
      
      try {
        console.log('🔄 Tentando fallback...');
        const fallbackResult = await AIFlowchartService.generateFallbackFlowchart(prompt, options);
        
        if (loadCanvasDataFuncRef.current) {
          loadCanvasDataFuncRef.current(fallbackResult.nodes, fallbackResult.edges);
        }
        
        setFlowTitle(fallbackResult.title);
        
        console.log('🔐 Fechando modal após fallback...');
        setShowAIGenerator(false);
        setAiModalManuallyClosed(false);
        
        setTimeout(() => {
          alert(`✨ Fluxograma "${fallbackResult.title}" gerado com fallback!`);
        }, 500);
        
      } catch (fallbackError) {
        console.error('❌ Fallback também falhou:', fallbackError);
        
        console.log('🆘 Usando simulação básica...');
        await simulateBasicFlowchart(prompt, options);
        
        console.log('🔐 Fechando modal após simulação...');
        setShowAIGenerator(false);
        setAiModalManuallyClosed(false);
      }
    }
    
  } catch (generalError) {
    console.error('❌ Erro geral na geração:', generalError);
    alert(`❌ Erro ao gerar fluxograma`);
    
    console.log('🔐 Fechando modal após erro...');
    setShowAIGenerator(false);
  } finally {
    console.log('🏁 setAiGenerating(false) - Loading deve sumir agora');
    setAiGenerating(false);
  }
};

// ============== ADICIONAR função de backup simples ==============

const simulateBasicFlowchart = async (prompt: string, options: GenerationOptions): Promise<void> => {
  console.log('🆘 Usando simulação básica como último recurso...');
  
await new Promise(resolve => setTimeout(resolve, 8000)); // Simular delay
  
  const basicNodes: Node[] = [
    {
      id: `node-${Date.now()}-1`,
      type: 'custom',
      position: { x: 400, y: 100 },
      data: {
        label: 'ellipse',
        text: 'Início',
        backgroundColor: '#10b981',
        borderColor: '#059669',
        textColor: '#ffffff',
        fontSize: 14,
        fontFamily: 'Inter',
        textAlign: 'center',
        isBold: false,
        isItalic: false,
        isStrikethrough: false,
        nodeWidth: 'auto',
        nodeHeight: 'auto',
        padding: 16,
        borderWidth: 2,
        borderRadius: 50,
        hasShadow: true,
        shadowOpacity: 0.1,
        nodeOpacity: 1,
        selectedIcon: options.addIcons ? '🚀' : '',
        isInteractive: false,
        actionType: 'none',
        linkedFlowId: '',
        customContent: {},
      }
    },
    {
      id: `node-${Date.now()}-2`,
      type: 'custom',
      position: { x: 400, y: 350 },
      data: {
        label: 'square',
        text: prompt.includes('login') ? 'Validar Credenciais' : 
              prompt.includes('pagamento') ? 'Processar Pagamento' :
              'Processar Dados',
        backgroundColor: '#3b82f6',
        borderColor: '#1d4ed8',
        textColor: '#ffffff',
        fontSize: 14,
        fontFamily: 'Inter',
        textAlign: 'center',
        isBold: false,
        isItalic: false,
        isStrikethrough: false,
        nodeWidth: 'auto',
        nodeHeight: 'auto',
        padding: 16,
        borderWidth: 2,
        borderRadius: 8,
        hasShadow: true,
        shadowOpacity: 0.1,
        nodeOpacity: 1,
        selectedIcon: options.addIcons ? '⚙️' : '',
        isInteractive: false,
        actionType: 'none',
        linkedFlowId: '',
        customContent: {},
      }
    },
    {
      id: `node-${Date.now()}-3`,
      type: 'custom',
      position: { x: 400, y: 600 },
      data: {
        label: 'ellipse',
        text: 'Concluído',
        backgroundColor: '#10b981',
        borderColor: '#059669',
        textColor: '#ffffff',
        fontSize: 14,
        fontFamily: 'Inter',
        textAlign: 'center',
        isBold: false,
        isItalic: false,
        isStrikethrough: false,
        nodeWidth: 'auto',
        nodeHeight: 'auto',
        padding: 16,
        borderWidth: 2,
        borderRadius: 50,
        hasShadow: true,
        shadowOpacity: 0.1,
        nodeOpacity: 1,
        selectedIcon: options.addIcons ? '✅' : '',
        isInteractive: false,
        actionType: 'none',
        linkedFlowId: '',
        customContent: {},
      }
    }
  ];

  const basicEdges: Edge[] = [
    {
      id: `edge-${Date.now()}-1`,
      source: basicNodes[0].id,
      target: basicNodes[1].id,
      sourceHandle: 'bottom',
      targetHandle: 'top',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#374151', strokeWidth: 2, opacity: 1 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#374151',
      }
    },
    {
      id: `edge-${Date.now()}-2`,
      source: basicNodes[1].id,
      target: basicNodes[2].id,
      sourceHandle: 'bottom',
      targetHandle: 'top',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#374151', strokeWidth: 2, opacity: 1 },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 20,
        height: 20,
        color: '#374151',
      }
    }
  ];

  const basicTitle = prompt.includes('login') ? 'Sistema de Login Básico' :
                    prompt.includes('pagamento') ? 'Processo de Pagamento Básico' :
                    'Processo Básico';

  if (loadCanvasDataFuncRef.current) {
    loadCanvasDataFuncRef.current(basicNodes, basicEdges);
  }

  setFlowTitle(basicTitle);
  //setShowAIGenerator(false);
  //setAiModalManuallyClosed(false);

  setTimeout(() => {
    alert(`🔧 Fluxograma "${basicTitle}" gerado como backup!\n\n` +
          `⚠️ Sistema de IA temporariamente indisponível.\n\n` +
          `🎨 Você pode editá-lo e personalizá-lo usando as ferramentas da sidebar.`);
  }, 500);
};

  // Handlers para edição de fluxos
const handleEditFlow = (flowId: string) => {
  const flow = publishedFlows.find(f => f.id === flowId);
  if (flow) {
    console.log('🔧 Iniciando edição do flow:', flowId);
    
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
  console.log('🔥 App: Recebendo flow clonado:', clonedFlow.id, clonedFlow.title);
  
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
      console.log('✅ Adicionando flow clonado à lista');
      return [clonedFlow, ...prev];
    });

    // Feedback adicional opcional - pode ser removido se preferir
    console.log('✅ Flow clonado adicionado com sucesso');
    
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

            <AIGeneratorModal
              isOpen={showAIGenerator || aiGenerating}
              onClose={handleCloseAIGenerator}
              isLoading={aiGenerating}
              onGenerateFlowchart={handleAIGeneration}
            />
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
    </div>
  );
};

export default App;