import { useState, useRef, useEffect } from "react";
import type { Node, Edge } from "reactflow";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Criacao from "./pages/Criacao";
import Publisher from "./pages/Publisher";

const App = () => {
  // Estado para controlar a aba ativa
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
  }>>([]);
  const [currentNodes, setCurrentNodes] = useState<Node[]>([]);
  const [currentEdges, setCurrentEdges] = useState<Edge[]>([]);

  // Estado para controlar se estamos editando um fluxo existente
  const [editingFlowId, setEditingFlowId] = useState<string | null>(null);

  // Referência para a função de carregar dados no canvas
  const loadCanvasDataFuncRef = useRef<((nodes: Node[], edges: Edge[]) => void) | null>(null);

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
              category: flow.category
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
        category: 'general' // Valor padrão
      };
      
      setPublishedFlows(prev => [...prev, flowData]);
    }
    
    // Trocar automaticamente para a aba Publisher
    setActiveTab('publisher');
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

  // Função para receber dados do canvas (chamada pelo Criacao.tsx)
  const handleCanvasDataUpdate = (nodes: Node[], edges: Edge[]) => {
    setCurrentNodes(nodes);
    setCurrentEdges(edges);
  };

  // Função para copiar template de nó
  const copyNodeTemplate = (templateData: any) => {
    const nodeTemplate = {
      type: 'node',
      data: templateData,
      sourceNodeId: selectedNode?.id
    };

    setGlobalTemplate(nodeTemplate);
    
    // Mostrar feedback visual
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  };

  // Função para copiar template de edge
  const copyEdgeTemplate = (templateData: any) => {
    const edgeTemplate = {
      type: 'edge',
      data: templateData,
      sourceEdgeId: selectedEdge?.id
    };

    setGlobalTemplate(edgeTemplate);
    
    // Mostrar feedback visual
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 2000);
  };

  // Função para aplicar template em nó
  const applyNodeTemplate = () => {
    if (!globalTemplate || globalTemplate.type !== 'node' || !selectedNode) return;

    handleUpdateNode(selectedNode.id, globalTemplate.data);

    // Mostrar feedback visual
    setShowTemplateSuccess(true);
    setTimeout(() => setShowTemplateSuccess(false), 1500);
  };

  // Função para aplicar template em edge
  const applyEdgeTemplate = () => {
    if (!globalTemplate || globalTemplate.type !== 'edge' || !selectedEdge) return;

    const edgeUpdates: any = {
      style: {
        stroke: globalTemplate.data.color,
        strokeWidth: globalTemplate.data.width,
        opacity: globalTemplate.data.opacity,
      },
      type: globalTemplate.data.type,
      animated: globalTemplate.data.animated,
    };

    // Adicionar strokeDasharray baseado no estilo
    if (globalTemplate.data.style === "dashed") {
      edgeUpdates.style.strokeDasharray = "5,5";
    } else if (globalTemplate.data.style === "dotted") {
      edgeUpdates.style.strokeDasharray = "2,2";
    }

    // Adicionar label se existir
    if (globalTemplate.data.label) {
      edgeUpdates.label = globalTemplate.data.label;
      edgeUpdates.labelStyle = { 
        fill: globalTemplate.data.labelColor,
        fontWeight: globalTemplate.data.labelBold ? 'bold' : 'normal',
        fontStyle: globalTemplate.data.labelItalic ? 'italic' : 'normal',
        textDecoration: globalTemplate.data.labelUnderline ? 'underline' : 'none'
      };
    }

    // Adicionar markers com verificação do arrowType
    if (globalTemplate.data.arrowType && globalTemplate.data.arrowType !== "none") {
      edgeUpdates.markerEnd = {
        type: globalTemplate.data.arrowType,
        width: globalTemplate.data.arrowSize || 20,
        height: globalTemplate.data.arrowSize || 20,
        color: globalTemplate.data.color
      };

      // Adicionar seta inicial se necessário
      if (globalTemplate.data.hasStartArrow) {
        edgeUpdates.markerStart = {
          type: globalTemplate.data.arrowType,
          width: globalTemplate.data.arrowSize || 20,
          height: globalTemplate.data.arrowSize || 20,
          color: globalTemplate.data.color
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

  return (
    // CORREÇÃO PRINCIPAL: Remover altura fixa e usar estrutura flexível para scroll
    <div className="h-screen flex flex-col">
      <Navbar activeTab={activeTab} onTabChange={handleTabChange} />
      
      {/* CORREÇÃO: Container principal com altura flexível */}
      <div className="flex-1 flex overflow-hidden">
        {/* Renderizar conteúdo baseado na aba ativa */}
        {activeTab === 'creator' ? (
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
                onCopyNodeTemplate={() => copyNodeTemplate({})}
                onCopyEdgeTemplate={() => copyEdgeTemplate({})}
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
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default App;