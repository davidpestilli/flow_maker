// App.tsx - Orquestrador Principal
import type { Node, Edge } from "reactflow";
import { MarkerType } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";
import Publisher from "./pages/Publisher";
import PublicViewerPage from "./pages/PublicViewerPage";
import AIGeneratorModal from "./components/AIGeneratorModal";

// Importar os arquivos de conteúdo específico
import { useAppState } from "./hooks/useAppState";
import { useTemplateLogic } from "./hooks/useTemplateLogic";
import { useRouteHandlers } from "./hooks/useRouteHandlers";

interface GenerationOptions {
  includeDecisions: boolean;
  detectLoops: boolean;
  useThematicColors: boolean;
  addIcons: boolean;
  complexity: 'simple' | 'medium' | 'complex';
  style: 'professional' | 'creative' | 'minimal';
}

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
    
    // Referências
    updateNodeFuncRef,
    updateEdgeFuncRef,
    loadCanvasDataFuncRef,
    currentSidebarNodeDataRef,
    currentSidebarEdgeDataRef
  } = useAppState();

  // =============== LÓGICA DE TEMPLATES ===============
  const {
    globalTemplate,
    setGlobalTemplate,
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
    updateEdgeFuncRef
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
  };

  // Handlers para arquivos
  const handleFlowTitleChange = (title: string) => {
    setFlowTitle(title);
  };

  const handlePublishFlow = () => {
    if (editingFlowId) {
      // Se estamos editando, atualizar o fluxo existente
      setPublishedFlows(prev => prev.map(flow => 
        flow.id === editingFlowId 
          ? { ...flow, title: flowTitle, nodes: currentNodes, edges: currentEdges }
          : flow
      ));
      setEditingFlowId(null);
    } else {
      // Criar novo fluxo
      const newFlow = {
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
      setPublishedFlows(prev => [...prev, newFlow]);
    }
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

  // Handler para fechamento do AI Generator
  const handleCloseAIGenerator = () => {
    setShowAIGenerator(false);
    setAiModalManuallyClosed(true);
  };

  // Handler para geração com IA
  const handleAIGeneration = async (prompt: string, options: GenerationOptions) => {
    setAiGenerating(true);
    
    try {
      // Simulação da geração por IA - substitua pela lógica real
      const simulatedNodes: Node[] = [
        {
          id: `node-${Date.now()}-1`,
          type: 'custom',
          position: { x: 250, y: 100 },
          data: {
            label: 'circle',
            text: prompt.includes('login') ? 'Início do Login' : 'Início do Processo',
            backgroundColor: options.style === 'professional' ? '#10b981' : 
                            options.style === 'creative' ? '#f59e0b' : '#6b7280',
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
          position: { x: 250, y: 250 },
          data: {
            label: 'square',
            text: prompt.includes('login') ? 'Exibir Formulário de Login' : 'Processar Dados',
            backgroundColor: options.style === 'professional' ? '#3b82f6' : 
                            options.style === 'creative' ? '#8b5cf6' : '#6b7280',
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
            selectedIcon: options.addIcons ? '📝' : '',
            isInteractive: false,
            actionType: 'none',
            linkedFlowId: '',
            customContent: {},
          }
        }
      ];

      const simulatedEdges: Edge[] = [
        {
          id: `edge-${Date.now()}-1`,
          source: simulatedNodes[0].id,
          target: simulatedNodes[1].id,
          type: 'smoothstep',
          animated: options.style === 'creative',
          style: {
            stroke: options.useThematicColors ? '#3b82f6' : '#374151',
            strokeWidth: 2,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 20,
            height: 20,
          }
        }
      ];

      const generatedTitle = prompt.includes('login') ? 'Sistema de Login' :
                            prompt.includes('pagamento') ? 'Processo de Pagamento' :
                            prompt.includes('aprovação') ? 'Fluxo de Aprovação' :
                            'Processo Gerado por IA';

      if (loadCanvasDataFuncRef.current) {
        loadCanvasDataFuncRef.current(simulatedNodes, simulatedEdges);
      }

      setFlowTitle(generatedTitle);
      setShowAIGenerator(false);
      setAiModalManuallyClosed(false);

      setTimeout(() => {
        alert(`✨ Fluxograma "${generatedTitle}" gerado com sucesso!\n\n🎨 Você pode agora editá-lo livremente usando as ferramentas da sidebar.`);
      }, 500);

    } catch (error) {
      console.error('Erro na geração de IA:', error);
      alert('❌ Erro ao gerar fluxograma com IA. Tente novamente.');
    } finally {
      setAiGenerating(false);
    }
  };

  // Handlers para edição de fluxos
const handleEditFlow = (flowId: string) => {
  console.log('🔄 Iniciando edição do fluxo:', flowId);
  
  const flow = publishedFlows.find(f => f.id === flowId);
  
  if (!flow) {
    console.error('❌ Fluxo não encontrado:', flowId);
    alert('Erro: Fluxograma não encontrado!');
    return;
  }

  console.log('📋 Fluxo encontrado:', flow.title);
  console.log('📊 Dados:', { nodes: flow.nodes.length, edges: flow.edges.length });

  // 1. Primeiro define o estado de edição
  setEditingFlowId(flowId);
  setFlowTitle(flow.title);

  // 2. Muda para a aba Creator
  setActiveTab('creator');
  setCurrentRoute('creator');

  // 3. Força um pequeno delay para garantir que o componente Creator seja montado
  setTimeout(() => {
    if (loadCanvasDataFuncRef.current) {
      console.log('⚡ Carregando dados no canvas...');
      
      // Garantir que os nós tenham dados válidos
      const validNodes = flow.nodes.map(node => ({
        ...node,
        type: node.type || 'custom',
        data: {
          // Garantir propriedades básicas
          label: node.data?.label || 'Novo Nó',
          backgroundColor: node.data?.backgroundColor || '#ffffff',
          borderColor: node.data?.borderColor || '#9ca3af',
          borderWidth: node.data?.borderWidth || 2,
          borderRadius: node.data?.borderRadius || 8,
          fontSize: node.data?.fontSize || 14,
          fontFamily: node.data?.fontFamily || 'Inter',
          textAlign: node.data?.textAlign || 'center',
          textColor: node.data?.textColor || '#000000',
          nodeWidth: node.data?.nodeWidth || 'auto',
          nodeHeight: node.data?.nodeHeight || 'auto',
          padding: node.data?.padding || 16,
          hasShadow: node.data?.hasShadow !== undefined ? node.data.hasShadow : true,
          shadowOpacity: node.data?.shadowOpacity || 0.1,
          nodeOpacity: node.data?.nodeOpacity || 1,
          isBold: node.data?.isBold || false,
          isItalic: node.data?.isItalic || false,
          isStrikethrough: node.data?.isStrikethrough || false,
          selectedIcon: node.data?.selectedIcon || '',
          isInteractive: node.data?.isInteractive || false,
          actionType: node.data?.actionType || 'none',
          linkedFlowId: node.data?.linkedFlowId || '',
          customContent: node.data?.customContent || {},
          ...node.data // Preservar dados originais
        }
      }));

      const validEdges = flow.edges.map(edge => ({
        ...edge,
        type: edge.type || 'smoothstep',
        animated: edge.animated !== undefined ? edge.animated : true,
        style: {
          stroke: '#374151',
          strokeWidth: 2,
          ...edge.style
        },
        data: {
          originalType: edge.type || 'smoothstep',
          originalAnimated: edge.animated !== undefined ? edge.animated : true,
          originalStroke: edge.style?.stroke || '#374151',
          originalStrokeWidth: edge.style?.strokeWidth || 2,
          originalOpacity: edge.style?.opacity || 1,
          ...edge.data
        }
      }));

      loadCanvasDataFuncRef.current(validNodes, validEdges);
      console.log('✅ Dados carregados com sucesso!');
    } else {
      console.error('❌ loadCanvasDataFuncRef.current é null');
      // Tentar novamente após mais tempo
      setTimeout(() => {
        if (loadCanvasDataFuncRef.current) {
          loadCanvasDataFuncRef.current(flow.nodes, flow.edges);
        }
      }, 500);
    }
  }, 150); // Delay um pouco maior para garantir que o Creator seja montado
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
              isOpen={showAIGenerator}
              onClose={handleCloseAIGenerator}
              onGenerateFlowchart={handleAIGeneration}
              isLoading={aiGenerating}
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
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default App;