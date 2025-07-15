// PainelResumo/supabaseHandlers.ts - Handlers do Supabase + Folders
import { useCallback } from 'react';
import { FlowService } from '../../services/flowService';
import type { PublishedFlow } from '../../hooks/useAppState';
import type { FolderData } from '../../services/flowService';

export interface SupabaseHandlersProps {
  supabaseConnected: boolean | null;
  setSupabaseConnected: (connected: boolean | null) => void;
  setLoadingFromSupabase: (loading: boolean) => void;
  setSavingFlows: (flows: Set<string> | ((prev: Set<string>) => Set<string>)) => void;
  setSaveResults: (results: Map<string, { success: boolean; message: string }> | ((prev: Map<string, { success: boolean; message: string }>) => Map<string, { success: boolean; message: string }>)) => void;
  publishedFlows: PublishedFlow[];
  onSyncWithSupabase?: (flows: PublishedFlow[]) => void;
  onDeleteFlow?: (flowId: string) => void;
}

export interface SupabaseHandlersHook {
  // Operações de Flows (existentes)
  checkSupabaseConnection: () => Promise<void>;
  handleLoadFromSupabase: () => Promise<void>;
  handleSaveToSupabase: (flow: PublishedFlow) => Promise<void>;
  handleSaveAllToSupabase: () => Promise<void>;
  handleDeleteFromSupabase: (flowId: string) => Promise<void>;
  
  // 🆕 Operações de Folders (novas)
  handleLoadFolders: () => Promise<FolderData[]>;
  handleCreateFolder: (name: string, parentId?: string | null) => Promise<string | null>;
  handleMoveFlowToFolder: (flowId: string, folderId: string | null) => Promise<boolean>;
  handleRenameFolder: (folderId: string, newName: string) => Promise<boolean>;
  handleDeleteFolder: (folderId: string) => Promise<boolean>;
  handleSyncAll: () => Promise<{ flows: PublishedFlow[]; folders: FolderData[] } | null>;
  
  // 🆕 Operações Avançadas de Folders (novas)
  handleMoveFolderToParent: (folderId: string, newParentId: string | null) => Promise<boolean>;
  handleGetFlowsByFolder: (folderId: string | null) => Promise<any[]>;
  handleGetFolderPath: (folderId: string) => Promise<string[]>;
  handleGetFolderStats: () => Promise<any>;
  handleSyncFoldersAndFlows: () => Promise<{ folders: FolderData[]; flowsByFolder: Record<string, any[]> } | null>;
}

export const useSupabaseHandlers = ({
  supabaseConnected,
  setSupabaseConnected,
  setLoadingFromSupabase,
  setSavingFlows,
  setSaveResults,
  publishedFlows,
  onSyncWithSupabase,
  onDeleteFlow
}: SupabaseHandlersProps): SupabaseHandlersHook => {

  const checkSupabaseConnection = useCallback(async () => {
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
  }, [setSupabaseConnected]);

  const handleLoadFromSupabase = useCallback(async () => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado. Verifique a configuração.');
      return;
    }

    setLoadingFromSupabase(true);
    
    try {
      const result = await FlowService.loadFlows();
      
      if (result.success && result.flows) {
        const loadedFlows: PublishedFlow[] = result.flows.map(flow => ({
          id: flow.id,
          title: flow.title,
          description: flow.description,
          nodes: flow.nodes,
          edges: flow.edges,
          publishedAt: flow.publishedAt,
          tags: flow.tags,
          category: flow.category,
          isPublic: Boolean(flow.isPublic)
        }));

        if (onSyncWithSupabase) {
          onSyncWithSupabase(loadedFlows);
        }

        alert(`${loadedFlows.length} fluxo(s) carregado(s) do Supabase!`);
      } else {
        alert(`Erro ao carregar fluxos: ${result.error}`);
      }
    } catch (error) {
      console.error('Erro ao carregar fluxos:', error);
      alert('Erro inesperado ao carregar fluxos do Supabase');
    } finally {
      setLoadingFromSupabase(false);
    }
  }, [supabaseConnected, setLoadingFromSupabase, onSyncWithSupabase]);

  const handleSaveToSupabase = useCallback(async (flow: PublishedFlow) => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado. Verifique a configuração.');
      return;
    }

    setSavingFlows(prev => new Set([...prev, flow.id]));
    
    try {
      const result = await FlowService.saveFlow(flow);
      
      if (result.success) {
        setSaveResults(prev => new Map([...prev, [flow.id, { 
          success: true, 
          message: 'Salvo com sucesso!' 
        }]]));
        
        setTimeout(() => {
          setSaveResults(prev => {
            const newMap = new Map(prev);
            newMap.delete(flow.id);
            return newMap;
          });
        }, 3000);
      } else {
        setSaveResults(prev => new Map([...prev, [flow.id, { 
          success: false, 
          message: result.error || 'Erro ao salvar' 
        }]]));
      }
    } catch (error) {
      console.error('Erro ao salvar fluxo:', error);
      setSaveResults(prev => new Map([...prev, [flow.id, { 
        success: false, 
        message: 'Erro inesperado ao salvar' 
      }]]));
    } finally {
      setSavingFlows(prev => {
        const newSet = new Set(prev);
        newSet.delete(flow.id);
        return newSet;
      });
    }
  }, [supabaseConnected, setSavingFlows, setSaveResults]);

  const handleSaveAllToSupabase = useCallback(async () => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado. Verifique a configuração.');
      return;
    }

    if (publishedFlows.length === 0) {
      alert('Nenhum fluxo para salvar.');
      return;
    }

    const confirmSave = window.confirm(
      `Deseja salvar todos os ${publishedFlows.length} fluxo(s) no Supabase? Esta operação pode demorar alguns segundos.`
    );

    if (!confirmSave) return;

    const savePromises = publishedFlows.map(flow => handleSaveToSupabase(flow));
    
    try {
      await Promise.all(savePromises);
      alert('Todos os fluxos foram processados! Verifique os status individuais.');
    } catch (error) {
      console.error('Erro ao salvar fluxos em lote:', error);
      alert('Erro ao salvar alguns fluxos. Verifique os status individuais.');
    }
  }, [supabaseConnected, publishedFlows, handleSaveToSupabase]);

  const handleDeleteFromSupabase = useCallback(async (flowId: string) => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return;
    }

    if (window.confirm('Excluir do Supabase E localmente? Não pode ser desfeito.')) {
      try {
        const result = await FlowService.deleteFlow(flowId);
        if (result.success) {
          if (onDeleteFlow) onDeleteFlow(flowId);
          alert('Excluído com sucesso!');
        } else {
          alert(`Erro: ${result.error}`);
        }
      } catch (error) {
        alert('Erro inesperado');
      }
    }
  }, [supabaseConnected, onDeleteFlow]);

  // ===============================================
  // 🆕 HANDLERS PARA FOLDERS
  // ===============================================
  
  const handleLoadFolders = useCallback(async (): Promise<FolderData[]> => {
  if (!supabaseConnected) {
      console.warn('Supabase não conectado ao carregar folders');
      return [];
    }

    try {
      const result = await FlowService.getAllFoldersHybrid();
      
      if (result.success && result.folders) {
        console.log(`✅ ${result.folders.length} folders carregados`);
        return result.folders;
      } else {
        console.error('Erro ao carregar folders:', result.error);
        return [];
      }
    } catch (error) {
      console.error('Erro inesperado ao carregar folders:', error);
      return [];
    }
  }, [supabaseConnected]);

  const handleCreateFolder = useCallback(async (name: string, parentId: string | null = null): Promise<string | null> => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return null;
    }

    try {
      const result = await FlowService.createFolderHybrid(name, parentId);
      
      if (result.success && result.folderId) {
        console.log('✅ Folder criado com sucesso:', result.folderId);
        return result.folderId;
      } else {
        alert(`Erro ao criar pasta: ${result.error}`);
        return null;
      }
    } catch (error) {
      console.error('Erro ao criar folder:', error);
      alert('Erro inesperado ao criar pasta');
      return null;
    }
  }, [supabaseConnected]);

  const handleMoveFlowToFolder = useCallback(async (flowId: string, folderId: string | null): Promise<boolean> => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return false;
    }

    try {
      const result = await FlowService.moveFlowToFolder(flowId, folderId);
      
      if (result.success) {
        console.log('✅ Flow movido para folder com sucesso');
        return true;
      } else {
        alert(`Erro ao mover fluxo: ${result.error}`);
        return false;
      }
    } catch (error) {
      console.error('Erro ao mover flow:', error);
      alert('Erro inesperado ao mover fluxo');
      return false;
    }
  }, [supabaseConnected]);

  const handleRenameFolder = useCallback(async (folderId: string, newName: string): Promise<boolean> => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return false;
    }

    try {
      const result = await FlowService.renameFolder(folderId, newName);
      
      if (result.success) {
        console.log('✅ Folder renomeado com sucesso');
        return true;
      } else {
        alert(`Erro ao renomear pasta: ${result.error}`);
        return false;
      }
    } catch (error) {
      console.error('Erro ao renomear folder:', error);
      alert('Erro inesperado ao renomear pasta');
      return false;
    }
  }, [supabaseConnected]);

  const handleDeleteFolder = useCallback(async (folderId: string): Promise<boolean> => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return false;
    }

    const confirmDelete = window.confirm(
      'Tem certeza que deseja excluir esta pasta? Esta ação não pode ser desfeita. A pasta deve estar vazia.'
    );
    
    if (!confirmDelete) return false;

    try {
      const result = await FlowService.deleteFolder(folderId);
      
      if (result.success) {
        console.log('✅ Folder deletado com sucesso');
        alert('Pasta excluída com sucesso!');
        return true;
      } else {
        alert(`Erro ao excluir pasta: ${result.error}`);
        return false;
      }
    } catch (error) {
      console.error('Erro ao deletar folder:', error);
      alert('Erro inesperado ao excluir pasta');
      return false;
    }
  }, [supabaseConnected]);

  const handleSyncAll = useCallback(async (): Promise<{ flows: PublishedFlow[]; folders: FolderData[] } | null> => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return null;
    }

    setLoadingFromSupabase(true);
    
    try {
      const result = await FlowService.syncAll();
      
      if (result.success) {
        const flows: PublishedFlow[] = (result.flows || []).map(flow => ({
          id: flow.id,
          title: flow.title,
          description: flow.description,
          nodes: flow.nodes,
          edges: flow.edges,
          publishedAt: flow.publishedAt,
          tags: flow.tags,
          category: flow.category,
          isPublic: Boolean(flow.isPublic),
          folderId: flow.folderId // 🆕 Incluir folderId
        }));

        console.log(`✅ Sincronização completa: ${flows.length} flows, ${result.folders?.length || 0} folders`);
        
        return {
          flows,
          folders: result.folders || []
        };
      } else {
        alert(`Erro na sincronização: ${result.error}`);
        return null;
      }
    } catch (error) {
      console.error('Erro na sincronização completa:', error);
      alert('Erro inesperado na sincronização');
      return null;
    } finally {
      setLoadingFromSupabase(false);
    }
  }, [supabaseConnected, setLoadingFromSupabase]);
  const handleSyncFoldersAndFlows = useCallback(async (): Promise<{ folders: FolderData[]; flowsByFolder: Record<string, any[]> } | null> => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return null;
    }

    setLoadingFromSupabase(true);
    
    try {
      const result = await FlowService.syncFoldersAndFlows();
      
      if (result.success && result.data) {
        console.log('✅ Sincronização completa de folders e flows realizada');
        return result.data;
      } else {
        alert(`Erro na sincronização: ${result.error}`);
        return null;
      }
    } catch (error) {
      console.error('Erro na sincronização de folders e flows:', error);
      alert('Erro inesperado na sincronização');
      return null;
    } finally {
      setLoadingFromSupabase(false);
    }
  }, [supabaseConnected, setLoadingFromSupabase]);

  const handleMoveFolderToParent = useCallback(async (folderId: string, newParentId: string | null): Promise<boolean> => {
    if (!supabaseConnected) {
      alert('Supabase não está conectado.');
      return false;
    }

    try {
      const result = await FlowService.moveFolderToParent(folderId, newParentId);
      
      if (result.success) {
        console.log('✅ Pasta movida para novo pai com sucesso');
        return true;
      } else {
        alert(`Erro ao mover pasta: ${result.error}`);
        return false;
      }
    } catch (error) {
      console.error('Erro ao mover pasta:', error);
      alert('Erro inesperado ao mover pasta');
      return false;
    }
  }, [supabaseConnected]);

  const handleGetFlowsByFolder = useCallback(async (folderId: string | null): Promise<any[]> => {
    if (!supabaseConnected) {
      console.warn('Supabase não conectado ao buscar flows por pasta');
      return [];
    }

    try {
      const result = await FlowService.getFlowsByFolder(folderId);
      
      if (result.success && result.data) {
        console.log(`✅ ${result.data.length} flows encontrados na pasta`);
        return result.data;
      } else {
        console.error('Erro ao buscar flows por pasta:', result.error);
        return [];
      }
    } catch (error) {
      console.error('Erro inesperado ao buscar flows:', error);
      return [];
    }
  }, [supabaseConnected]);

  const handleGetFolderPath = useCallback(async (folderId: string): Promise<string[]> => {
    if (!supabaseConnected) {
      console.warn('Supabase não conectado ao buscar caminho da pasta');
      return [];
    }

    try {
      const result = await FlowService.getFolderPath(folderId);
      
      if (result.success && result.data) {
        console.log('✅ Caminho da pasta obtido:', result.data);
        return result.data;
      } else {
        console.error('Erro ao obter caminho da pasta:', result.error);
        return [];
      }
    } catch (error) {
      console.error('Erro inesperado ao obter caminho:', error);
      return [];
    }
  }, [supabaseConnected]);

  const handleGetFolderStats = useCallback(async (): Promise<any> => {
    if (!supabaseConnected) {
      console.warn('Supabase não conectado ao buscar estatísticas');
      return null;
    }

    try {
      const result = await FlowService.getFolderStats();
      
      if (result.success && result.data) {
        console.log('✅ Estatísticas de pastas obtidas:', result.data);
        return result.data;
      } else {
        console.error('Erro ao buscar estatísticas:', result.error);
        return null;
      }
    } catch (error) {
      console.error('Erro inesperado ao buscar estatísticas:', error);
      return null;
    }
  }, [supabaseConnected]);

  return {
    // Operações de Flows (existentes)
    checkSupabaseConnection,
    handleLoadFromSupabase,
    handleSaveToSupabase,
    handleSaveAllToSupabase,
    handleDeleteFromSupabase,
    
    // 🆕 Operações de Folders (novas)
    handleLoadFolders,
    handleCreateFolder,
    handleMoveFlowToFolder,
    handleRenameFolder,
    handleDeleteFolder,
    handleSyncAll,
    
    // 🆕 Operações Avançadas de Folders (novas)
    handleMoveFolderToParent,
    handleGetFlowsByFolder,
    handleGetFolderPath,
    handleGetFolderStats,
    handleSyncFoldersAndFlows
  };
};