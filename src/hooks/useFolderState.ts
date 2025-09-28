// src/hooks/useFolderState.ts - Hook para gerenciar estado de pastas no Publisher

import { useState, useCallback, useMemo, useEffect } from 'react';
import { FlowService } from '../services/flowService';
import type { 
  Folder, 
  FolderWithStats,
  FolderNavigationState,
  BreadcrumbItem,
  FolderDropdownOption
} from '../types/folderTypes';
import type { PublishedFlow } from './useAppState';

import {
  calculateAllFolderStats,
  generateBreadcrumbs,
  generateFolderDropdownOptions,
  validateFolderName,
  validateFolderDeletion,
  generateFolderId,
  getAllSubfolders
} from '../utils/folderUtils';

/**
 * Interface para o hook de estado de pastas
 */
export interface UseFolderStateReturn {
  // Estados básicos
  folders: Folder[];
  foldersWithStats: FolderWithStats[];
  navigationState: FolderNavigationState;
  
  // Estados computados
  breadcrumbs: BreadcrumbItem[];
  currentFolderFlows: PublishedFlow[];
  foldersInCurrentLocation: FolderWithStats[];
  dropdownOptions: FolderDropdownOption[];
  
  // Ações de navegação
  navigateToFolder: (folderId: string | null) => void;
  navigateToParent: () => void;
  navigateToRoot: () => void;
  toggleViewContent: () => void;
  
  // Ações de pasta
  createFolder: (name: string) => Promise<{ success: boolean; error?: string }>;
  deleteSelectedFolders: () => Promise<{ success: boolean; error?: string; warning?: string }>;
  copyFolder: (folderId: string) => { success: boolean; error?: string };
  
  // Ações de seleção
  toggleFolderSelection: (folderId: string) => void;
  selectAllFolders: () => void;
  clearSelection: () => void;
  
  // Ações de fluxo
  moveFlowToFolder: (flowId: string, targetFolderId: string | null, options?: { followFlow?: boolean }) => void;
  
  // Ações de documento
  moveDocumentToFolder: (documentId: string, targetFolderId: string | null, documents: any[], onDocumentsChange: (docs: any[]) => void, options?: { followDocument?: boolean }) => Promise<{ success: boolean; error?: string }>;
  
  // Estados de UI
  hasSelectedFolders: boolean;
  canNavigateBack: boolean;
  isAtRoot: boolean;
}

/**
 * Props para o hook
 */
interface UseFolderStateProps {
  initialFolders: Folder[];
  flows: PublishedFlow[];
  onFoldersChange: (folders: Folder[]) => void;
  onFlowsChange: (flows: PublishedFlow[]) => void;
}

/**
 * Hook principal para gerenciar estado de pastas
 */
export const useFolderState = ({
  initialFolders,
  flows,
  onFoldersChange,
  onFlowsChange
}: UseFolderStateProps): UseFolderStateReturn => {
  
  // =============== ESTADOS BÁSICOS ===============
  const [folders, setFolders] = useState<Folder[]>(initialFolders);
  
  // Sincronizar folders quando initialFolders muda
  // 🔧 CORRIGIDO: Não resetar folders automaticamente para evitar perda de estado de navegação
  useEffect(() => {
    
    // Só atualizar se for a primeira vez (folders vazio) ou se houver mudanças reais
    if (folders.length === 0 && initialFolders.length > 0) {
      setFolders(initialFolders);
    } else if (folders.length > 0 && initialFolders.length !== folders.length) {
      setFolders(initialFolders);
    } else {
    }
  }, [initialFolders, folders.length]);
  
  const [navigationState, setNavigationState] = useState<FolderNavigationState>({
    currentFolderId: null, // Começar na Raiz
    breadcrumbs: [],
    selectedFolderIds: [],
    isViewingFolderContent: false
  });

  // =============== ESTADOS COMPUTADOS ===============
  
  // Pastas com estatísticas calculadas
  const foldersWithStats = useMemo(() => {
    const stats = calculateAllFolderStats(folders, flows);
    return stats;
  }, [folders, flows]);
  
  // Breadcrumbs da navegação atual
  const breadcrumbs = useMemo(() =>
    generateBreadcrumbs(navigationState.currentFolderId, folders),
    [navigationState.currentFolderId, folders]
  );
  
  // Fluxos na pasta atual
  const currentFolderFlows = useMemo(() =>
    flows.filter(flow => flow.folderId === navigationState.currentFolderId),
    [flows, navigationState.currentFolderId]
  );
  
  // Pastas na localização atual
  const foldersInCurrentLocation = useMemo(() => {
    const filtered = foldersWithStats.filter(folder => folder.parentId === navigationState.currentFolderId);
    return filtered;
  }, [foldersWithStats, navigationState.currentFolderId]);
  
  // Opções para dropdown "Mover Para"
  const dropdownOptions = useMemo(() =>
    generateFolderDropdownOptions(folders),
    [folders]
  );
  
  // Estados de UI
  const hasSelectedFolders = navigationState.selectedFolderIds.length > 0;
  const canNavigateBack = navigationState.currentFolderId !== null;
  const isAtRoot = navigationState.currentFolderId === null;

  // =============== AÇÕES DE NAVEGAÇÃO ===============
  
  const navigateToFolder = useCallback((folderId: string | null) => {
    
    setNavigationState(prev => ({
      ...prev,
      currentFolderId: folderId,
      selectedFolderIds: [], // Limpar seleção ao navegar
      isViewingFolderContent: false
    }));
    
  }, [navigationState.currentFolderId]);
  
  const navigateToParent = useCallback(() => {
    if (navigationState.currentFolderId === null) return;
    
    const currentFolder = folders.find(f => f.id === navigationState.currentFolderId);
    navigateToFolder(currentFolder?.parentId || null);
  }, [navigationState.currentFolderId, folders, navigateToFolder]);
  
  const navigateToRoot = useCallback(() => {
    navigateToFolder(null);
  }, [navigateToFolder]);
  
  const toggleViewContent = useCallback(() => {
    setNavigationState(prev => ({
      ...prev,
      isViewingFolderContent: !prev.isViewingFolderContent,
      selectedFolderIds: [] // Limpar seleção ao alternar visualização
    }));
  }, []);

  // =============== AÇÕES DE PASTA ===============
  
  const createFolder = useCallback(async (name: string) => {
    const validation = validateFolderName(name);
    if (!validation.isValid) {
      return { success: false, error: validation.errorMessage };
    }
    
    // Verificar se já existe pasta com o mesmo nome no local atual
    const existingFolder = folders.find(f => 
      f.name === name && f.parentId === navigationState.currentFolderId
    );
    
    if (existingFolder) {
      return { success: false, error: 'Já existe uma pasta com este nome neste local' };
    }
    
    try {
      // Criar pasta no banco usando FlowService
      const result = await FlowService.createFolderHybrid(name.trim(), navigationState.currentFolderId);
      
      if (result.success && result.folderId) {
        // Criar pasta local com ID do banco
        const newFolder: Folder = {
          id: result.folderId,
          name: name.trim(),
          parentId: navigationState.currentFolderId,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        const updatedFolders = [...folders, newFolder];
        setFolders(updatedFolders);
        onFoldersChange(updatedFolders);
        
        return { success: true };
      } else {
        return { success: false, error: result.error || 'Erro ao criar pasta' };
      }
    } catch (error: any) {
      return { success: false, error: error.message || 'Erro inesperado ao criar pasta' };
    }
  }, [folders, navigationState.currentFolderId, onFoldersChange]);
  
  const deleteSelectedFolders = useCallback(async () => {
    console.log('🗑️ Iniciando exclusão de pastas...');
    console.log('📋 Pastas selecionadas:', navigationState.selectedFolderIds);

    if (navigationState.selectedFolderIds.length === 0) {
      console.log('❌ Nenhuma pasta selecionada');
      return { success: false, error: 'Nenhuma pasta selecionada' };
    }

    try {
      // Validar todas as pastas selecionadas
      let totalSubfolders = 0;
      let totalFlows = 0;

      for (const folderId of navigationState.selectedFolderIds) {
        const validation = validateFolderDeletion(folderId, folders, flows);
        if (!validation.isValid) {
          return { success: false, error: validation.errorMessage };
        }

        // Contar subpastas e fluxos que serão deletados
        const subfolders = getAllSubfolders(folderId, folders);
        totalSubfolders += subfolders.length;

        const flowsInFolder = flows.filter(f => f.folderId === folderId);
        const flowsInSubfolders = subfolders.reduce((acc, sf) =>
          acc + flows.filter(f => f.folderId === sf.id).length, 0
        );
        totalFlows += flowsInFolder.length + flowsInSubfolders;
      }

      // 🆕 DELETAR NO SUPABASE PRIMEIRO
      const { FoldersService } = await import('../services/foldersService');

      // Deletar pastas e subpastas no Supabase
      const foldersToDelete = new Set<string>();

      navigationState.selectedFolderIds.forEach(folderId => {
        foldersToDelete.add(folderId);
        getAllSubfolders(folderId, folders).forEach(sf => {
          foldersToDelete.add(sf.id);
        });
      });

      console.log('🔥 Tentando deletar as seguintes pastas do Supabase:', Array.from(foldersToDelete));

      // Deletar cada pasta no Supabase
      for (const folderId of foldersToDelete) {
        console.log(`🗑️ Deletando pasta ${folderId}...`);
        const result = await FoldersService.deleteFolder(folderId);

        console.log(`📋 Resultado para ${folderId}:`, result);

        if (!result.success) {
          console.error(`❌ FALHA ao deletar pasta ${folderId}:`, result.error);
          // Continuar tentando as outras pastas
        } else {
          console.log(`✅ Pasta ${folderId} deletada no Supabase com sucesso`);
        }
      }

      // Atualizar estado local
      const updatedFolders = folders.filter(f => !foldersToDelete.has(f.id));

      // Mover fluxos das pastas deletadas para a Raiz
      const updatedFlows = flows.map(flow => {
        if (flow.folderId && foldersToDelete.has(flow.folderId)) {
          return { ...flow, folderId: null };
        }
        return flow;
      });

      setFolders(updatedFolders);
      onFoldersChange(updatedFolders);
      onFlowsChange(updatedFlows);

      // Limpar seleção
      setNavigationState(prev => ({ ...prev, selectedFolderIds: [] }));

      const warningMessage = totalFlows > 0 || totalSubfolders > 0
        ? `${totalSubfolders} subpasta(s) e ${totalFlows} fluxo(s) foram movidos para a Raiz`
        : undefined;

      return { success: true, warning: warningMessage };

    } catch (error: any) {
      console.error('❌ Erro ao deletar pastas:', error);
      return { success: false, error: error.message || 'Erro inesperado ao deletar pastas' };
    }
  }, [navigationState.selectedFolderIds, folders, flows, onFoldersChange, onFlowsChange]);
  
  const copyFolder = useCallback((folderId: string) => {
    const folderToCopy = folders.find(f => f.id === folderId);
    if (!folderToCopy) {
      return { success: false, error: 'Pasta não encontrada' };
    }
    
    // Função recursiva para copiar pasta e suas subpastas
    const copyFolderRecursively = (
      sourceFolderId: string, 
      newParentId: string | null
    ): Folder[] => {
      const sourceFolder = folders.find(f => f.id === sourceFolderId);
      if (!sourceFolder) return [];
      
      const newFolder: Folder = {
        id: generateFolderId(),
        name: `${sourceFolder.name} (Cópia)`,
        parentId: newParentId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const copiedFolders = [newFolder];
      
      // Copiar subpastas
      const subfolders = folders.filter(f => f.parentId === sourceFolderId);
      subfolders.forEach(subfolder => {
        copiedFolders.push(...copyFolderRecursively(subfolder.id, newFolder.id));
      });
      
      return copiedFolders;
    };
    
    const newFolders = copyFolderRecursively(folderId, navigationState.currentFolderId);
    const updatedFolders = [...folders, ...newFolders];
    
    setFolders(updatedFolders);
    onFoldersChange(updatedFolders);
    
    return { success: true };
  }, [folders, navigationState.currentFolderId, onFoldersChange]);

  // =============== AÇÕES DE SELEÇÃO ===============
  
  const toggleFolderSelection = useCallback((folderId: string) => {
    setNavigationState(prev => ({
      ...prev,
      selectedFolderIds: prev.selectedFolderIds.includes(folderId)
        ? prev.selectedFolderIds.filter(id => id !== folderId)
        : [...prev.selectedFolderIds, folderId]
    }));
  }, []);
  
  const selectAllFolders = useCallback(() => {
    const allFolderIds = foldersInCurrentLocation.map(f => f.id);
    setNavigationState(prev => ({
      ...prev,
      selectedFolderIds: allFolderIds
    }));
  }, [foldersInCurrentLocation]);
  
  const clearSelection = useCallback(() => {
    setNavigationState(prev => ({
      ...prev,
      selectedFolderIds: []
    }));
  }, []);

  // =============== AÇÕES DE FLUXO ===============
  
  const moveFlowToFolder = useCallback(async (flowId: string, targetFolderId: string | null, options?: { followFlow?: boolean }) => {
    
    try {
      // 🆕 CHAMAR SERVIÇO DO SUPABASE PRIMEIRO
      const { FlowService } = await import('../services/flowService');
      const result = await FlowService.moveFlowToFolder(flowId, targetFolderId);
      
      if (!result.success) {
        // Ainda assim, atualizar o estado local como fallback
      } else {
      }
      
      // Atualizar estado local independentemente do resultado do Supabase
      const updatedFlows = flows.map(flow =>
        flow.id === flowId ? { ...flow, folderId: targetFolderId } : flow
      );
      
      onFlowsChange(updatedFlows);
      
      // 🆕 NAVEGAÇÃO OPCIONAL: Usuário pode escolher seguir o fluxo
      const followFlow = options?.followFlow ?? false; // Por padrão, não seguir
      
      if (followFlow) {
        if (targetFolderId) {
          navigateToFolder(targetFolderId);
        } else {
          navigateToRoot();
        }
      } else {
      }
      
    } catch (error) {
      
      // Ainda assim, tentar atualizar o estado local
      const updatedFlows = flows.map(flow =>
        flow.id === flowId ? { ...flow, folderId: targetFolderId } : flow
      );
      
      onFlowsChange(updatedFlows);
    }
  }, [flows, onFlowsChange, navigateToFolder, navigateToRoot, navigationState.currentFolderId]);

  // =============== AÇÕES DE DOCUMENTO ===============
  
  const moveDocumentToFolder = useCallback(async (documentId: string, targetFolderId: string | null, documents: any[], onDocumentsChange: (docs: any[]) => void, options?: { followDocument?: boolean; context?: 'documents' | 'publisher' }) => {

    try {
      // 🆕 CHAMAR SERVIÇO DO SUPABASE PRIMEIRO - usar método correto baseado no contexto
      const { HtmlDocumentService } = await import('../services/htmlDocumentService');
      const context = options?.context || 'documents';

      const result = context === 'publisher'
        ? await HtmlDocumentService.moveDocumentToFolderPublisher(documentId, targetFolderId)
        : await HtmlDocumentService.moveDocumentToFolder(documentId, targetFolderId);

      if (!result.success) {
        console.warn('⚠️ Erro no Supabase, mas continuando com atualização local:', result.error);
        // Retornar erro em caso de falha crítica
        return {
          success: false,
          error: result.error
        };
      } else {
        console.log('✅ Documento movido no Supabase com sucesso');
      }
      
      // Atualizar estado local independentemente do resultado do Supabase
      const updatedDocuments = documents.map(doc =>
        doc.id === documentId ? { ...doc, folderId: targetFolderId } : doc
      );
      
      onDocumentsChange(updatedDocuments);
      
      // 🆕 NAVEGAÇÃO OPCIONAL: Usuário pode escolher seguir o documento
      const followDocument = options?.followDocument ?? false; // Por padrão, não seguir
      
      if (followDocument) {
        if (targetFolderId) {
          navigateToFolder(targetFolderId);
        } else {
          navigateToRoot();
        }
      }
      
      return { success: true };
      
    } catch (error) {
      console.error('❌ Erro ao mover documento:', error);
      
      // Ainda assim, tentar atualizar o estado local
      const updatedDocuments = documents.map(doc =>
        doc.id === documentId ? { ...doc, folderId: targetFolderId } : doc
      );
      
      onDocumentsChange(updatedDocuments);
      
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erro desconhecido'
      };
    }
  }, [navigateToFolder, navigateToRoot]);

  // =============== RETURN ===============
  
  return {
    // Estados básicos
    folders,
    foldersWithStats,
    navigationState,
    
    // Estados computados
    breadcrumbs,
    currentFolderFlows,
    foldersInCurrentLocation,
    dropdownOptions,
    
    // Ações de navegação
    navigateToFolder,
    navigateToParent,
    navigateToRoot,
    toggleViewContent,
    
    // Ações de pasta
    createFolder,
    deleteSelectedFolders,
    copyFolder,
    
    // Ações de seleção
    toggleFolderSelection,
    selectAllFolders,
    clearSelection,
    
    // Ações de fluxo
    moveFlowToFolder,
    
    // Ações de documento
    moveDocumentToFolder,
    
    // Estados de UI
    hasSelectedFolders,
    canNavigateBack,
    isAtRoot
  };
};