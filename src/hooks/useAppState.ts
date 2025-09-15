// hooks/useAppState.ts - Gerenciamento central de estado da aplicação COMPLETO com Folders + Supabase
import { useState, useRef, useEffect, useCallback } from "react";
import type { Node, Edge } from "reactflow";
import { FlowService } from '../services/flowService';
import { HtmlDocumentService } from '../services/htmlDocumentService';
import type { Folder } from '../types/folderTypes';
import { useTemplateLogic } from './useTemplateLogic';
import type { PublishedDocument } from '../types/publishedDocument';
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
  const [currentRoute, setCurrentRoute] = useState<'creator' | 'publisher' | 'htmldocument' | 'public-view' | 'public-document-view'>('creator');
  const [publicFlowId, setPublicFlowId] = useState<string | null>(null);
  const [publicDocumentId, setPublicDocumentId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'creator' | 'publisher' | 'htmldocument'>('creator');
  const [editDocumentId, setEditDocumentId] = useState<string | null>(null); // Novo estado para documento sendo editado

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

  // =============== 🆕 ESTADOS DE HTML DOCUMENTS ===============
  const [publishedDocuments, setPublishedDocuments] = useState<PublishedDocument[]>(() => {
    const saved = localStorage.getItem('publishedDocuments');
    return saved ? JSON.parse(saved) : [];
  });
  const [highlightedDocumentId, setHighlightedDocumentId] = useState<string | null>(null);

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
    loadCanvasDataFuncRef.current = func;
    
    // Verificar se há dados pendentes para carregar
    if (pendingFlowData && func) {
      func(pendingFlowData.nodes, pendingFlowData.edges);
      // NÃO resetar pendingFlowData aqui para evitar perda durante remontagem
      // setPendingFlowData(null);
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
      updatedFlowId = HtmlDocumentService.generateDocumentId();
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
    const flow = publishedFlows.find(f => f.id === flowId);
    if (flow) {
      setEditingFlowId(flowId);
      setFlowTitle(flow.title);
      
      const pendingData = {
        nodes: flow.nodes,
        edges: flow.edges
      };
      
      setPendingFlowData(pendingData);
      
      setActiveTab('creator');
      setCurrentRoute('creator');
    }
  }, [publishedFlows]);

  // Estado para evitar loops infinitos de limpeza
  const [quotaExceededFlag, setQuotaExceededFlag] = useState(false);

  // Função utilitária para salvar no localStorage com tratamento de quota
  const safeLocalStorageSet = useCallback((key: string, data: any) => {
    // Se já estamos em estado de quota excedida, não tentar salvar para evitar loops
    if (quotaExceededFlag && (key === 'publishedFlows' || key === 'publishedDocuments')) {
      console.log(`🛑 Evitando loop: quota já excedida, não salvando ${key}`);
      return null;
    }

    try {
      const serializedData = JSON.stringify(data);

      // Verificar tamanho aproximado (em caracteres)
      const sizeInChars = serializedData.length;
      const sizeInMB = sizeInChars * 2 / (1024 * 1024); // Aproximação: 2 bytes por char

      console.log(`💾 Tentando salvar ${key}: ${sizeInMB.toFixed(2)}MB`);

      // Se for muito grande, implementar limpeza preventiva mais agressiva
      if (sizeInMB > 2) { // Limite muito menor para prevenir problemas
        console.log('⚠️ Dados grandes, aplicando limpeza preventiva...');

        if (key === 'publishedFlows' && Array.isArray(data)) {
          // Manter apenas os 20 flows mais recentes (muito mais conservador)
          const limitedData = data
            .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
            .slice(0, 20)
            .map(flow => ({
              id: flow.id,
              title: flow.title,
              publishedAt: flow.publishedAt,
              nodes: flow.nodes?.slice(0, 10) || [], // Máximo 10 nodes por flow
              edges: flow.edges?.slice(0, 10) || [], // Máximo 10 edges por flow
              isPublic: flow.isPublic || false,
              folderId: flow.folderId || null
            }));

          console.log(`🧹 Reduzido de ${data.length} para ${limitedData.length} flows`);
          const limitedSerialized = JSON.stringify(limitedData);

          // Verificar se ainda é muito grande
          const limitedSizeInMB = limitedSerialized.length * 2 / (1024 * 1024);
          if (limitedSizeInMB > 2) {
            console.log('⚠️ Ainda muito grande, reduzindo mais...');
            const superLimitedData = limitedData.slice(0, 10);
            localStorage.setItem(key, JSON.stringify(superLimitedData));
            return superLimitedData;
          }

          localStorage.setItem(key, limitedSerialized);
          return limitedData;
        } else if (key === 'publishedDocuments' && Array.isArray(data)) {
          // Manter apenas os 15 documentos mais recentes (ainda mais conservador)
          const limitedData = data
            .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
            .slice(0, 15)
            .map(doc => ({
              id: doc.id,
              title: doc.title,
              publishedAt: doc.publishedAt,
              content: doc.content?.substring(0, 500) || '', // Máximo 500 caracteres de conteúdo
              description: doc.description?.substring(0, 100) || '',
              isPublic: doc.isPublic || false,
              folderId: doc.folderId || null,
              tags: doc.tags?.slice(0, 2) || [] // Máximo 2 tags
            }));

          console.log(`🧹 Reduzido de ${data.length} para ${limitedData.length} documentos`);
          const limitedSerialized = JSON.stringify(limitedData);

          // Verificar se ainda é muito grande
          const limitedSizeInMB = limitedSerialized.length * 2 / (1024 * 1024);
          if (limitedSizeInMB > 2) {
            console.log('⚠️ Ainda muito grande, reduzindo mais...');
            const superLimitedData = limitedData.slice(0, 8);
            localStorage.setItem(key, JSON.stringify(superLimitedData));
            return superLimitedData;
          }

          localStorage.setItem(key, limitedSerialized);
          return limitedData;
        }
      }

      localStorage.setItem(key, serializedData);
      return data;
    } catch (error: any) {
      console.error(`❌ Erro ao salvar ${key}:`, error);
      
      if (error.name === 'QuotaExceededError') {
        console.log('🚨 Quota excedida! Implementando limpeza emergencial...');
        
        // Marcar flag para evitar loops
        setQuotaExceededFlag(true);
        
        // Limpeza emergencial mais agressiva
        try {
          // Limpar TUDO relacionado à aplicação primeiro
          const keysToRemove = [];
          for (let i = 0; i < localStorage.length; i++) {
            const storageKey = localStorage.key(i);
            if (storageKey && (
              storageKey.includes('published') || 
              storageKey.includes('document') || 
              storageKey.includes('flow') ||
              storageKey.includes('folder') ||
              storageKey.startsWith('sb-')
            )) {
              keysToRemove.push(storageKey);
            }
          }
          
          keysToRemove.forEach(k => {
            localStorage.removeItem(k);
            console.log(`🧹 Removido: ${k}`);
          });
          
          // Agora tentar salvar apenas uma versão ultra-mínima
          if (key === 'publishedFlows' && Array.isArray(data)) {
            const minimalData = data
              .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
              .slice(0, 5) // Apenas 5 mais recentes
              .map(flow => ({
                id: flow.id,
                title: flow.title?.substring(0, 50) || '',
                publishedAt: flow.publishedAt,
                nodes: [], // Remover nodes temporariamente
                edges: [], // Remover edges temporariamente
                isPublic: flow.isPublic || false,
                folderId: flow.folderId || null
              }));

            try {
              const minimalSerialized = JSON.stringify(minimalData);
              const finalSizeInMB = minimalSerialized.length * 2 / (1024 * 1024);

              if (finalSizeInMB > 1) {
                // Se ainda for muito grande, salvar apenas IDs
                const ultraMinimalData = data.slice(0, 3).map(flow => ({
                  id: flow.id,
                  title: flow.title?.substring(0, 20) || '',
                  publishedAt: flow.publishedAt
                }));
                localStorage.setItem(key, JSON.stringify(ultraMinimalData));
                console.log(`🆘🆘 Salvo versão ultra-mínima: ${ultraMinimalData.length} flows`);
              } else {
                localStorage.setItem(key, minimalSerialized);
                console.log(`🆘 Salvo versão mínima: ${minimalData.length} flows`);
              }

              // Limpar flag após sucesso
              setTimeout(() => setQuotaExceededFlag(false), 5000);

              return minimalData;
            } catch (finalError) {
              console.error('❌ Falha final na limpeza:', finalError);
              // Como último recurso, não salvar nada
              setTimeout(() => setQuotaExceededFlag(false), 10000);
              return [];
            }
          } else if (key === 'publishedDocuments' && Array.isArray(data)) {
            const minimalData = data
              .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
              .slice(0, 3) // Apenas 3 documentos mais recentes
              .map(doc => ({
                id: doc.id,
                title: doc.title?.substring(0, 50) || '',
                publishedAt: doc.publishedAt,
                content: '', // Remover conteúdo temporariamente
                description: doc.description?.substring(0, 50) || '',
                isPublic: doc.isPublic || false,
                folderId: doc.folderId || null,
                tags: [] // Remover tags temporariamente
              }));

            try {
              const minimalSerialized = JSON.stringify(minimalData);
              const finalSizeInMB = minimalSerialized.length * 2 / (1024 * 1024);

              if (finalSizeInMB > 1) {
                // Se ainda for muito grande, salvar apenas IDs
                const ultraMinimalData = data.slice(0, 2).map(doc => ({
                  id: doc.id,
                  title: doc.title?.substring(0, 20) || '',
                  publishedAt: doc.publishedAt
                }));
                localStorage.setItem(key, JSON.stringify(ultraMinimalData));
                console.log(`🆘🆘 Salvo versão ultra-mínima: ${ultraMinimalData.length} documentos`);
              } else {
                localStorage.setItem(key, minimalSerialized);
                console.log(`🆘 Salvo versão mínima: ${minimalData.length} documentos`);
              }

              // Limpar flag após sucesso
              setTimeout(() => setQuotaExceededFlag(false), 5000);

              return minimalData;
            } catch (finalError) {
              console.error('❌ Falha final na limpeza:', finalError);
              // Como último recurso, não salvar nada
              setTimeout(() => setQuotaExceededFlag(false), 10000);
              return [];
            }
          }
        } catch (cleanupError) {
          console.error('❌ Erro na limpeza emergencial:', cleanupError);
          setTimeout(() => setQuotaExceededFlag(false), 10000);
        }
      }
      
      return null;
    }
  }, [quotaExceededFlag]);

  const handleDeleteFlow = useCallback((flowId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este fluxograma?')) {
      const updatedFlows = publishedFlows.filter(flow => flow.id !== flowId);
      setPublishedFlows(updatedFlows);
      
      // Salvar no localStorage com tratamento seguro
      safeLocalStorageSet('publishedFlows', updatedFlows);
    }
  }, [publishedFlows, safeLocalStorageSet]);

  const handleCloneFlow = useCallback((flow: PublishedFlow) => {
    const clonedFlow: PublishedFlow = {
      ...flow,
      id: HtmlDocumentService.generateDocumentId(),
      title: `${flow.title} (Cópia)`,
      publishedAt: new Date(),
      folderId: null // 🆕 Clones vão para Raiz por padrão
    };
    
    const updatedFlows = [clonedFlow, ...publishedFlows];
    setPublishedFlows(updatedFlows);
    
    // Salvar no localStorage com tratamento seguro
    const savedFlows = safeLocalStorageSet('publishedFlows', updatedFlows);
    if (savedFlows && savedFlows.length !== updatedFlows.length) {
      // Se houve limpeza, atualizar o estado também
      setPublishedFlows(savedFlows);
    }
  }, [publishedFlows, safeLocalStorageSet]);

  const handleUpdateFlowPublicStatus = useCallback((flowId: string, isPublic: boolean) => {
    const updatedFlows = publishedFlows.map(flow => 
      flow.id === flowId ? { ...flow, isPublic } : flow
    );
    
    setPublishedFlows(updatedFlows);
    
    // Salvar no localStorage com tratamento seguro
    safeLocalStorageSet('publishedFlows', updatedFlows);
  }, [publishedFlows, safeLocalStorageSet]);

  const handleCancelEdit = useCallback(() => {
    if (window.confirm('Tem certeza que deseja cancelar a edição? Todas as alterações não salvas serão perdidas.')) {
      setEditingFlowId(null);
      setFlowTitle("Novo Fluxograma");
      if (loadCanvasDataFuncRef.current) {
        loadCanvasDataFuncRef.current([], []);
      }
    }
  }, []);

  // =============== 🆕 HANDLERS DE DOCUMENTOS HTML ===============
  
  const handleEditDocument = useCallback((documentId: string) => {
    const document = publishedDocuments.find(d => d.id === documentId);
    if (document) {
      // Navegar para a aba HtmlDocument para editar
      setActiveTab('htmldocument');
      setCurrentRoute('htmldocument');
      
      // Definir o documento para edição
      setEditDocumentId(documentId);
      
      console.log('Editando documento:', document.title);
    }
  }, [publishedDocuments]);

  const handleDeleteDocument = useCallback((documentId: string) => {
    // Remove documento do estado local (confirmação e deleção do Supabase já foram feitas nas abas)
    setPublishedDocuments(prev => {
      const updatedDocs = prev.filter(doc => doc.id !== documentId);

      // Salvar no localStorage com tratamento seguro
      safeLocalStorageSet('publishedDocuments', updatedDocs);

      return updatedDocs;
    });
  }, [safeLocalStorageSet]);

  const handleCloneDocument = useCallback((document: PublishedDocument) => {
    const clonedDocument: PublishedDocument = {
      ...document,
      id: HtmlDocumentService.generateDocumentId(),
      title: `${document.title} (Cópia)`,
      publishedAt: new Date(),
      folderId: null, // Clones vão para Raiz por padrão
      isPublic: false // Clones começam como privados
    };

    setPublishedDocuments(prev => {
      const updatedDocs = [clonedDocument, ...prev];

      // Salvar no localStorage com tratamento seguro
      safeLocalStorageSet('publishedDocuments', updatedDocs);

      return updatedDocs;
    });
  }, [safeLocalStorageSet]);

  const handlePublishDocument = useCallback((document: HtmlDocumentDetailed) => {
    // Converter HtmlDocumentDetailed para PublishedDocument
    const publishedDocument: PublishedDocument = {
      ...document,
      publishedAt: document.published_at ? new Date(document.published_at) : new Date(),
      folderId: document.folder_id || null,
      description: document.description || '',
      tags: document.tags || [],
      isPublic: document.is_public || false
    };
    
    setPublishedDocuments(prev => {
      // Verificar se já existe (update) ou é novo (create)
      const existingIndex = prev.findIndex(d => d.id === document.id);
      
      let updatedDocs;
      if (existingIndex >= 0) {
        // Update: substituir documento existente
        updatedDocs = [...prev];
        updatedDocs[existingIndex] = publishedDocument;
      } else {
        // Create: adicionar novo documento no início
        updatedDocs = [publishedDocument, ...prev];
      }

      // Salvar no localStorage com tratamento seguro
      safeLocalStorageSet('publishedDocuments', updatedDocs);

      return updatedDocs;
    });
    
    console.log('📊 Documento adicionado ao Publisher:', document.title);
  }, [safeLocalStorageSet]);

  const handleUpdateDocumentPublicStatus = useCallback((documentId: string, isPublic: boolean) => {
    setPublishedDocuments(prev => {
      const updatedDocs = prev.map(doc =>
        doc.id === documentId ? { ...doc, isPublic } : doc
      );

      // Salvar no localStorage com tratamento seguro
      safeLocalStorageSet('publishedDocuments', updatedDocs);

      return updatedDocs;
    });
  }, [safeLocalStorageSet]);

  // 🆕 Handler para atualização direta de documentos (usado pela movimentação de pastas)
  const handleDocumentsChange = useCallback((updatedDocuments: PublishedDocument[]) => {
    setPublishedDocuments(updatedDocuments);
    safeLocalStorageSet('publishedDocuments', updatedDocuments);
    console.log('📄 Documentos atualizados em tempo real:', updatedDocuments.length);
  }, [safeLocalStorageSet]);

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
    try {
      // 🆕 SINCRONIZAR COM SUPABASE PRIMEIRO
      const result = await FlowService.moveFlowToFolder(flowId, targetFolderId);
      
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
      safeLocalStorageSet('publishedFlows', updatedFlows);
      
    } catch (error) {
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
      safeLocalStorageSet('publishedFlows', updatedFlows);
    }
  }, [publishedFlows, safeLocalStorageSet]);

  // =============== HANDLERS DE ROTA ===============
  
  const handleTabChange = useCallback((tab: 'creator' | 'publisher' | 'htmldocument') => {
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

  const handleBackFromPublicDocumentView = useCallback(() => {
    setCurrentRoute('publisher');
    setPublicDocumentId(null);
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
      // Usar o método syncAll que carrega flows e folders
      const result = await FlowService.syncAll();
      
      if (result.success) {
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
          safeLocalStorageSet('publishedFlows', mappedFlows);
        }
        
        if (result.folders) {
          setFolders(result.folders);
          localStorage.setItem('publisherFolders', JSON.stringify(result.folders));
        }
        
        setSupabaseConnected(true);
      } else {
        setSupabaseConnected(false);
      }
    } catch (error) {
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
        safeLocalStorageSet('publishedFlows', flows);
      }
      
      // 🆕 Carregar pastas
      const savedFolders = localStorage.getItem('publisherFolders');
      if (savedFolders) {
        const folders = JSON.parse(savedFolders);
        setFolders(folders);
      }
      
    } catch (error) {
      // Error handling for localStorage issues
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

      // Padrões para documentos públicos
      const documentViewPatterns = [
        /#\/view-document\/(.+)/, 
        /\?\/view-document\/(.+)/, 
        /#view-document\/(.+)/, 
      ];
      
      for (const pattern of documentViewPatterns) {
        const match = hash.match(pattern);
        if (match && match[1]) {
          const documentId = match[1];
          setCurrentRoute('public-document-view');
          setPublicDocumentId(documentId);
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
      
      const documentPathMatch = path.match(/\/view-document\/(.+)/);
      if (documentPathMatch && documentPathMatch[1]) {
        setCurrentRoute('public-document-view');
        setPublicDocumentId(documentPathMatch[1]);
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
    if (pendingFlowData && loadCanvasDataFuncRef.current) {
      loadCanvasDataFuncRef.current(pendingFlowData.nodes, pendingFlowData.edges);
      setPendingFlowData(null);
    }
  }, [pendingFlowData, loadCanvasDataFuncRef.current]);

  // Auto-salvar fluxos no localStorage quando publishedFlows mudar (com debounce e proteção contra quota)
  useEffect(() => {
    if (publishedFlows.length > 0 && !quotaExceededFlag) {
      const timeoutId = setTimeout(() => {
        safeLocalStorageSet('publishedFlows', publishedFlows);
      }, 1000); // Debounce de 1 segundo

      return () => clearTimeout(timeoutId);
    }
  }, [publishedFlows, safeLocalStorageSet, quotaExceededFlag]);

  // Auto-salvar documentos no localStorage quando publishedDocuments mudar (com debounce e proteção contra quota)
  useEffect(() => {
    if (publishedDocuments.length > 0 && !quotaExceededFlag) {
      const timeoutId = setTimeout(() => {
        safeLocalStorageSet('publishedDocuments', publishedDocuments);
      }, 1000); // Debounce de 1 segundo

      return () => clearTimeout(timeoutId);
    }
  }, [publishedDocuments, safeLocalStorageSet, quotaExceededFlag]);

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
        // Error handling for initial flows loading
      }
    };

    loadInitialFlows();
  }, []);

  // Carregar documentos iniciais do Supabase
  useEffect(() => {
    const loadInitialDocuments = async () => {
      try {
        const result = await HtmlDocumentService.loadUserDocuments();
        if (result.success && result.documents && result.documents.length > 0) {
          const supabaseDocuments: PublishedDocument[] = result.documents.map(doc => ({
            id: doc.id!,
            title: doc.title,
            content: doc.content,
            description: doc.description || '',
            tags: doc.tags || [],
            template_id: doc.template_id,
            is_public: doc.is_public || false,
            published_at: doc.published_at,
            folder_id: doc.folder_id,
            user_id: doc.user_id,
            created_at: doc.created_at,
            updated_at: doc.updated_at,
            word_count: doc.word_count,
            character_count: doc.character_count,
            reading_time_minutes: doc.reading_time_minutes,
            settings: doc.settings,
            publishedAt: doc.published_at ? new Date(doc.published_at) : new Date(doc.created_at || Date.now()),
            folderId: doc.folder_id || null,
            isPublic: doc.is_public || false
          }));
          
          // Mesclar com localStorage (Supabase tem prioridade)
          setPublishedDocuments(prev => {
            const localOnly = prev.filter(localDoc =>
              !supabaseDocuments.some(supaDoc => supaDoc.id === localDoc.id)
            );
            const mergedDocuments = [...supabaseDocuments, ...localOnly];

            // Atualizar localStorage com dados mesclados usando função segura
            safeLocalStorageSet('publishedDocuments', mergedDocuments);

            return mergedDocuments;
          });
          
          console.log(`📊 ${supabaseDocuments.length} documentos carregados do Supabase`);
        }
      } catch (error) {
        console.error('❌ Erro ao carregar documentos iniciais:', error);
        // Continuar usando localStorage em caso de erro
      }
    };

    loadInitialDocuments();
  }, []);

  // Limpar editDocumentId quando trocar de aba (exceto para htmldocument)
  useEffect(() => {
    if (activeTab !== 'htmldocument' && editDocumentId !== null) {
      setEditDocumentId(null);
    }
  }, [activeTab, editDocumentId]);

  return {
    // Estados de roteamento
    currentRoute,
    setCurrentRoute,
    publicFlowId,
    publicDocumentId,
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
    
    // 🆕 Estados de documentos HTML
    publishedDocuments,
    setPublishedDocuments,
    highlightedDocumentId,
    setHighlightedDocumentId,
    editDocumentId,
    setEditDocumentId,
    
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

    // 🆕 Handlers de documentos HTML
    handleEditDocument,
    handleDeleteDocument,
    handleCloneDocument,
    handlePublishDocument,
    handleUpdateDocumentPublicStatus,
    handleDocumentsChange, // 🆕 Para atualização em tempo real

    // 🆕 Handlers de folders
    handleCreateFolder,
    handleMoveFlowToFolder,
    setCurrentFolderId, // 🆕 Para atualizar pasta atual
    currentFolderId, // 🆕 Para ler pasta atual

    // Handlers de rota
    handleTabChange,
    handleBackFromPublicView,
    handleBackFromPublicDocumentView,

    // Handlers de templates
    handleClearTemplate,
    copyNodeTemplate,
    copyEdgeTemplate,
    applyNodeTemplate,
    applyEdgeTemplate,
    clearTemplate,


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