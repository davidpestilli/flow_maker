// PainelResumo/supabaseHandlers.ts - Handlers do Supabase
import { useCallback } from 'react';
import { FlowService } from '../../services/flowService';
import type { PublishedFlow } from '../Publisher';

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
  checkSupabaseConnection: () => Promise<void>;
  handleLoadFromSupabase: () => Promise<void>;
  handleSaveToSupabase: (flow: PublishedFlow) => Promise<void>;
  handleSaveAllToSupabase: () => Promise<void>;
  handleDeleteFromSupabase: (flowId: string) => Promise<void>;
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

  return {
    checkSupabaseConnection,
    handleLoadFromSupabase,
    handleSaveToSupabase,
    handleSaveAllToSupabase,
    handleDeleteFromSupabase
  };
};