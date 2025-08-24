// hooks/useAppState.ts - Gerenciamento central de estado da aplicação COMPLETO com Folders + Supabase
import { useState, useRef, useEffect, useCallback } from "react";
import type { Node, Edge } from "reactflow";
import { FlowService } from '../services/flowService';
import type { Folder } from '../types/folderTypes';
import { useTemplateLogic } from './useTemplateLogic';
import { useClipboardSync } from './useClipboardSync';
// import { useSupabaseFolderSync } from './useSupabaseFolderSync'; // Comentado temporariamente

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
  folderId?: string | null; // 🆕 NOVA PROPRIEDADE para sistema de pastas
}

export const useAppState = () => {
  // 🆕 NOVO: Hook de sincronização com Supabase (comentado temporariamente)
  /*
  const {
    folders: supabaseFolders,
    flows: supabaseFlows,
    isLoading: supabaseLoading,
    error: supabaseError,
    isConnected: supabaseConnected,
    lastSync,
    // Ações do Supabase
    syncFromSupabase,
    createFolder: createSupabaseFolder,
    moveFlowToFolder: moveSupabaseFlowToFolder,
    deleteFolder: deleteSupabaseFolder,
    renameFolder: renameSupabaseFolder,
    checkConnection
  } = useSupabaseFolderSync()
  */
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
  const [highlightedFlowId, setHighlightedFlowId] = useState<string | null>(null);

  // =============== 🆕 ESTADOS DE FOLDERS ===============
  const [folders, setFolders] = useState<Folder[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null); // 🆕 Para rastrear pasta atual

  // =============== ESTADOS DO AI GENERATOR ===============
  const [showAIGenerator, setShowAIGenerator] = useState(true);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiModalManuallyClosed, setAiModalManuallyClosed] = useState(false);

  // =============== ESTADOS DE FEEDBACK ===============
  const [showPublishSuccess, setShowPublishSuccess] = useState(false);
  const [publishMessage, setPublishMessage] = useState("");
  const [supabaseConnected, setSupabaseConnected] = useState<boolean | null>(null);
  const [pendingFlowData, setPendingFlowData] = useState<{nodes: Node[], edges: Edge[]} | null>(null);

  // =============== HANDLERS PRINCIPAIS ===============
  
  const handleNodeSelect = useCallback((node: Node | null) => {
    setSelectedNode(node);
    if (node) {
      setSelectedEdge(null);
    }
  }, []);

  const handleEdgeSelect = useCallback((edge: Edge | null) => {
    setSelectedEdge(edge);
    if (edge) {
      setSelectedNode(null);
    }
  }, []);

  const handleUpdateNode = useCallback((nodeId: string, updates: any) => {
    if (updateNodeFuncRef.current) {
      updateNodeFuncRef.current(nodeId, updates);
    }
  }, []);

  const handleUpdateEdge = useCallback((edgeId: string, updates: any) => {
    if (updateEdgeFuncRef.current) {
      updateEdgeFuncRef.current(edgeId, updates);
    }
  }, []);

  const setUpdateNodeFunc = useCallback((func: (nodeId: string, updates: any) => void) => {
    updateNodeFuncRef.current = func;
  }, []);

  const setUpdateEdgeFunc = useCallback((func: (edgeId: string, updates: any) => void) => {
    updateEdgeFuncRef.current = func;
  }, []);

  const setLoadCanvasDataFunc = useCallback((func: (nodes: Node[], edges: Edge[]) => void) => {
    console.log('🔧 setLoadCanvasDataFunc chamado!');
    loadCanvasDataFuncRef.current = func;
    
    // Verificar se há dados pendentes para carregar
    if (pendingFlowData && func) {
      console.log('🚀 Carregando dados pendentes imediatamente:', {
        nodes: pendingFlowData.nodes.length,
        edges: pendingFlowData.edges.length
      });
      func(pendingFlowData.nodes, pendingFlowData.edges);
      // NÃO resetar pendingFlowData aqui para evitar perda durante remontagem
      // setPendingFlowData(null);
    } else {
      console.log('🕰️ Não há dados pendentes ou func é null:', { 
        hasPendingData: !!pendingFlowData, 
        hasFunc: !!func 
      });
    }
  }, [pendingFlowData]);

  const handleFlowTitleChange = useCallback((title: string) => {
    setFlowTitle(title);
  }, []);

  // =============== FUNÇÃO DE PUBLICAÇÃO ===============
  
  const handlePublishFlow = useCallback(async () => {
    let updatedFlowId: string | null = null;
    let flowToSave: PublishedFlow | null = null;
    
    // 1. PRIMEIRO: Publicação local (sempre funciona)
    if (editingFlowId) {
      // Se estamos editando, atualizar o fluxo existente
      updatedFlowId = editingFlowId;
      
      setPublishedFlows((prev) => {
        const updatedFlows = prev.map(flow => 
          flow.id === editingFlowId 
            ? { ...flow, title: flowTitle, nodes: currentNodes, edges: currentEdges }
            : flow
        );
        
        // Reordenar para colocar o fluxo editado no topo
        const editedFlow = updatedFlows.find(flow => flow.id === editingFlowId);
        const otherFlows = updatedFlows.filter(flow => flow.id !== editingFlowId);
        
        return editedFlow ? [editedFlow, ...otherFlows] : updatedFlows;
      });
      
      setEditingFlowId(null);
      
      // 🔧 CORREÇÃO: Buscar o fluxo editado e definir para salvamento no Supabase
      const existingFlow = publishedFlows.find((f) => f.id === updatedFlowId);
      if (existingFlow) {
        flowToSave = { 
          ...existingFlow, 
          title: flowTitle, 
          nodes: currentNodes, 
          edges: currentEdges 
        };
      }
    } else {
      // Criar novo fluxo
      updatedFlowId = `flow-${Date.now()}`;
      flowToSave = {
        id: updatedFlowId,
        title: flowTitle,
        nodes: currentNodes,
        edges: currentEdges,
        publishedAt: new Date(),
        description: '',
        tags: [],
        category: 'general',
        isPublic: false,
        folderId: currentFolderId // 🆕 Usar pasta atual em vez de sempre null
      };
      setPublishedFlows((prev) => [flowToSave!, ...prev]);
    }

    // 2. SEGUNDO: Tentar salvamento automático no Supabase
    if (supabaseConnected && flowToSave) {
      try {
        const result = await FlowService.saveFlow(flowToSave);
        
        if (result.success) {
          setPublishMessage("Fluxograma salvo e publicado com sucesso!");
          setShowPublishSuccess(true);
        } else {
          setPublishMessage(
            "Fluxograma publicado localmente, mas não foi possível salvar no Supabase. " +
            "Tente salvar novamente pelo botão 'Salvar' no card do fluxo na aba Publisher."
          );
          setShowPublishSuccess(true);
        }
      } catch (error) {
        setPublishMessage(
          "Fluxograma publicado localmente, mas ocorreu um erro ao salvar no Supabase. " +
          "Tente salvar novamente pelo botão 'Salvar' no card do fluxo na aba Publisher."
        );
        setShowPublishSuccess(true);
      }
    } else {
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

    // 3. COMPORTAMENTO APÓS SALVAR - Navegar para Publisher e destacar fluxo
    if (editingFlowId || updatedFlowId) {
      setActiveTab('publisher');
      setCurrentRoute('publisher');
      
      setHighlightedFlowId(updatedFlowId);
      
      setTimeout(() => {
        setHighlightedFlowId(null);
      }, 1000);
    }

    // 4. LIMPAR FEEDBACK APÓS 5 SEGUNDOS
    setTimeout(() => {
      setShowPublishSuccess(false);
      setPublishMessage("");
    }, 5000);

    // 5. RESETAR TÍTULO
    setFlowTitle("Novo Fluxograma");
  }, [editingFlowId, flowTitle, currentNodes, currentEdges, supabaseConnected, currentFolderId, publishedFlows]);

  // =============== HANDLERS DE FLUXOS ===============
  
  const handleEditFlow = useCallback((flowId: string) => {
    console.log('📝 useAppState: Iniciando edição do fluxo:', flowId);
    const flow = publishedFlows.find(f => f.id === flowId);
    if (flow) {
      console.log('✅ Fluxo encontrado:', { title: flow.title, nodes: flow.nodes.length, edges: flow.edges.length });
      
      setEditingFlowId(flowId);
      setFlowTitle(flow.title);
      
      const pendingData = {
        nodes: flow.nodes,
        edges: flow.edges
      };
      
      console.log('💾 Definindo pendingFlowData:', pendingData);
      setPendingFlowData(pendingData);
      
      console.log('🔄 Navegando para Creator...');
      setActiveTab('creator');
      setCurrentRoute('creator');
    } else {
      console.error('❌ Fluxo não encontrado:', flowId);
    }
  }, [publishedFlows]);

  const handleDeleteFlow = useCallback((flowId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este fluxograma?')) {
      setPublishedFlows(prev => prev.filter(flow => flow.id !== flowId));
      
      // Salvar no localStorage
      const updatedFlows = publishedFlows.filter(flow => flow.id !== flowId);
      localStorage.setItem('publishedFlows', JSON.stringify(updatedFlows));
    }
  }, [publishedFlows]);

  const handleCloneFlow = useCallback((flow: PublishedFlow) => {
    const clonedFlow: PublishedFlow = {
      ...flow,
      id: `flow-${Date.now()}`,
      title: `${flow.title} (Cópia)`,
      publishedAt: new Date(),
      folderId: null // 🆕 Clones vão para Raiz por padrão
    };
    
    setPublishedFlows(prev => [clonedFlow, ...prev]);
    
    // Salvar no localStorage
    const updatedFlows = [clonedFlow, ...publishedFlows];
    localStorage.setItem('publishedFlows', JSON.stringify(updatedFlows));
  }, [publishedFlows]);

  const handleUpdateFlowPublicStatus = useCallback((flowId: string, isPublic: boolean) => {
    setPublishedFlows(prev => 
      prev.map(flow => 
        flow.id === flowId ? { ...flow, isPublic } : flow
      )
    );
    
    // Salvar no localStorage
    const updatedFlows = publishedFlows.map(flow => 
      flow.id === flowId ? { ...flow, isPublic } : flow
    );
    localStorage.setItem('publishedFlows', JSON.stringify(updatedFlows));
  }, [publishedFlows]);

  const handleCancelEdit = useCallback(() => {
    if (window.confirm('Tem certeza que deseja cancelar a edição? Todas as alterações não salvas serão perdidas.')) {
      setEditingFlowId(null);
      setFlowTitle("Novo Fluxograma");
      if (loadCanvasDataFuncRef.current) {
        loadCanvasDataFuncRef.current([], []);
      }
    }
  }, []);

  // =============== 🆕 HANDLERS DE FOLDERS ===============
  
  const generateFolderId = (): string => {
    return `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const handleCreateFolder = useCallback((name: string, parentId: string | null = null) => {
    try {
      // Validações
      if (!name || name.trim().length === 0) {
        return { success: false, error: 'Nome da pasta não pode estar vazio' };
      }
      
      if (name.length > 50) {
        return { success: false, error: 'Nome deve ter no máximo 50 caracteres' };
      }
      
      // Verificar se já existe pasta com o mesmo nome no local atual
      const existingFolder = folders.find(f => 
        f.name === name.trim() && f.parentId === parentId
      );
      
      if (existingFolder) {
        return { success: false, error: 'Já existe uma pasta com este nome neste local' };
      }
      
      const newFolder: Folder = {
        id: generateFolderId(),
        name: name.trim(),
        parentId: parentId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      setFolders(prev => [...prev, newFolder]);
      
      // Salvar no localStorage
      const updatedFolders = [...folders, newFolder];
      localStorage.setItem('publisherFolders', JSON.stringify(updatedFolders));
      
      return { success: true, folder: newFolder };
    } catch (error) {
      return { success: false, error: 'Erro interno ao criar pasta' };
    }
  }, [folders]);

  const handleMoveFlowToFolder = useCallback(async (flowId: string, targetFolderId: string | null) => {
    console.log('📁 useAppState: Movendo fluxo para pasta:', { flowId, targetFolderId });
    
    try {
      // 🆕 SINCRONIZAR COM SUPABASE PRIMEIRO
      const result = await FlowService.moveFlowToFolder(flowId, targetFolderId);
      
      if (result.success) {
        console.log('✅ Fluxo movido com sucesso no Supabase');
      } else {
        console.error('❌ Erro ao mover fluxo no Supabase:', result.error);
      }
      
      // Atualizar estado local independentemente do resultado do Supabase
      setPublishedFlows(prev => 
        prev.map(flow =>
          flow.id === flowId 
            ? { ...flow, folderId: targetFolderId }
            : flow
        )
      );
      
      // Salvar no localStorage
      const updatedFlows = publishedFlows.map(flow =>
        flow.id === flowId 
          ? { ...flow, folderId: targetFolderId }
          : flow
      );
      localStorage.setItem('publishedFlows', JSON.stringify(updatedFlows));
      
      console.log('✅ Estado local atualizado após mover fluxo');
      
    } catch (error) {
      console.error('❌ Erro inesperado ao mover fluxo:', error);
      
      // Ainda assim, atualizar estado local
      setPublishedFlows(prev => 
        prev.map(flow =>
          flow.id === flowId 
            ? { ...flow, folderId: targetFolderId }
            : flow
        )
      );
      
      const updatedFlows = publishedFlows.map(flow =>
        flow.id === flowId 
          ? { ...flow, folderId: targetFolderId }
          : flow
      );
      localStorage.setItem('publishedFlows', JSON.stringify(updatedFlows));
    }
  }, [publishedFlows]);

  // =============== HANDLERS DE ROTA ===============
  
  const handleTabChange = useCallback((tab: 'creator' | 'publisher') => {
    setActiveTab(tab);
    
    if (currentRoute !== 'public-view') {
      setCurrentRoute(tab);
    }
    
    // Limpar seleções quando trocar de aba
    setSelectedNode(null);
    setSelectedEdge(null);
    setSelectedNodes([]);
    setSelectedEdges([]);
  }, [currentRoute]);

  const handleBackFromPublicView = useCallback(() => {
    setCurrentRoute('publisher');
    setPublicFlowId(null);
    window.location.hash = '';
    window.history.pushState({}, '', window.location.origin + window.location.pathname);
  }, []);

  // =============== TEMPLATES LOGIC ===============
  
  const {
    showTemplateSuccess,
    copyNodeTemplate,
    copyEdgeTemplate,
    applyNodeTemplate,
    applyEdgeTemplate,
    clearTemplate: templateClearTemplate,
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

  // =============== CLIPBOARD SYNC HOOK ===============
  const {
    copyToClipboard,
    pasteFromClipboard,
    hasFlowDataInClipboard,
    isClipboardSupported
  } = useClipboardSync();

  // =============== HANDLERS DE CLIPBOARD ===============

  const handleClipboardCopy = useCallback(async () => {
    console.log('📋 handleClipboardCopy - Copying selected elements to clipboard');
    if (selectedNodes.length === 0 && selectedEdges.length === 0) {
      console.warn('📋 No elements selected for clipboard copy');
      return false;
    }

    const success = await copyToClipboard(selectedNodes, selectedEdges);
    if (success) {
      console.log('✅ Elements copied to clipboard successfully');
    } else {
      console.warn('❌ Failed to copy elements to clipboard');
    }
    return success;
  }, [selectedNodes, selectedEdges, copyToClipboard]);

  const handleClipboardPaste = useCallback(async (pastePosition?: { x: number; y: number }) => {
    console.log('📋 handleClipboardPaste - Pasting from clipboard');
    
    const clipboardData = await pasteFromClipboard(pastePosition);
    if (!clipboardData) {
      console.warn('📋 No valid clipboard data to paste');
      return false;
    }

    const { nodes: newNodes, edges: newEdges } = clipboardData;
    
    if (loadCanvasDataFuncRef.current) {
      // Adicionar os novos elementos ao canvas (append, não substituir)
      console.log('📋 Adding pasted elements to canvas:', {
        nodes: newNodes.length,
        edges: newEdges.length
      });
      
      // Primeiro, limpar seleções atuais
      setSelectedNodes([]);
      setSelectedEdges([]);
      
      // Em seguida, adicionar os novos elementos
      setCurrentNodes(prev => [...prev, ...newNodes]);
      setCurrentEdges(prev => [...prev, ...newEdges]);
      
      // Atualizar as seleções para os elementos colados (já vêm marcados como selected)
      setSelectedNodes(newNodes);
      setSelectedEdges(newEdges);
      
      console.log('✅ Clipboard paste completed successfully');
      return true;
    } else {
      console.warn('❌ loadCanvasDataFuncRef.current is null - cannot paste');
      return false;
    }
  }, [pasteFromClipboard, loadCanvasDataFuncRef]);

  // =============== HANDLERS DE TEMPLATES ===============
  
  const handleClearTemplate = useCallback(() => {
    setGlobalTemplate(null);
  }, []);

  const clearTemplate = useCallback(() => {
    setGlobalTemplate(null);
  }, []);

  // =============== HANDLERS DE SELEÇÃO MÚLTIPLA ===============
  
  const handleMultipleNodesSelect = useCallback((nodes: Node[]) => {
    setSelectedNodes(nodes);
  }, []);

  const handleMultipleEdgesSelect = useCallback((edges: Edge[]) => {
    setSelectedEdges(edges);
  }, []);

  const handleUpdateMultipleNodes = useCallback((nodeIds: string[], updates: any) => {
    nodeIds.forEach(nodeId => {
      if (updateNodeFuncRef.current) {
        updateNodeFuncRef.current(nodeId, updates);
      }
    });
  }, []);

  const handleUpdateMultipleEdges = useCallback((edgeIds: string[], updates: any) => {
    edgeIds.forEach(edgeId => {
      if (updateEdgeFuncRef.current) {
        updateEdgeFuncRef.current(edgeId, updates);
      }
    });
  }, []);

  // =============== HANDLERS DE CANVAS ===============
  
  const handleCanvasDataUpdate = useCallback((nodes: Node[], edges: Edge[]) => {
    setCurrentNodes(nodes);
    setCurrentEdges(edges);
  }, []);

  // =============== HANDLERS DE SUPABASE ===============
  
  const handleSyncWithSupabase = useCallback(async () => {
    try {
      console.log('🔄 Sincronizando dados com Supabase...');
      
      // Usar o método syncAll que carrega flows e folders
      const result = await FlowService.syncAll();
      
      if (result.success) {
        console.log('✅ Sincronização bem-sucedida:', {
          flows: result.flows?.length || 0,
          folders: result.folders?.length || 0
        });
        
        // Atualizar estado com os dados sincronizados
        if (result.flows) {
          const mappedFlows: PublishedFlow[] = result.flows.map((flow: any) => ({
            id: flow.id,
            title: flow.title,
            nodes: flow.nodes || [],
            edges: flow.edges || [],
            publishedAt: new Date(flow.published_at || flow.publishedAt),
            description: flow.description,
            tags: flow.tags,
            category: flow.category,
            isPublic: flow.is_public || flow.isPublic,
            folderId: flow.folder_id || flow.folderId
          }));
          
          setPublishedFlows(mappedFlows);
          
          // Salvar no localStorage como backup
          localStorage.setItem('publishedFlows', JSON.stringify(mappedFlows));
        }
        
        if (result.folders) {
          setFolders(result.folders);
          localStorage.setItem('publisherFolders', JSON.stringify(result.folders));
        }
        
        setSupabaseConnected(true);
      } else {
        console.error('❌ Erro na sincronização:', result.error);
        setSupabaseConnected(false);
      }
    } catch (error) {
      console.error('❌ Erro ao sincronizar com Supabase:', error);
      setSupabaseConnected(false);
    }
  }, []);

  const initializeFromStorage = useCallback(() => {
    try {
      // Carregar fluxos existentes
      const savedFlows = localStorage.getItem('publishedFlows');
      if (savedFlows) {
        let flows = JSON.parse(savedFlows);
        
        // 🆕 MIGRAÇÃO: Adicionar folderId para fluxos existentes
        flows = flows.map((flow: any) => ({
          ...flow,
          folderId: flow.folderId || null // Garantir que todos tenham folderId
        }));
        
        setPublishedFlows(flows);
        localStorage.setItem('publishedFlows', JSON.stringify(flows));
      }
      
      // 🆕 Carregar pastas
      const savedFolders = localStorage.getItem('publisherFolders');
      if (savedFolders) {
        const folders = JSON.parse(savedFolders);
        setFolders(folders);
      }
      
    } catch (error) {
      console.error('Erro ao carregar dados do localStorage:', error);
    }
  }, []);

  // =============== EFEITOS ===============
  
  // Verificar rota inicial e mudanças de URL
  useEffect(() => {
    const checkRoute = () => {
      const hash = window.location.hash;
      const viewPatterns = [
        /#\/view\/(.+)/, 
        /\?\/view\/(.+)/, 
        /#view\/(.+)/, 
      ];
      
      for (const pattern of viewPatterns) {
        const match = hash.match(pattern);
        if (match && match[1]) {
          const flowId = match[1];
          setCurrentRoute('public-view');
          setPublicFlowId(flowId);
          return;
        }
      }
      
      const path = window.location.pathname;
      const pathMatch = path.match(/\/view\/(.+)/);
      if (pathMatch && pathMatch[1]) {
        setCurrentRoute('public-view');
        setPublicFlowId(pathMatch[1]);
        return;
      }
      
      setCurrentRoute('creator');
      setPublicFlowId(null);
    };

    checkRoute();

    const handleHashChange = () => checkRoute();
    const handlePopState = () => checkRoute();

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Controle do AI Generator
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

  // Resetar AI modal
  useEffect(() => {
    if (!editingFlowId && currentNodes.length === 0 && currentRoute === 'creator') {
      setTimeout(() => {
        setAiModalManuallyClosed(false);
      }, 500);
    }
  }, [editingFlowId, currentNodes.length, currentRoute]);

  // Carregar dados pendentes quando loadCanvasDataFunc estiver disponível
  useEffect(() => {
    console.log('🔎 useEffect pendingFlowData trigger:', {
      hasPendingData: !!pendingFlowData,
      hasLoadFunc: !!loadCanvasDataFuncRef.current,
      pendingNodes: pendingFlowData?.nodes?.length || 0,
      pendingEdges: pendingFlowData?.edges?.length || 0
    });
    
    if (pendingFlowData && loadCanvasDataFuncRef.current) {
      console.log('⚡ Executando carregamento via useEffect');
      loadCanvasDataFuncRef.current(pendingFlowData.nodes, pendingFlowData.edges);
      
      console.log('🧼 Limpando pendingFlowData após carregamento bem-sucedido');
      setPendingFlowData(null);
    }
  }, [pendingFlowData, loadCanvasDataFuncRef.current]);

  // Auto-salvar fluxos no localStorage quando publishedFlows mudar
  useEffect(() => {
    if (publishedFlows.length > 0) {
      localStorage.setItem('publishedFlows', JSON.stringify(publishedFlows));
    }
  }, [publishedFlows]);

  // Auto-salvar pastas no localStorage quando folders mudar
  useEffect(() => {
    if (folders.length > 0) {
      localStorage.setItem('publisherFolders', JSON.stringify(folders));
    }
  }, [folders]);

  // Carregar fluxos iniciais do Supabase
  useEffect(() => {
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
            isPublic: Boolean(flow.isPublic),
            folderId: flow.folderId || null // 🆕 Carregar folderId
          }));
          
          setPublishedFlows(supabaseFlows);
        }
      } catch (error) {
        console.warn('Erro ao carregar fluxos iniciais:', error);
      }
    };

    loadInitialFlows();
  }, []);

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
    highlightedFlowId,
    setHighlightedFlowId,
    
    // 🆕 Estados de folders
    folders,
    setFolders,
    
    // Estados do AI Generator
    showAIGenerator,
    setShowAIGenerator,
    aiGenerating,
    setAiGenerating,
    aiModalManuallyClosed,
    setAiModalManuallyClosed,
    
    // Estados de feedback
    showPublishSuccess,
    setShowPublishSuccess,
    publishMessage,
    setPublishMessage,
    supabaseConnected,
    setSupabaseConnected,
    pendingFlowData,
    setPendingFlowData,
    showTemplateSuccess,
    
    // Referências
    updateNodeFuncRef,
    updateEdgeFuncRef,
    loadCanvasDataFuncRef,
    currentSidebarNodeDataRef,
    currentSidebarEdgeDataRef,

    // Handlers principais
    handleNodeSelect,
    handleEdgeSelect,
    handleUpdateNode,
    handleUpdateEdge,
    setUpdateNodeFunc,
    setUpdateEdgeFunc,
    setLoadCanvasDataFunc,
    handleFlowTitleChange,
    handlePublishFlow,

    // Handlers de fluxos
    handleEditFlow,
    handleDeleteFlow,
    handleCloneFlow,
    handleUpdateFlowPublicStatus,
    handleCancelEdit,

    // 🆕 Handlers de folders
    handleCreateFolder,
    handleMoveFlowToFolder,
    setCurrentFolderId, // 🆕 Para atualizar pasta atual
    currentFolderId, // 🆕 Para ler pasta atual

    // Handlers de rota
    handleTabChange,
    handleBackFromPublicView,

    // Handlers de templates
    handleClearTemplate,
    copyNodeTemplate,
    copyEdgeTemplate,
    applyNodeTemplate,
    applyEdgeTemplate,
    clearTemplate,

    // Handlers de clipboard (cross-tab)
    handleClipboardCopy,
    handleClipboardPaste,
    hasFlowDataInClipboard,
    isClipboardSupported,

    // Handlers de Supabase
    handleSyncWithSupabase,
    initializeFromStorage,

    // Handlers de seleção múltipla
    handleMultipleNodesSelect,
    handleMultipleEdgesSelect,
    handleUpdateMultipleNodes,
    handleUpdateMultipleEdges,

    // Handlers de canvas
    handleCanvasDataUpdate
  };
};