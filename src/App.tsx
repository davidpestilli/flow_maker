import { useState, useRef, useEffect } from "react";
import type { Node, Edge } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";
import Publisher from "./pages/Publisher";
import PublicViewerPage from "./pages/PublicViewerPage"; // NOVO
import AIGeneratorModal from "./components/AIGeneratorModal";
import { AIFlowchartService } from './services/aiService';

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
    isPublic?: boolean; // NOVO
  }>>([]);
  const [currentNodes, setCurrentNodes] = useState<Node[]>([]);
  const [currentEdges, setCurrentEdges] = useState<Edge[]>([]);

  // Estado para controlar se estamos editando um fluxo existente
  const [editingFlowId, setEditingFlowId] = useState<string | null>(null);

  // Referência para a função de carregar dados no canvas
  const loadCanvasDataFuncRef = useRef<((nodes: Node[], edges: Edge[]) => void) | null>(null);

    // NOVOS ESTADOS para AI Generator:
    const [showAIGenerator, setShowAIGenerator] = useState(true); // Mostrar ao entrar na aba Creator
    const [aiGenerating, setAiGenerating] = useState(false);

  // NOVO: useEffect para detectar rota na URL
  useEffect(() => {
    const checkRoute = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      
      // Verificar se é uma rota de visualização pública
      if (path.includes('/view/') || hash.includes('/view/')) {
        const flowId = path.split('/view/')[1] || hash.split('/view/')[1];
        if (flowId) {
          setCurrentRoute('public-view');
          setPublicFlowId(flowId);
          return;
        }
      }
      
      // Verificar se há parâmetros de rota SPA no hash
      if (hash.includes('?/view/')) {
        const flowId = hash.split('?/view/')[1];
        if (flowId) {
          setCurrentRoute('public-view');
          setPublicFlowId(flowId);
          return;
        }
      }
      
      // Rota padrão
      setCurrentRoute('creator');
      setPublicFlowId(null);
    };

    // Verificar rota inicial
    checkRoute();

    // Escutar mudanças na URL
    const handlePopState = () => {
      checkRoute();
    };

    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // NOVO: Função para voltar do modo público
  const handleBackFromPublicView = () => {
    setCurrentRoute('publisher');
    setPublicFlowId(null);
    // Atualizar URL sem recarregar a página
    window.history.pushState({}, '', window.location.origin);
  };

  // useEffect para resetar dados quando trocar de aba
  useEffect(() => {
    if (activeTab === 'creator') {
      // Resetar título quando voltar para Creator (opcional)
      // setFlowTitle("Novo Fluxograma");
    }
  }, [activeTab]);

  // Handler para mudança de aba
  const handleTabChange = (tab: 'creator' | 'publisher') => {
    setActiveTab(tab);
    
    // Limpar seleções quando trocar de aba
    setSelectedNode(null);
    setSelectedEdge(null);
    setSelectedNodes([]);
    setSelectedEdges([]);

    // NOVA LINHA: Mostrar AI Generator se voltando para Creator vazio
    if (tab === 'creator' && currentNodes.length === 0 && !editingFlowId) {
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
              // Manter dados extras se existirem
              description: flow.description,
              tags: flow.tags,
              category: flow.category,
              isPublic: flow.isPublic // NOVO: manter status público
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
        description: '', // Valor padrão
        tags: [], // Valor padrão
        category: 'general', // Valor padrão
        isPublic: false // NOVO: fluxos começam como privados
      };
      
      setPublishedFlows(prev => [...prev, flowData]);
    }
    
    // Trocar automaticamente para a aba Publisher
    setActiveTab('publisher');
    setCurrentRoute('publisher'); // NOVO
  };

  // Função para editar um fluxograma publicado
  const handleEditFlow = (flowId: string) => {
    const flowToEdit = publishedFlows.find(flow => flow.id === flowId);
    
    if (!flowToEdit) {
      console.error('Fluxograma não encontrado:', flowId);
      return;
    }

    // Definir o ID do fluxo sendo editado
    setEditingFlowId(flowId);
    
    // Carregar dados no estado do App
    setFlowTitle(flowToEdit.title);
    setCurrentNodes(flowToEdit.nodes);
    setCurrentEdges(flowToEdit.edges);
    
    // Mudar para a aba Creator primeiro
    setActiveTab('creator');
    setCurrentRoute('creator'); // NOVO
    
    // Carregar dados no canvas após a aba ter mudado
    setTimeout(() => {
      if (loadCanvasDataFuncRef.current) {
        console.log('Loading flow data into canvas:', flowToEdit.nodes, flowToEdit.edges);
        loadCanvasDataFuncRef.current(flowToEdit.nodes, flowToEdit.edges);
      }
    }, 100);
    
    // Limpar seleções
    setSelectedNode(null);
    setSelectedEdge(null);
    setSelectedNodes([]);
    setSelectedEdges([]);
  };

  // Função para cancelar edição
  const handleCancelEdit = () => {
    setEditingFlowId(null);
    setFlowTitle("Novo Fluxograma");
    
    // Limpar canvas
    if (loadCanvasDataFuncRef.current) {
      loadCanvasDataFuncRef.current([], []);
    }

    // NOVA LINHA: Mostrar AI Generator após cancelar edição
    setTimeout(() => {
      setShowAIGenerator(true);
    }, 100);
  };

  // Função para duplicar um fluxograma
  const handleDuplicateFlow = (flowId: string) => {
    const flowToDuplicate = publishedFlows.find(flow => flow.id === flowId);
    
    if (!flowToDuplicate) {
      console.error('Fluxograma não encontrado:', flowId);
      return;
    }

    // Criar cópia com novo ID e título
    const duplicatedFlow = {
      ...flowToDuplicate,
      id: `flow-${Date.now()}`,
      title: `${flowToDuplicate.title} (Cópia)`,
      publishedAt: new Date(),
      isPublic: false, // NOVO: duplicatas começam como privadas
      // Criar novos IDs para nós e edges para evitar conflitos
      nodes: flowToDuplicate.nodes.map(node => ({
        ...node,
        id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      })),
      edges: flowToDuplicate.edges.map(edge => ({
        ...edge,
        id: `edge-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      }))
    };

    setPublishedFlows(prev => [...prev, duplicatedFlow]);
  };

  // Função para excluir um fluxograma
  const handleDeleteFlow = (flowId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este fluxograma? Esta ação não pode ser desfeita.')) {
      setPublishedFlows(prev => prev.filter(flow => flow.id !== flowId));
      
      // Se estávamos editando este fluxo, cancelar a edição
      if (editingFlowId === flowId) {
        handleCancelEdit();
      }
    }
  };

  // NOVA: Função para atualizar status público de um fluxo
  const handleUpdateFlowPublicStatus = (flowId: string, isPublic: boolean) => {
    setPublishedFlows(prev => prev.map(flow => 
      flow.id === flowId 
        ? { ...flow, isPublic }
        : flow
    ));
  };

  // NOVA: Função para sincronizar com fluxos do Supabase
  const handleSyncWithSupabase = (supabaseFlows: Array<{
    id: string;
    title: string;
    nodes: Node[];
    edges: Edge[];
    publishedAt: Date;
    description?: string;
    tags?: string[];
    category?: string;
    isPublic?: boolean; // NOVO
  }>) => {
    // Merge inteligente: manter fluxos locais que não estão no Supabase
    // e adicionar/atualizar fluxos do Supabase
    setPublishedFlows(prevFlows => {
      const supabaseIds = new Set(supabaseFlows.map(f => f.id));
      const localOnlyFlows = prevFlows.filter(f => !supabaseIds.has(f.id));
      
      // Combinar fluxos locais únicos + fluxos do Supabase
      return [...localOnlyFlows, ...supabaseFlows];
    });
  };

  const handleCanvasDataUpdate = (nodes: Node[], edges: Edge[]) => {
    setCurrentNodes(nodes);
    setCurrentEdges(edges);

    // NOVA FUNCIONALIDADE: Se o canvas ficar vazio e não estiver editando, mostrar AI Generator
    if (nodes.length === 0 && !editingFlowId && activeTab === 'creator') {
      setTimeout(() => {
        setShowAIGenerator(true);
      }, 300);
    }
  };

// Substituir as funções copyNodeTemplate e copyEdgeTemplate no App.tsx
// E adicionar uma ref para capturar os dados atuais da sidebar

// Adicionar essas refs no início do componente App (após as outras refs)
const currentSidebarNodeDataRef = useRef<any>(null);
const currentSidebarEdgeDataRef = useRef<any>(null);

// Função para atualizar dados atuais da sidebar (chamada pela sidebar)
const updateCurrentSidebarData = (nodeData: any, edgeData: any) => {
  currentSidebarNodeDataRef.current = nodeData;
  currentSidebarEdgeDataRef.current = edgeData;
};

// Função para copiar template de nó - CORRIGIDA
const copyNodeTemplate = () => {
  if (!selectedNode) return;
  
  // CORREÇÃO: Usar dados da sidebar em vez do nó diretamente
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
  
  // Mostrar feedback visual
  setShowTemplateSuccess(true);
  setTimeout(() => setShowTemplateSuccess(false), 2000);
};

// Função para copiar template de edge - CORRIGIDA
const copyEdgeTemplate = () => {
  if (!selectedEdge) return;
  
  // CORREÇÃO: Usar dados da sidebar em vez do edge diretamente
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
  
  // Mostrar feedback visual
  setShowTemplateSuccess(true);
  setTimeout(() => setShowTemplateSuccess(false), 2000);
};

  // Função para aplicar template em nó
    const applyNodeTemplate = () => {
      if (!globalTemplate || globalTemplate.type !== 'node' || !selectedNode) return;

      // CORREÇÃO: Aplicar todos os dados do template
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

      // Mostrar feedback visual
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

      // Adicionar strokeDasharray baseado no estilo
      if (templateData.style === "dashed") {
        edgeUpdates.style.strokeDasharray = "5,5";
      } else if (templateData.style === "dotted") {
        edgeUpdates.style.strokeDasharray = "2,2";
      } else {
        edgeUpdates.style.strokeDasharray = undefined;
      }

      // Adicionar label se existir
        edgeUpdates.labelStyle = { 
          fill: templateData.labelColor,
          fontWeight: templateData.labelBold ? 'bold' : 'normal',
          fontStyle: templateData.labelItalic ? 'italic' : 'normal',
          textDecoration: templateData.labelUnderline ? 'underline' : 'none'
        };

      // Adicionar markers com verificação do arrowType
      if (templateData.arrowType && templateData.arrowType !== "none") {
        edgeUpdates.markerEnd = {
          type: templateData.arrowType,
          width: templateData.arrowSize || 20,
          height: templateData.arrowSize || 20,
          color: templateData.color
        };

        // Adicionar seta inicial se necessário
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
        // Remover setas se o template não tem setas
        edgeUpdates.markerEnd = null;
        edgeUpdates.markerStart = null;
      }

      handleUpdateEdge(selectedEdge.id, edgeUpdates);

      // Mostrar feedback visual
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

  // NOVO: Renderização condicional baseada na rota
  if (currentRoute === 'public-view' && publicFlowId) {
    return (
      <PublicViewerPage 
        flowId={publicFlowId} 
        onClose={handleBackFromPublicView}
      />
    );
  }


   // NOVA FUNÇÃO: Handler para geração com IA
const handleAIGeneration = async (prompt: string, options: GenerationOptions) => {
  setAiGenerating(true);
  
  try {
    console.log('🤖 Gerando fluxograma com DeepSeek AI:', { prompt, options });
    
    // ✅ TENTAR API REAL PRIMEIRO
    try {
      const result = await AIFlowchartService.generateFlowchart(prompt, options);
      
      console.log('✅ Sucesso da API:', result);
      
      // Carregar resultado da API no canvas
      if (loadCanvasDataFuncRef.current) {
        loadCanvasDataFuncRef.current(result.nodes, result.edges);
      }
      
      // Atualizar título do fluxograma
      setFlowTitle(result.title);
      
      // Fechar modal
      setShowAIGenerator(false);
      
      // Mostrar feedback de sucesso
      setTimeout(() => {
        alert(`🚀 Fluxograma "${result.title}" gerado com IA real!\n\n` +
              `📊 ${result.nodes.length} nós e ${result.edges.length} conexões criadas.\n\n` +
              `🎨 Você pode editá-lo livremente usando as ferramentas da sidebar.`);
      }, 500);
      
    } catch (apiError) {
      console.warn('⚠️ API falhou, tentando fallback local:', apiError);
      
      // Se API falhar, usar simulação como backup
      const errorMessage = apiError instanceof Error ? apiError.message : 'Erro desconhecido';
      
      // Mostrar erro específico da API
      if (errorMessage.includes('VITE_DEEPSEEK_API_KEY')) {
        alert('🔑 API Key não configurada.\n\nConfigurando fallback local...');
      } else if (errorMessage.includes('API Error')) {
        alert(`🌐 Erro na API DeepSeek: ${errorMessage}\n\nUsando geração local...`);
      } else {
        alert(`⚠️ Falha na IA: ${errorMessage}\n\nUsando template local...`);
      }
      
      // Fallback para simulação local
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

  // FUNÇÃO SIMULADA (substituir pela implementação real da API):
  const simulateAIGeneration = async (prompt: string, options: GenerationOptions): Promise<void> => {
    // Simular delay da API
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Exemplo de resultado simulado baseado no prompt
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
        position: { x: 250, y: 200 },
        data: {
          label: 'rectangle',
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

    // Adicionar nó de decisão se habilitado
    if (options.includeDecisions) {
      simulatedNodes.push({
        id: `node-${Date.now()}-3`,
        type: 'custom',
        position: { x: 250, y: 350 },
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
    }

    const simulatedEdges: Edge[] = [
      {
        id: `edge-${Date.now()}-1`,
        source: simulatedNodes[0].id,
        target: simulatedNodes[1].id,
        sourceHandle: null,
        targetHandle: null,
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

    // Adicionar edge para nó de decisão se existir
    if (options.includeDecisions && simulatedNodes.length > 2) {
      simulatedEdges.push({
        id: `edge-${Date.now()}-2`,
        source: simulatedNodes[1].id,
        target: simulatedNodes[2].id,
        sourceHandle: null,
        targetHandle: null,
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
    }

    // Definir título baseado no prompt
    const generatedTitle = prompt.includes('login') ? 'Sistema de Login' :
                          prompt.includes('pagamento') ? 'Processo de Pagamento' :
                          prompt.includes('aprovação') ? 'Fluxo de Aprovação' :
                          'Processo Gerado por IA';

    // Carregar no canvas
    if (loadCanvasDataFuncRef.current) {
      loadCanvasDataFuncRef.current(simulatedNodes, simulatedEdges);
    }

    // Atualizar título do fluxograma
    setFlowTitle(generatedTitle);

    // Fechar modal
    setShowAIGenerator(false);

    // Mostrar feedback de sucesso
    setTimeout(() => {
      alert(`✨ Fluxograma "${generatedTitle}" gerado com sucesso!\n\n🎨 Você pode agora editá-lo livremente usando as ferramentas da sidebar.`);
    }, 500);
  };

  // Adicione este useEffect logo após a função simulateAIGeneration:
  
  // NOVA FUNÇÃO: Controlar exibição do modal quando trocar de aba
  useEffect(() => {
    if (activeTab === 'creator') {
      // Mostrar AI Generator apenas se o canvas estiver vazio e não estiver editando
      const shouldShowAI = currentNodes.length === 0 && !editingFlowId && !aiGenerating;
      setShowAIGenerator(shouldShowAI);
    } else {
      setShowAIGenerator(false);
    }
  }, [activeTab, currentNodes.length, editingFlowId, aiGenerating]);


  return (
    // CORREÇÃO PRINCIPAL: Remover altura fixa e usar estrutura flexível para scroll
    <div className="h-screen flex flex-col">
      <Navbar activeTab={activeTab} onTabChange={handleTabChange} />
      
      {/* CORREÇÃO: Container principal com altura flexível */}
      <div className="flex-1 flex overflow-hidden">
        {/* Renderizar conteúdo baseado na aba ativa */}
        {currentRoute === 'creator' ? (
          <>
            {/* SIDEBAR COM LARGURA FIXA - apenas na aba Creator */}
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
                // Props do template
                globalTemplate={globalTemplate}
                showTemplateSuccess={showTemplateSuccess}
                onCopyNodeTemplate={copyNodeTemplate}
                onCopyEdgeTemplate={copyEdgeTemplate}
                onApplyNodeTemplate={applyNodeTemplate}
                onApplyEdgeTemplate={applyEdgeTemplate}
                onClearTemplate={clearTemplate}
                // Props para arquivos
                flowTitle={flowTitle}
                onFlowTitleChange={handleFlowTitleChange}
                onPublishFlow={handlePublishFlow}
                nodes={currentNodes}
                edges={currentEdges}
                // Props para interações
                publishedFlows={publishedFlows}
                // Props para edição
                editingFlowId={editingFlowId}
                onCancelEdit={handleCancelEdit}
                // NOVA PROP:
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
                // Prop para carregamento de dados
                setLoadCanvasDataFunc={setLoadCanvasDataFunc}
              />
            </div>

            <AIGeneratorModal
              isOpen={showAIGenerator}
              onClose={() => setShowAIGenerator(false)}
              onGenerateFlowchart={handleAIGeneration}
              isLoading={aiGenerating}
            />
            
          </>
        ) : (
          /* CORREÇÃO FINAL: Aba Publisher com position relative para permitir scroll absoluto */
          <div style={{ position: 'relative', flex: 1 }}>
            <Publisher 
              publishedFlows={publishedFlows}
              // Props para ações de gerenciamento
              onEditFlow={handleEditFlow}
              onDuplicateFlow={handleDuplicateFlow}
              onDeleteFlow={handleDeleteFlow}
              // NOVA PROP: para sincronização com Supabase
              onSyncWithSupabase={handleSyncWithSupabase}
              // NOVA PROP: para atualizar status público
              onUpdateFlowPublicStatus={handleUpdateFlowPublicStatus}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default App;