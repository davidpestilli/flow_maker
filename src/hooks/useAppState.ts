// hooks/useAppState.ts - Gerenciamento central de estado da aplicação
import { useState, useRef, useEffect } from "react";
import type { Node, Edge } from "reactflow";
import { FlowService } from '../services/flowService';

export interface PublishedFlow {
  id: string;
  title: string;
  nodes: Node[];
  edges: Edge[];
  publishedAt: Date;
  description?: string;
  tags?: string[];
  category?: string;
  isPublic?: boolean;
}

export const useAppState = () => {
  // =============== ESTADOS DE ROTEAMENTO ===============
  const [currentRoute, setCurrentRoute] = useState<'creator' | 'publisher' | 'public-view'>('creator');
  const [publicFlowId, setPublicFlowId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'creator' | 'publisher'>('creator');

  // =============== ESTADOS DE SELEÇÃO ===============
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<Edge | null>(null);
  const [selectedNodes, setSelectedNodes] = useState<Node[]>([]);
  const [selectedEdges, setSelectedEdges] = useState<Edge[]>([]);

  // =============== REFERÊNCIAS PARA FUNÇÕES ===============
  const updateNodeFuncRef = useRef<((nodeId: string, updates: any) => void) | null>(null);
  const updateEdgeFuncRef = useRef<((edgeId: string, updates: any) => void) | null>(null);
  const loadCanvasDataFuncRef = useRef<((nodes: Node[], edges: Edge[]) => void) | null>(null);
  const currentSidebarNodeDataRef = useRef<any>(null);
  const currentSidebarEdgeDataRef = useRef<any>(null);

  // =============== ESTADOS DE DADOS ===============
  const [flowTitle, setFlowTitle] = useState("Novo Fluxograma");
  const [publishedFlows, setPublishedFlows] = useState<PublishedFlow[]>([]);
  const [currentNodes, setCurrentNodes] = useState<Node[]>([]);
  const [currentEdges, setCurrentEdges] = useState<Edge[]>([]);
  const [editingFlowId, setEditingFlowId] = useState<string | null>(null);
  const [globalTemplate, setGlobalTemplate] = useState<any>(null);

  // =============== ESTADOS DO AI GENERATOR ===============
  const [showAIGenerator, setShowAIGenerator] = useState(true);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiModalManuallyClosed, setAiModalManuallyClosed] = useState(false);

  // =============== EFEITOS PARA CONTROLE DE ROTAS ===============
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

  // =============== EFEITO PARA CONTROLE DO AI GENERATOR ===============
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

  // =============== EFEITO PARA RESETAR AI MODAL ===============
  useEffect(() => {
    if (!editingFlowId && currentNodes.length === 0 && currentRoute === 'creator') {
      setTimeout(() => {
        setAiModalManuallyClosed(false);
      }, 500);
    }
  }, [editingFlowId, currentNodes.length, currentRoute]);

  // =============== EFEITO PARA CARREGAR FLUXOS INICIAIS ===============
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
            isPublic: Boolean(flow.isPublic)
          }));
          
          setPublishedFlows(supabaseFlows);
        }
      } catch (error) {
        console.warn('Erro ao carregar fluxos iniciais:', error);
        // Não mostrar erro para o usuário - funciona offline também
      }
    };

    loadInitialFlows();
  }, []); // Executar apenas uma vez ao montar o componente

  // =============== EFEITO PARA RESETAR DADOS AO TROCAR DE ABA ===============
  useEffect(() => {
    if (activeTab === 'creator') {
      // Resetar título quando voltar para Creator (opcional)
    }
  }, [activeTab]);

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
    globalTemplate,
    setGlobalTemplate,
    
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
  };
};