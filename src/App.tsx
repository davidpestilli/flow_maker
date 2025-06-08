import { useState, useRef, useEffect } from "react";
import type { Node, Edge } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";
import Publisher from "./pages/Publisher";
import PublicViewerPage from "./pages/PublicViewerPage";
import AIGeneratorModal from "./components/AIGeneratorModal";
import { AIFlowchartService } from './services/aiService';
import { FlowService } from './services/flowService';

interface GenerationOptions {
  includeDecisions: boolean;
  detectLoops: boolean;
  useThematicColors: boolean;
  addIcons: boolean;
  complexity: 'simple' | 'medium' | 'complex';
  style: 'professional' | 'creative' | 'minimal';
}

const App = () => {
  // Estado para roteamento
  const [currentRoute, setCurrentRoute] = useState<'creator' | 'publisher' | 'public-view'>('creator');
  const [publicFlowId, setPublicFlowId] = useState<string | null>(null);
  
  // Estado para controlar a aba ativa (apenas para creator/publisher)
  const [activeTab, setActiveTab] = useState<'creator' | 'publisher'>('creator');
  
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<Node[]>([]);
  const [selectedEdges, setSelectedEdges] = useState<Edge[]>([]);
  const updateNodeFuncRef = useRef<((nodeId: string, updates: any) => void) | null>(null);
  const updateEdgeFuncRef = useRef<((edgeId: string, updates: any) => void) | null>(null);

  // Estado do template persistente
  const [globalTemplate, setGlobalTemplate] = useState<any>(null);
  const [showTemplateSuccess, setShowTemplateSuccess] = useState(false);

  // Estados para arquivos
  const [flowTitle, setFlowTitle] = useState("Novo Fluxograma");
  const [publishedFlows, setPublishedFlows] = useState<Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
    description?: string;
    tags?: string[];
    category?: string;
    isPublic?: boolean;
  }>>([]);
  const [currentNodes, setCurrentNodes] = useState<Node[]>([]);
  const [currentEdges, setCurrentEdges] = useState<Edge[]>([]);

  // Estado para controlar se estamos editando um fluxo existente
  const [editingFlowId, setEditingFlowId] = useState<string | null>(null);

  // Referência para a função de carregar dados no canvas
  const loadCanvasDataFuncRef = useRef<((nodes: Node[], edges: Edge[]) => void) | null>(null);

  // Estados para AI Generator
  const [showAIGenerator, setShowAIGenerator] = useState(true);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiModalManuallyClosed, setAiModalManuallyClosed] = useState(false);

  // ✅ CORREÇÃO PRINCIPAL: Parser de rotas melhorado
  useEffect(() => {
    const checkRoute = () => {
      const hash = window.location.hash;
      console.log('Checking route for hash:', hash);
      
      // Padrões de rota para detectar visualização pública
      const viewPatterns = [
        /#\/view\/(.+)/, // #/view/flow-id
        /\?\/view\/(.+)/, // ?/view/flow-id (GitHub Pages SPA hack)
        /#view\/(.+)/, // #view/flow-id
      ];
      
      for (const pattern of viewPatterns) {
        const match = hash.match(pattern);
        if (match && match[1]) {
          const flowId = match[1];
          console.log('Found public flow ID:', flowId);
          setCurrentRoute('public-view');
          setPublicFlowId(flowId);
          return;
        }
      }
      
      // Verificar também no pathname (para desenvolvimento local)
      const path = window.location.pathname;
      const pathMatch = path.match(/\/view\/(.+)/);
      if (pathMatch && pathMatch[1]) {
        console.log('Found public flow ID in path:', pathMatch[1]);
        setCurrentRoute('public-view');
        setPublicFlowId(pathMatch[1]);
        return;
      }
      
      // Rota padrão
      setCurrentRoute('creator');
      setPublicFlowId(null);
    };

    // Verificar rota inicial
    checkRoute();

    // Escutar mudanças na URL
    const handleHashChange = () => {
      console.log('Hash changed:', window.location.hash);
      checkRoute();
    };

    const handlePopState = () => {
      console.log('Pop state:', window.location.href);
      checkRoute();
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Função para voltar do modo público
  const handleBackFromPublicView = () => {
    setCurrentRoute('publisher');
    setPublicFlowId(null);
    // Limpar hash e atualizar URL
    window.location.hash = '';
    window.history.pushState({}, '', window.location.origin + window.location.pathname);
  };

  // useEffect para resetar dados quando trocar de aba
  useEffect(() => {
    if (activeTab === 'creator') {
      // Resetar título quando voltar para Creator (opcional)
    }
  }, [activeTab]);

  // Handler para mudança de aba
  const handleTabChange = (tab: 'creator' | 'publisher') => {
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
  };

  const handleNodeSelect = (node: Node | null) => {
    console.log('App: Node selected:', node);
    setSelectedNode(node);
    if (node) {
      setSelectedEdge(null);
    }
  };

  const handleCloseAIGenerator = () => {
    setShowAIGenerator(false);
    setAiModalManuallyClosed(true);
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
          ? { 
              ...flow, 
              title: flowTitle, 
              nodes: currentNodes, 
              edges: currentEdges,
              description: flow.description,
              tags: flow.tags,
              category: flow.category,
              isPublic: flow.isPublic
            }
          : flow
      ));
      
      // Limpar estado de edição
      setEditingFlowId(null);
      setFlowTitle("Novo Fluxograma");
      
      // Limpar canvas
      if (loadCanvasDataFuncRef.current) {
        loadCanvasDataFuncRef.current([], []);
      }
    } else {
      // Criar novo fluxo
      const flowData = {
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
      
      setPublishedFlows(prev => [...prev, flowData]);
    }
    
    // Trocar automaticamente para a aba Publisher
    setActiveTab('publisher');
    setCurrentRoute('publisher');
  };

  // Função para editar um fluxograma publicado
  const handleEditFlow = (flowId: string) => {
    const flowToEdit = publishedFlows.find(flow => flow.id === flowId);
    
    if (!flowToEdit) {
      console.error('Fluxograma não encontrado:', flowId);
      return;
    }

    setEditingFlowId(flowId);
    setFlowTitle(flowToEdit.title);
    setCurrentNodes(flowToEdit.nodes);
    setCurrentEdges(flowToEdit.edges);
    
    setActiveTab('creator');
    setCurrentRoute('creator');
    
    setTimeout(() => {
      if (loadCanvasDataFuncRef.current) {
        console.log('Loading flow data into canvas:', flowToEdit.nodes, flowToEdit.edges);
        loadCanvasDataFuncRef.current(flowToEdit.nodes, flowToEdit.edges);
      }
    }, 100);
    
    setSelectedNode(null);
    setSelectedEdge(null);
    setSelectedNodes([]);
    setSelectedEdges([]);
  };

  // Handler para cancelar edição
  const handleCancelEdit = () => {
    setEditingFlowId(null);
    setFlowTitle("Novo Fluxograma");
    
    if (loadCanvasDataFuncRef.current) {
      loadCanvasDataFuncRef.current([], []);
    }

    setAiModalManuallyClosed(false);
    
    setTimeout(() => {
      setShowAIGenerator(true);
    }, 100);
  };

  // Função para excluir um fluxograma
  const handleDeleteFlow = (flowId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este fluxograma? Esta ação não pode ser desfeita.')) {
      setPublishedFlows(prev => prev.filter(flow => flow.id !== flowId));
      
      if (editingFlowId === flowId) {
        handleCancelEdit();
      }
    }
  };

  // Função para atualizar status público de um fluxo
  const handleUpdateFlowPublicStatus = (flowId: string, isPublic: boolean) => {
    setPublishedFlows(prev => prev.map(flow => 
      flow.id === flowId 
        ? { ...flow, isPublic }
        : flow
    ));
  };

  // Função para sincronizar com fluxos do Supabase
  const handleSyncWithSupabase = (supabaseFlows: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
    description?: string;
    tags?: string[];
    category?: string;
    isPublic?: boolean;
  }>) => {
    setPublishedFlows(prevFlows => {
      const supabaseIds = new Set(supabaseFlows.map(f => f.id));
      const localOnlyFlows = prevFlows.filter(f => !supabaseIds.has(f.id));
      
      return [...localOnlyFlows, ...supabaseFlows];
    });
  };

  const handleCanvasDataUpdate = (nodes: Node[], edges: Edge[]) => {
    setCurrentNodes(nodes);
    setCurrentEdges(edges);

    if (nodes.length > 0) {
      setAiModalManuallyClosed(false);
    }
    
    if (nodes.length === 0 && !editingFlowId && activeTab === 'creator' && !aiModalManuallyClosed) {
      setTimeout(() => {
        setShowAIGenerator(true);
      }, 300);
    }
  };

  // Refs para dados da sidebar
  const currentSidebarNodeDataRef = useRef<any>(null);
  const currentSidebarEdgeDataRef = useRef<any>(null);

  const updateCurrentSidebarData = (nodeData: any, edgeData: any) => {
    currentSidebarNodeDataRef.current = nodeData;
    currentSidebarEdgeDataRef.current = edgeData;
  };

  const copyNodeTemplate = () => {
    if (!selectedNode) return;
    
    const sidebarData = currentSidebarNodeDataRef.current;
    
    if (!sidebarData) {
      console.warn('Sidebar data not available, falling back to node data');
      return;
    }
    
    const nodeTemplate = {
      type: 'node',
      data: {
        fontSize: sidebarData.fontSize,
        fontFamily: sidebarData.fontFamily,
        textAlign: sidebarData.textAlign,
        isBold: sidebarData.isBold,
        isItalic: sidebarData.isItalic,
        isStrikethrough: sidebarData.isStrikethrough,
        textColor: sidebarData.textColor,
        backgroundColor: sidebarData.backgroundColor,
        borderColor: sidebarData.borderColor,
        borderWidth: sidebarData.borderWidth,
        borderRadius: sidebarData.borderRadius,
        nodeWidth: sidebarData.nodeWidth,
        nodeHeight: sidebarData.nodeHeight,
        padding: sidebarData.padding,
        hasShadow: sidebarData.hasShadow,
        shadowOpacity: sidebarData.shadowOpacity,
        nodeOpacity: sidebarData.nodeOpacity,
        selectedIcon: sidebarData.selectedIcon,
      },
      sourceNodeId: selectedNode.id
    };

    console.log('Copying node template with SIDEBAR data:', nodeTemplate.data);
    setGlobalTemplate(nodeTemplate);
    
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  };

  const copyEdgeTemplate = () => {
    if (!selectedEdge) return;
    
    const sidebarData = currentSidebarEdgeDataRef.current;
    
    if (!sidebarData) {
      console.warn('Sidebar edge data not available, falling back to edge data');
      return;
    }
    
    const edgeTemplate = {
      type: 'edge',
      data: {
        type: sidebarData.type,
        animated: sidebarData.animated,
        color: sidebarData.color,
        width: sidebarData.width,
        opacity: sidebarData.opacity,
        style: sidebarData.style,
        labelColor: sidebarData.labelColor,
        labelBold: sidebarData.labelBold,
        labelItalic: sidebarData.labelItalic,
        labelUnderline: sidebarData.labelUnderline,
        arrowType: sidebarData.arrowType,
        arrowSize: sidebarData.arrowSize,
        hasStartArrow: sidebarData.hasStartArrow,
      },
      sourceEdgeId: selectedEdge.id
    };

    console.log('Copying edge template with SIDEBAR data:', edgeTemplate.data);
    setGlobalTemplate(edgeTemplate);
    
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  };

  // Função para aplicar template em nó
  const applyNodeTemplate = () => {
    if (!globalTemplate || globalTemplate.type !== 'node' || !selectedNode) return;

    const templateData = globalTemplate.data;
    console.log('Applying node template:', templateData);
    
    handleUpdateNode(selectedNode.id, {
      fontSize: templateData.fontSize,
      fontFamily: templateData.fontFamily,
      textAlign: templateData.textAlign,
      isBold: templateData.isBold,
      isItalic: templateData.isItalic,
      isStrikethrough: templateData.isStrikethrough,
      textColor: templateData.textColor,
      backgroundColor: templateData.backgroundColor,
      borderColor: templateData.borderColor,
      borderWidth: templateData.borderWidth,
      borderRadius: templateData.borderRadius,
      nodeWidth: templateData.nodeWidth,
      nodeHeight: templateData.nodeHeight,
      padding: templateData.padding,
      hasShadow: templateData.hasShadow,
      shadowOpacity: templateData.shadowOpacity,
      nodeOpacity: templateData.nodeOpacity,
      selectedIcon: templateData.selectedIcon,
    });

    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 1500);
  };

  // Função para aplicar template em edge
  const applyEdgeTemplate = () => {
    if (!globalTemplate || globalTemplate.type !== 'edge' || !selectedEdge) return;

    const templateData = globalTemplate.data;
    console.log('Applying edge template:', templateData);

    const edgeUpdates: any = {
      style: {
        stroke: templateData.color,
        strokeWidth: templateData.width,
        opacity: templateData.opacity,
      },
      type: templateData.type,
      animated: templateData.animated,
    };

    if (templateData.style === "dashed") {
      edgeUpdates.style.strokeDasharray = "5,5";
    } else if (templateData.style === "dotted") {
      edgeUpdates.style.strokeDasharray = "2,2";
    } else {
      edgeUpdates.style.strokeDasharray = undefined;
    }

    edgeUpdates.labelStyle = { 
      fill: templateData.labelColor,
      fontWeight: templateData.labelBold ? 'bold' : 'normal',
      fontStyle: templateData.labelItalic ? 'italic' : 'normal',
      textDecoration: templateData.labelUnderline ? 'underline' : 'none'
    };

    if (templateData.arrowType && templateData.arrowType !== "none") {
      edgeUpdates.markerEnd = {
        type: templateData.arrowType,
        width: templateData.arrowSize || 20,
        height: templateData.arrowSize || 20,
        color: templateData.color
      };

      if (templateData.hasStartArrow) {
        edgeUpdates.markerStart = {
          type: templateData.arrowType,
          width: templateData.arrowSize || 20,
          height: templateData.arrowSize || 20,
          color: templateData.color
        };
      } else {
        edgeUpdates.markerStart = null;
      }
    } else {
      edgeUpdates.markerEnd = null;
      edgeUpdates.markerStart = null;
    }

    handleUpdateEdge(selectedEdge.id, edgeUpdates);

    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 1500);
  };

  // Função para limpar template
  const clearTemplate = () => {
    setGlobalTemplate(null);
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

  // Handler para geração com IA
  const handleAIGeneration = async (prompt: string, options: GenerationOptions) => {
    setAiGenerating(true);
    
    try {
      console.log('🤖 Gerando fluxograma com DeepSeek AI:', { prompt, options });
      
      try {
        const result = await AIFlowchartService.generateFlowchart(prompt, options);
        
        console.log('✅ Sucesso da API:', result);
        
        if (loadCanvasDataFuncRef.current) {
          loadCanvasDataFuncRef.current(result.nodes, result.edges);
        }
        
        setFlowTitle(result.title);
        
        setShowAIGenerator(false);
        setAiModalManuallyClosed(false);
        
        setTimeout(() => {
          alert(`🚀 Fluxograma "${result.title}" gerado com IA real!\n\n` +
                `📊 ${result.nodes.length} nós e ${result.edges.length} conexões criadas.\n\n` +
                `🎨 Você pode editá-lo livremente usando as ferramentas da sidebar.`);
        }, 500);
        
      } catch (apiError) {
        console.warn('⚠️ API falhou, tentando fallback local:', apiError);
        await simulateAIGeneration(prompt, options);
      }
      
    } catch (generalError) {
      console.error('❌ Erro geral na geração:', generalError);
      const message = generalError instanceof Error ? generalError.message : 'Erro desconhecido';
      alert(`❌ Erro ao gerar fluxograma: ${message}\n\nTente novamente ou use um prompt diferente.`);
    } finally {
      setAiGenerating(false);
    }
  };


  // Função simulada para fallback
  const simulateAIGeneration = async (prompt: string, options: GenerationOptions): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    const simulatedNodes: Node[] = [
      {
        id: `node-${Date.now()}-1`,
        type: 'custom',
        position: { x: 250, y: 50 },
        data: {
          label: 'ellipse',
          text: 'Início',
          backgroundColor: options.style === 'professional' ? '#10b981' : 
                          options.style === 'creative' ? '#ec4899' : '#6b7280',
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
          borderRadius: 8,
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

    if (options.includeDecisions) {
      simulatedNodes.push({
        id: `node-${Date.now()}-3`,
        type: 'custom',
        position: { x: 250, y: 450 },
        data: {
          label: 'triangle',
          text: 'Dados válidos?',
          backgroundColor: options.style === 'professional' ? '#f59e0b' : 
                          options.style === 'creative' ? '#ef4444' : '#6b7280',
          borderColor: '#d97706',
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
          selectedIcon: options.addIcons ? '❓' : '',
          isInteractive: false,
          actionType: 'none',
          linkedFlowId: '',
          customContent: {},
        }
      });
      
      simulatedNodes.push({
        id: `node-${Date.now()}-4`,
        type: 'custom',
        position: { x: 100, y: 650 },
        data: {
          label: 'ellipse',
          text: 'Sucesso',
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
          borderRadius: 8,
          hasShadow: true,
          shadowOpacity: 0.1,
          nodeOpacity: 1,
          selectedIcon: options.addIcons ? '✅' : '',
          isInteractive: false,
          actionType: 'none',
          linkedFlowId: '',
          customContent: {},
        }
      });
      
      simulatedNodes.push({
        id: `node-${Date.now()}-5`,
        type: 'custom',
        position: { x: 400, y: 650 },
        data: {
          label: 'square',
          text: 'Erro',
          backgroundColor: '#ef4444',
          borderColor: '#dc2626',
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
          selectedIcon: options.addIcons ? '❌' : '',
          isInteractive: false,
          actionType: 'none',
          linkedFlowId: '',
          customContent: {},
        }
      });
    }

    const simulatedEdges: Edge[] = [
      {
        id: `edge-${Date.now()}-1`,
        source: simulatedNodes[0].id,
        target: simulatedNodes[1].id,
        sourceHandle: 'bottom',
        targetHandle: 'top',
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#374151', strokeWidth: 2, opacity: 1 },
        markerEnd: {
          type: 'ArrowClosed' as any,
          width: 20,
          height: 20,
          color: '#374151',
        },
        data: {
          originalStroke: '#374151',
          originalStrokeWidth: 2,
          originalOpacity: 1,
          originalType: 'smoothstep',
          originalAnimated: true,
          originalMarkerEnd: {
            type: 'ArrowClosed',
            width: 20,
            height: 20,
            color: '#374151',
          },
          originalLabelStyle: { fill: '#374151' },
        }
      }
    ];

    if (options.includeDecisions && simulatedNodes.length > 2) {
      simulatedEdges.push({
        id: `edge-${Date.now()}-2`,
        source: simulatedNodes[1].id,
        target: simulatedNodes[2].id,
        sourceHandle: 'bottom',
        targetHandle: 'top',
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#374151', strokeWidth: 2, opacity: 1 },
        markerEnd: {
          type: 'ArrowClosed' as any,
          width: 20,
          height: 20,
          color: '#374151',
        },
        data: {
          originalStroke: '#374151',
          originalStrokeWidth: 2,
          originalOpacity: 1,
          originalType: 'smoothstep',
          originalAnimated: true,
          originalMarkerEnd: {
            type: 'ArrowClosed',
            width: 20,
            height: 20,
            color: '#374151',
          },
          originalLabelStyle: { fill: '#374151' },
        }
      });
      
      if (simulatedNodes.length > 3) {
        simulatedEdges.push({
          id: `edge-${Date.now()}-3`,
          source: simulatedNodes[2].id,
          target: simulatedNodes[3].id,
          sourceHandle: 'left',
          targetHandle: 'top',
          type: 'smoothstep',
          animated: true,
          label: 'Sim',
          style: { stroke: '#10b981', strokeWidth: 2, opacity: 1 },
          markerEnd: {
            type: 'ArrowClosed' as any,
            width: 20,
            height: 20,
            color: '#10b981',
          },
          data: {
            originalStroke: '#10b981',
            originalStrokeWidth: 2,
            originalOpacity: 1,
            originalType: 'smoothstep',
            originalAnimated: true,
            originalMarkerEnd: {
              type: 'ArrowClosed',
              width: 20,
              height: 20,
              color: '#10b981',
            },
            originalLabelStyle: { fill: '#10b981' },
          }
        });
        
        simulatedEdges.push({
          id: `edge-${Date.now()}-4`,
          source: simulatedNodes[2].id,
          target: simulatedNodes[4].id,
          sourceHandle: 'right',
          targetHandle: 'top',
          type: 'smoothstep',
          animated: true,
          label: 'Não',
          style: { stroke: '#ef4444', strokeWidth: 2, opacity: 1 },
          markerEnd: {
            type: 'ArrowClosed' as any,
            width: 20,
            height: 20,
            color: '#ef4444',
          },
          data: {
            originalStroke: '#ef4444',
            originalStrokeWidth: 2,
            originalOpacity: 1,
            originalType: 'smoothstep',
            originalAnimated: true,
            originalMarkerEnd: {
              type: 'ArrowClosed',
              width: 20,
              height: 20,
              color: '#ef4444',
            },
            originalLabelStyle: { fill: '#ef4444' },
          }
        });
      }
    }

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
  };

  // useEffect para controlar AI Generator
  useEffect(() => {
    if (currentRoute === 'creator') {
      const shouldShowAI = currentNodes.length === 0 && 
                          !editingFlowId && 
                          !aiGenerating && 
                          !aiModalManuallyClosed;
      
      setShowAIGenerator(shouldShowAI);
    } else {
      setShowAIGenerator(false);
    }
  }, [currentRoute, currentNodes.length, editingFlowId, aiGenerating, aiModalManuallyClosed]);

  useEffect(() => {
    if (!editingFlowId && currentNodes.length === 0 && currentRoute === 'creator') {
      setTimeout(() => {
        setAiModalManuallyClosed(false);
      }, 500);
    }
  }, [editingFlowId, currentNodes.length, activeTab]);

    useEffect(() => {
    // Carregar fluxos do Supabase automaticamente ao iniciar
    const loadInitialFlows = async () => {
      try {
        const result = await FlowService.loadFlows();
        if (result.success && result.flows && result.flows.length > 0) {
          const supabaseFlows = result.flows.map(flow => ({
            id: flow.id,
            title: flow.title,
            description: flow.description || '',
            nodes: flow.nodes,
            edges: flow.edges,
            publishedAt: flow.publishedAt,
            tags: flow.tags || [],
            category: flow.category || 'general',
            isPublic: Boolean(flow.isPublic) // ✅ IMPORTANTE
          }));
          
          handleSyncWithSupabase(supabaseFlows);
        }
      } catch (error) {
        console.warn('Erro ao carregar fluxos iniciais:', error);
        // Não mostrar erro para o usuário - funciona offline também
      }
    };

    loadInitialFlows();
  }, []); // Executar apenas uma vez ao montar o componente

  // ✅ RENDERIZAÇÃO CONDICIONAL: Verificar se é modo público primeiro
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
                onClearTemplate={clearTemplate}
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